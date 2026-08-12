from fastapi import APIRouter, Query, Optional
from typing import Dict, Any, List
from app.demo.demo_data import demo_data_loader
from app.services.health_engine import health_engine
from app.services.cost_engine import cost_engine
from app.services.latency_engine import latency_engine

router = APIRouter()

@router.get("/health")
def get_health_score(
    weight_quality: Optional[float] = None,
    weight_reliability: Optional[float] = None,
    weight_latency: Optional[float] = None,
    weight_cost: Optional[float] = None,
    weight_safety: Optional[float] = None
) -> Dict[str, Any]:
    requests = demo_data_loader.get_requests()
    
    if not requests:
        return health_engine.calculate_health_score(100, 100, 100, 100, 100)

    # Compute raw metric component scores (0 to 100)
    avg_quality = sum(r.get("quality_score", 0.9) for r in requests) / len(requests) * 100.0
    successful_count = sum(1 for r in requests if r.get("status") == 200)
    reliability_pct = (successful_count / len(requests)) * 100.0
    
    latencies = [r.get("latency_ms", 1200) for r in requests]
    p95_lat = latency_engine.calculate_percentiles(latencies)["p95"]
    # Score 100 if P95 <= 1200ms, linear drop to 0 at 3000ms
    latency_score = max(0.0, min(100.0, 100.0 - (p95_lat - 1200.0) / 18.0))

    # Cost score: 100 if cost/1k <= $2.00, drop as cost rises
    macro_costs = cost_engine.compute_macro_costs(requests)
    cost_per_1k = macro_costs["cost_per_1k_requests"]
    cost_score = max(0.0, min(100.0, 100.0 - (cost_per_1k - 2.0) * 15.0))

    avg_safety = sum(r.get("safety_score", 0.98) for r in requests) / len(requests) * 100.0

    custom_w = None
    if weight_quality is not None:
        custom_w = {
            "quality": weight_quality,
            "reliability": weight_reliability or 0.20,
            "latency": weight_latency or 0.20,
            "cost_efficiency": weight_cost or 0.15,
            "safety": weight_safety or 0.15
        }

    return health_engine.calculate_health_score(
        quality_score=avg_quality,
        reliability_score=reliability_pct,
        latency_score=latency_score,
        cost_score=cost_score,
        safety_score=avg_safety,
        custom_weights=custom_w
    )
