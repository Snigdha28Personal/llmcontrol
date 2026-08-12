from fastapi import APIRouter
from typing import Dict, Any, List
from app.demo.demo_data import demo_data_loader
from app.services.cost_engine import cost_engine
from app.services.latency_engine import latency_engine

router = APIRouter()

@router.get("/models")
def get_models_overview() -> Dict[str, Any]:
    requests = demo_data_loader.get_requests()
    
    models = {
        "gpt-4o": {
            "name": "GPT-4o",
            "provider": "OpenAI",
            "tier": "Flagship",
            "input_pricing_1k": 0.0025,
            "output_pricing_1k": 0.0100,
            "status": "ACTIVE"
        },
        "gpt-4o-mini": {
            "name": "GPT-4o-mini",
            "provider": "OpenAI",
            "tier": "Efficient",
            "input_pricing_1k": 0.00015,
            "output_pricing_1k": 0.00060,
            "status": "ACTIVE"
        },
        "claude-3-5-sonnet": {
            "name": "Claude 3.5 Sonnet",
            "provider": "Anthropic",
            "tier": "Flagship",
            "input_pricing_1k": 0.0030,
            "output_pricing_1k": 0.0150,
            "status": "ACTIVE"
        }
    }

    # Aggregate performance by model from requests
    by_model_reqs = {}
    for r in requests:
        m = r.get("model", "gpt-4o")
        if m not in by_model_reqs:
            by_model_reqs[m] = []
        by_model_reqs[m].append(r)

    model_metrics = []
    for m_key, m_meta in models.items():
        reqs = by_model_reqs.get(m_key, [])
        if reqs:
            avg_qual = round(sum(r.get("quality_score", 0) for r in reqs) / len(reqs), 3)
            avg_cost = round(sum(r.get("cost", 0) for r in reqs) / len(reqs), 5)
            lats = [r.get("latency_ms", 1200) for r in reqs]
            p95_lat = latency_engine.calculate_percentiles(lats)["p95"]
            
            # Quality per Dollar (higher is better)
            qual_per_dollar = round(avg_qual / (avg_cost * 1000.0), 2) if avg_cost > 0 else 0
            
            model_metrics.append({
                "model_key": m_key,
                "metadata": m_meta,
                "request_count": len(reqs),
                "avg_quality_score": avg_qual,
                "avg_cost_per_request": avg_cost,
                "p95_latency_ms": p95_lat,
                "quality_per_dollar_index": qual_per_dollar
            })

    return {
        "models": model_metrics,
        "demo_routing_policy": {
            "low_complexity_rule": "Route queries under 500 tokens to GPT-4o-mini (Saves ~94% cost).",
            "high_complexity_rule": "Route complex multi-step instructions to GPT-4o / Claude 3.5 Sonnet."
        }
    }

@router.get("/costs")
def get_costs_dashboard() -> Dict[str, Any]:
    requests = demo_data_loader.get_requests()
    macro_costs = cost_engine.compute_macro_costs(requests)
    recommendations = cost_engine.get_optimization_recommendations(requests)
    
    return {
        "summary": macro_costs,
        "recommendations": recommendations
    }

@router.get("/experiments")
def list_experiments() -> Dict[str, Any]:
    return {
        "active_experiments": [
            {
                "id": "exp-101",
                "name": "Prompt V2 vs V3 Groundedness Test",
                "hypothesis": "Prompt V3 will increase groundedness by at least 5% without increasing cost by >10%.",
                "status": "COMPLETED",
                "control": "support-copilot-v2",
                "treatment": "support-copilot-v3",
                "sample_size": 260,
                "primary_metric": "Groundedness Score",
                "control_val": 0.94,
                "treatment_val": 0.60,
                "variance": "-36.1% (STATISTICALLY SIGNIFICANT REGRESSION)",
                "result": "FAILED_GUARDRAIL"
            }
        ]
    }
