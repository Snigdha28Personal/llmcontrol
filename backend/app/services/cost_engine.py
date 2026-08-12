from typing import List, Dict, Any, Optional

MODEL_PRICING = {
    "gpt-4o": {"input_per_1k": 0.0025, "output_per_1k": 0.0100},
    "gpt-4o-mini": {"input_per_1k": 0.00015, "output_per_1k": 0.00060},
    "claude-3-5-sonnet": {"input_per_1k": 0.0030, "output_per_1k": 0.0150},
    "demo-model": {"input_per_1k": 0.0010, "output_per_1k": 0.0030}
}

class CostEngine:
    @staticmethod
    def calculate_request_cost(model: str, input_tokens: int, output_tokens: int) -> float:
        pricing = MODEL_PRICING.get(model, MODEL_PRICING["demo-model"])
        input_cost = (input_tokens / 1000.0) * pricing["input_per_1k"]
        output_cost = (output_tokens / 1000.0) * pricing["output_per_1k"]
        return round(input_cost + output_cost, 6)

    @staticmethod
    def compute_macro_costs(requests: List[Dict[str, Any]]) -> Dict[str, Any]:
        if not requests:
            return {
                "total_spend": 0.0,
                "projected_monthly_spend": 0.0,
                "cost_per_request": 0.0,
                "cost_per_1k_requests": 0.0,
                "cost_per_successful_outcome": 0.0,
                "total_input_tokens": 0,
                "total_output_tokens": 0,
                "total_tokens": 0,
                "by_model": {},
                "by_prompt": {}
            }

        total_spend = sum(r.get("cost", 0.0) for r in requests)
        total_requests = len(requests)
        successful_requests = sum(1 for r in requests if r.get("status") == 200 and r.get("quality_score", 0) >= 0.70)
        
        cost_per_req = total_spend / total_requests if total_requests > 0 else 0.0
        cost_per_1k = cost_per_req * 1000.0
        cost_per_success = total_spend / successful_requests if successful_requests > 0 else cost_per_req

        # Simple monthly projection assuming current window represents a daily run rate
        projected_monthly = total_spend * 30.0

        total_input = sum(r.get("input_tokens", 0) for r in requests)
        total_output = sum(r.get("output_tokens", 0) for r in requests)

        # Spend breakdown by model
        by_model = {}
        for r in requests:
            m = r.get("model", "unknown")
            by_model[m] = by_model.get(m, 0.0) + r.get("cost", 0.0)
        by_model = {k: round(v, 4) for k, v in by_model.items()}

        # Spend breakdown by prompt
        by_prompt = {}
        for r in requests:
            p = r.get("prompt_version", "unknown")
            by_prompt[p] = by_prompt.get(p, 0.0) + r.get("cost", 0.0)
        by_prompt = {k: round(v, 4) for k, v in by_prompt.items()}

        return {
            "total_spend": round(total_spend, 4),
            "projected_monthly_spend": round(projected_monthly, 2),
            "cost_per_request": round(cost_per_req, 6),
            "cost_per_1k_requests": round(cost_per_1k, 2),
            "cost_per_successful_outcome": round(cost_per_success, 4),
            "successful_requests_count": successful_requests,
            "total_input_tokens": total_input,
            "total_output_tokens": total_output,
            "total_tokens": total_input + total_output,
            "by_model": by_model,
            "by_prompt": by_prompt
        }

    @staticmethod
    def get_optimization_recommendations(requests: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        recommendations = []
        if not requests:
            return recommendations

        high_token_count = sum(1 for r in requests if r.get("input_tokens", 0) > 3000)
        pct_high_token = (high_token_count / len(requests)) * 100.0

        if pct_high_token > 20:
            recommendations.append({
                "category": "Token Optimization",
                "title": "High Context Length Detected",
                "description": f"{round(pct_high_token, 1)}% of requests use over 3,000 input tokens. Truncating retrieved context or shortening system prompt can reduce monthly spend by up to 25%.",
                "estimated_savings_pct": 25.0,
                "severity": "MEDIUM"
            })

        # Check model efficiency
        expensive_simple_requests = sum(1 for r in requests if r.get("model") == "gpt-4o" and r.get("input_tokens", 0) < 500)
        if expensive_simple_requests > 50:
            recommendations.append({
                "category": "Model Routing",
                "title": "Route Short Queries to GPT-4o-mini",
                "description": f"{expensive_simple_requests} low-complexity requests used GPT-4o. Routing these to GPT-4o-mini will maintain >90% quality while reducing model costs by ~94%.",
                "estimated_savings_pct": 35.0,
                "severity": "HIGH"
            })

        return recommendations

cost_engine = CostEngine()
