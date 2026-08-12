from fastapi import APIRouter, HTTPException
from typing import Dict, Any, List, Optional
from pydantic import BaseModel
from app.services.incident_engine import incident_engine
from app.services.llm_gateway import llm_gateway
from app.privacy.redactor import redactor

router = APIRouter()

class RollbackPayload(BaseModel):
    target_prompt_version: str = "support-copilot-v2"

class PlaygroundPayload(BaseModel):
    user_input: str
    prompt_version: str = "support-copilot-v2"
    model: str = "gpt-4o"
    system_prompt: str = "You are a Customer Support Copilot."

class RedactPayload(BaseModel):
    text: str

@router.get("/incidents")
def list_incidents() -> Dict[str, Any]:
    incidents = incident_engine.get_incidents()
    active_prompt = incident_engine.active_prompt_version
    return {
        "active_prompt_version": active_prompt,
        "incidents": incidents
    }

@router.get("/incidents/{incident_id}")
def get_incident_detail(incident_id: str) -> Dict[str, Any]:
    incident = incident_engine.get_incident_by_id(incident_id)
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    return incident

@router.post("/incidents/{incident_id}/rollback")
def execute_rollback(incident_id: str, payload: RollbackPayload) -> Dict[str, Any]:
    res = incident_engine.trigger_rollback(incident_id, payload.target_prompt_version)
    if not res.get("success"):
        raise HTTPException(status_code=400, detail=res.get("message"))
    return res

@router.get("/alerts")
def list_alerts() -> Dict[str, Any]:
    incidents = incident_engine.get_incidents()
    alerts = []
    for inc in incidents:
        if inc["status"] == "OPEN":
            for alt in inc.get("alerts", []):
                alerts.append({
                    "id": alt["id"],
                    "incident_id": inc["id"],
                    "metric": alt["metric"],
                    "threshold": alt["threshold"],
                    "current_value": alt["current"],
                    "severity": alt["severity"],
                    "prompt_version": inc.get("affected_prompt"),
                    "model": "gpt-4o",
                    "status": "FIRING"
                })
    
    if not alerts:
        alerts.append({
            "id": "ALT-000",
            "metric": "System Status",
            "threshold": "All Metrics Within SLA",
            "current_value": "Nominal",
            "severity": "INFO",
            "status": "HEALTHY"
        })

    return {"alerts": alerts}

@router.post("/playground/run")
def run_playground_request(payload: PlaygroundPayload) -> Dict[str, Any]:
    return llm_gateway.generate(
        prompt_version=payload.prompt_version,
        model=payload.model,
        user_input=payload.user_input,
        system_prompt=payload.system_prompt
    )

@router.post("/privacy/redact")
def redact_text_endpoint(payload: RedactPayload) -> Dict[str, Any]:
    redacted_text, counts = redactor.redact(payload.text)
    return {
        "original_text": payload.text,
        "redacted_text": redacted_text,
        "redactions_count": counts,
        "has_pii": sum(counts.values()) > 0
    }
