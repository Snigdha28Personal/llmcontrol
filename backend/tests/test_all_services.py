import pytest
from app.services.health_engine import health_engine
from app.services.cost_engine import cost_engine
from app.services.latency_engine import latency_engine
from app.services.quality_engine import quality_engine
from app.services.hallucination_detector import hallucination_detector
from app.privacy.redactor import redactor
from app.services.incident_engine import incident_engine
from app.prompts.version_manager import prompt_manager

def test_health_engine_calculation():
    # Test nominal high scores
    res = health_engine.calculate_health_score(92.0, 98.4, 85.0, 80.0, 98.0)
    assert res["health_score"] >= 85.0
    assert res["health_grade"] in ["Good", "Excellent"]
    assert "components" in res
    assert res["components"]["quality"] == 92.0

def test_cost_engine_calculation():
    # Test request cost calculation
    cost_gpt4o = cost_engine.calculate_request_cost("gpt-4o", 1000, 1000)
    assert cost_gpt4o == pytest.approx(0.0125, abs=0.0001)

    # Test macro costs calculation
    dummy_reqs = [
        {"cost": 0.01, "status": 200, "quality_score": 0.9, "input_tokens": 1000, "output_tokens": 500, "model": "gpt-4o"},
        {"cost": 0.005, "status": 200, "quality_score": 0.8, "input_tokens": 500, "output_tokens": 200, "model": "gpt-4o-mini"}
    ]
    macro = cost_engine.compute_macro_costs(dummy_reqs)
    assert macro["total_spend"] == 0.015
    assert macro["cost_per_request"] == 0.0075
    assert macro["successful_requests_count"] == 2

def test_latency_engine_percentiles():
    lats = [100.0, 200.0, 300.0, 400.0, 500.0, 600.0, 700.0, 800.0, 900.0, 1000.0]
    p = latency_engine.calculate_percentiles(lats)
    assert p["p50"] == 550.0
    assert p["p95"] > 900.0

def test_latency_regression_detection():
    baseline = [100.0, 200.0, 300.0, 400.0, 500.0]
    current = [300.0, 600.0, 900.0, 1200.0, 1500.0] # 3x increase
    reg = latency_engine.detect_latency_regression(baseline, current, threshold_pct=20.0)
    assert reg["is_regression"] is True
    assert reg["change_pct"] > 50.0

def test_quality_and_hallucination_engine():
    user_input = "Can I get a refund for my subscription?"
    context = "Refund policy: Customers can request a full refund within 30 days of purchase."
    response = "You can request a full refund within 30 days of purchase according to our refund policy."

    res = quality_engine.evaluate_response(user_input, response, reference_context=context)
    assert res["quality_score"] > 0.80
    assert res["groundedness"] > 0.80
    assert res["hallucination_score"] < 0.20

def test_pii_redaction():
    raw_text = "Contact me at user@example.com or 555-123-4567."
    clean, counts = redactor.redact(raw_text)
    assert "[EMAIL_REDACTED]" in clean
    assert "[PHONE_REDACTED]" in clean
    assert counts["email"] == 1
    assert counts["phone"] == 1

def test_incident_rca_and_rollback():
    incidents = incident_engine.get_incidents()
    assert len(incidents) > 0
    inc_id = incidents[0]["id"]
    
    # Get detail with RCA
    detail = incident_engine.get_incident_by_id(inc_id)
    assert "root_cause_analysis" in detail
    rca = detail["root_cause_analysis"]
    assert rca["confidence"] > 0.80
    assert "evidence" in rca

    # Test Rollback
    rollback_res = incident_engine.trigger_rollback(inc_id, target_prompt_version="support-copilot-v2")
    assert rollback_res["success"] is True
    assert rollback_res["new_active_prompt"] == "support-copilot-v2"
    assert incident_engine.active_prompt_version == "support-copilot-v2"

def test_prompt_comparator():
    comp = prompt_manager.compare_prompts("support-copilot-v2", "support-copilot-v3")
    assert "comparison" in comp
    assert "recommendation" in comp
    assert comp["comparison"]["quality_diff_points"] < 0 # V3 had worse quality
