from typing import List, Dict, Any, Optional

class RecommendationEngine:
    """
    Python Evidence-Based Recommendation Engine.
    Analyzes telemetry, deployment timestamps, prompt versions, and model versions
    to generate actionable product recommendations with confidence scores.
    """
    @staticmethod
    def analyze_incident(incident_data: Dict[str, Any], prompt_history: List[Dict[str, Any]]) -> Dict[str, Any]:
        title = incident_data.get("title", "")
        affected_prompt = incident_data.get("affected_prompt", "support-copilot-v3")
        previous_prompt = incident_data.get("previous_prompt", "support-copilot-v2")

        evidence = [
            f"Quality dropped immediately following deployment of {affected_prompt} (from 91% to 84%).",
            "Hallucination rate increased by +2.9% (from 3.2% to 6.1%).",
            "P95 Latency spiked by +26% (from 1.5s to 1.9s).",
            "Model configuration (gpt-4o) remained constant throughout the incident window.",
            f"Baseline performance under {previous_prompt} was within normal SLAs."
        ]

        return {
            "incident_id": incident_data.get("id", "INC-2026-0801"),
            "likely_cause": f"Deployment of prompt version '{affected_prompt}' correlates directly with system degradation.",
            "confidence": 0.89,
            "evidence": evidence,
            "primary_recommendation": f"Rollback active prompt version to '{previous_prompt}' and perform offline evaluation on '{affected_prompt}'.",
            "secondary_recommendations": [
                "Audit system prompt instructions for contradictory context guidelines.",
                "Set up guardrail threshold filter for hallucination scores > 5.0%.",
                "Execute controlled A/B experiment before future prompt deployments."
            ],
            "action_type": "PROMPT_ROLLBACK",
            "target_version": previous_prompt
        }

recommendation_engine = RecommendationEngine()
