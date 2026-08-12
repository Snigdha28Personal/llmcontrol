from typing import List, Dict, Any, Optional

PROMPT_VERSIONS_DB = [
    {
        "id": "prompt-v1",
        "version": "support-copilot-v1",
        "name": "Initial Baseline Support Prompt",
        "status": "ARCHIVED", # DRAFT, TESTING, PRODUCTION, ARCHIVED
        "template": "You are an AI customer support bot. Answer the customer question succinctly: {user_input}",
        "created_at": "2026-08-01T08:00:00Z",
        "created_by": "alex.pm@company.com",
        "model": "gpt-4o-mini",
        "metrics": {
            "quality_score": 0.87,
            "groundedness": 0.89,
            "hallucination_score": 0.11,
            "p95_latency_ms": 1100.0,
            "cost_per_1k": 1.80,
            "avg_tokens": 1130
        }
    },
    {
        "id": "prompt-v2",
        "version": "support-copilot-v2",
        "name": "Context-Grounded Conciseness Refinement",
        "status": "PRODUCTION",
        "template": "You are a professional Customer Support Copilot. Answer using ONLY provided context.\nContext: {context}\nQuestion: {user_input}\nBe empathetic, clear, and actionable.",
        "created_at": "2026-08-05T14:30:00Z",
        "created_by": "alex.pm@company.com",
        "model": "gpt-4o",
        "metrics": {
            "quality_score": 0.92,
            "groundedness": 0.94,
            "hallucination_score": 0.06,
            "p95_latency_ms": 1420.0,
            "cost_per_1k": 2.20,
            "avg_tokens": 1570
        }
    },
    {
        "id": "prompt-v3",
        "version": "support-copilot-v3",
        "name": "Experimental Verbose Policy Expansion",
        "status": "TESTING", # Previously PRODUCTION, now demoted
        "template": "You are an all-encompassing Support Copilot. Explain all company policies, disclaimers, and account rules in exhaustive detail for question: {user_input}",
        "created_at": "2026-08-11T10:30:00Z",
        "created_by": "jordan.mle@company.com",
        "model": "gpt-4o",
        "metrics": {
            "quality_score": 0.84,
            "groundedness": 0.60,
            "hallucination_score": 0.40,
            "p95_latency_ms": 1950.0,
            "cost_per_1k": 3.10,
            "avg_tokens": 3050
        }
    }
]

class PromptVersionManager:
    @staticmethod
    def get_all_prompts() -> List[Dict[str, Any]]:
        return PROMPT_VERSIONS_DB

    @staticmethod
    def get_prompt_by_version(version: str) -> Optional[Dict[str, Any]]:
        for p in PROMPT_VERSIONS_DB:
            if p["version"] == version:
                return p
        return None

    @staticmethod
    def compare_prompts(version_a: str, version_b: str) -> Dict[str, Any]:
        p_a = PromptVersionManager.get_prompt_by_version(version_a) or PROMPT_VERSIONS_DB[1]
        p_b = PromptVersionManager.get_prompt_by_version(version_b) or PROMPT_VERSIONS_DB[2]

        mA = p_a["metrics"]
        mB = p_b["metrics"]

        quality_diff = round((mB["quality_score"] - mA["quality_score"]) * 100.0, 1)
        latency_diff_pct = round(((mB["p95_latency_ms"] - mA["p95_latency_ms"]) / mA["p95_latency_ms"]) * 100.0, 1)
        cost_diff_pct = round(((mB["cost_per_1k"] - mA["cost_per_1k"]) / mA["cost_per_1k"]) * 100.0, 1)
        hallucination_diff = round((mB["hallucination_score"] - mA["hallucination_score"]) * 100.0, 1)

        recommendation = ""
        if quality_diff < 0 or hallucination_diff > 2.0:
            recommendation = f"'{p_b['version']}' shows quality degradation ({quality_diff}% quality, +{hallucination_diff}% hallucination). Recommend keeping '{p_a['version']}' active in production."
        else:
            recommendation = f"'{p_b['version']}' improves quality by +{quality_diff}%. Verify cost impact before full rollout."

        return {
            "prompt_a": p_a,
            "prompt_b": p_b,
            "comparison": {
                "quality_diff_points": quality_diff,
                "latency_diff_pct": latency_diff_pct,
                "cost_diff_pct": cost_diff_pct,
                "hallucination_diff_points": hallucination_diff
            },
            "recommendation": recommendation
        }

prompt_manager = PromptVersionManager()
