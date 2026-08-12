from fastapi import APIRouter, HTTPException
from typing import Dict, Any, List, Optional
from pydantic import BaseModel
from app.demo.demo_data import demo_data_loader
from app.services.quality_engine import quality_engine
from app.prompts.version_manager import prompt_manager, PROMPT_VERSIONS_DB
from app.services.incident_engine import incident_engine

router = APIRouter()

class EvaluateRequestPayload(BaseModel):
    user_input: str
    response: str
    reference_context: Optional[str] = None
    reference_answer: Optional[str] = None

class PromptComparePayload(BaseModel):
    version_a: str
    version_b: str

@router.get("/evaluations")
def get_evaluations_summary() -> Dict[str, Any]:
    requests = demo_data_loader.get_requests()
    if not requests:
        return {}

    avg_quality = round(sum(r.get("quality_score", 0) for r in requests) / len(requests), 3)
    avg_relevance = round(sum(r.get("relevance", 0.9) for r in requests) / len(requests), 3)
    avg_correctness = round(sum(r.get("correctness", 0.88) for r in requests) / len(requests), 3)
    avg_groundedness = round(sum(r.get("groundedness", 0.9) for r in requests) / len(requests), 3)
    avg_hallucination = round(sum(r.get("hallucination_score", 0.1) for r in requests) / len(requests), 3)
    avg_safety = round(sum(r.get("safety_score", 0.98) for r in requests) / len(requests), 3)
    
    positive_feedback_count = sum(1 for r in requests if r.get("user_feedback") == 1)
    user_sat_pct = round((positive_feedback_count / len(requests)) * 100.0, 1)

    # Group quality by prompt version
    by_prompt = {}
    for r in requests:
        pv = r.get("prompt_version", "unknown")
        if pv not in by_prompt:
            by_prompt[pv] = []
        by_prompt[pv].append(r.get("quality_score", 0))

    by_prompt_summary = {
        pv: round(sum(scores)/len(scores), 3) for pv, scores in by_prompt.items()
    }

    # Group quality by model
    by_model = {}
    for r in requests:
        m = r.get("model", "unknown")
        if m not in by_model:
            by_model[m] = []
        by_model[m].append(r.get("quality_score", 0))

    by_model_summary = {
        m: round(sum(scores)/len(scores), 3) for m, scores in by_model.items()
    }

    return {
        "overall_quality": avg_quality,
        "relevance": avg_relevance,
        "correctness": avg_correctness,
        "groundedness": avg_groundedness,
        "hallucination_rate_pct": round(avg_hallucination * 100.0, 1),
        "safety_score": avg_safety,
        "user_satisfaction_pct": user_sat_pct,
        "by_prompt_version": by_prompt_summary,
        "by_model": by_model_summary
    }

@router.post("/evaluate")
def evaluate_response_endpoint(payload: EvaluateRequestPayload) -> Dict[str, Any]:
    return quality_engine.evaluate_response(
        user_input=payload.user_input,
        response=payload.response,
        reference_context=payload.reference_context,
        reference_answer=payload.reference_answer
    )

@router.get("/prompts")
def list_prompts() -> Dict[str, Any]:
    prompts = prompt_manager.get_all_prompts()
    active_prompt = incident_engine.active_prompt_version
    
    # Update active status dynamically based on rollback engine state
    prompts_updated = []
    for p in prompts:
        p_copy = dict(p)
        if p_copy["version"] == active_prompt:
            p_copy["status"] = "PRODUCTION"
        elif p_copy["status"] == "PRODUCTION":
            p_copy["status"] = "TESTING"
        prompts_updated.append(p_copy)

    return {
        "active_version": active_prompt,
        "prompts": prompts_updated
    }

@router.post("/prompts/compare")
def compare_prompts_endpoint(payload: PromptComparePayload) -> Dict[str, Any]:
    return prompt_manager.compare_prompts(payload.version_a, payload.version_b)

@router.post("/prompts/{version}/activate")
def activate_prompt_version(version: str) -> Dict[str, Any]:
    target = prompt_manager.get_prompt_by_version(version)
    if not target:
        raise HTTPException(status_code=404, detail="Prompt version not found")
    
    incident_engine.active_prompt_version = version
    return {
        "success": True,
        "active_version": version,
        "message": f"Successfully set '{version}' as active PRODUCTION prompt."
    }
