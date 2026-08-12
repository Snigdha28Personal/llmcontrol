from fastapi import APIRouter, Query, HTTPException
from typing import Dict, Any, List, Optional
from app.demo.demo_data import demo_data_loader
from app.services.trace_manager import trace_manager

router = APIRouter()

@router.get("/requests")
def list_requests(
    model: Optional[str] = None,
    prompt_version: Optional[str] = None,
    status: Optional[int] = None,
    min_quality: Optional[float] = None,
    limit: int = 50,
    offset: int = 0
) -> Dict[str, Any]:
    all_reqs = demo_data_loader.get_requests()

    filtered = all_reqs
    if model:
        filtered = [r for r in filtered if r.get("model") == model]
    if prompt_version:
        filtered = [r for r in filtered if r.get("prompt_version") == prompt_version]
    if status is not None:
        filtered = [r for r in filtered if r.get("status") == status]
    if min_quality is not None:
        filtered = [r for r in filtered if r.get("quality_score", 0) >= min_quality]

    # Sort descending by timestamp
    filtered_sorted = sorted(filtered, key=lambda x: x["timestamp"], reverse=True)
    paginated = filtered_sorted[offset : offset + limit]

    return {
        "total": len(filtered),
        "limit": limit,
        "offset": offset,
        "requests": paginated
    }

@router.get("/requests/{request_id}")
def get_request_detail(request_id: str) -> Dict[str, Any]:
    all_reqs = demo_data_loader.get_requests()
    for r in all_reqs:
        if r["request_id"] == request_id:
            return r
    raise HTTPException(status_code=404, detail="Request ID not found")

@router.get("/traces/{request_id}")
def get_request_trace(request_id: str) -> Dict[str, Any]:
    all_reqs = demo_data_loader.get_requests()
    for r in all_reqs:
        if r["request_id"] == request_id:
            return trace_manager.build_waterfall_trace(r)
    raise HTTPException(status_code=404, detail="Trace for Request ID not found")
