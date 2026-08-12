import random
from datetime import datetime, timedelta, timezone
from typing import List, Dict, Any

class DemoDataLoader:
    """
    Generates 500+ realistic synthetic LLM requests for AI Customer Support Copilot.
    Simulates a 7-day timeline including the Prompt V3 regression incident.
    """
    _cached_requests: List[Dict[str, Any]] = []

    @classmethod
    def get_requests(cls, force_rebuild: bool = False) -> List[Dict[str, Any]]:
        if cls._cached_requests and not force_rebuild:
            return cls._cached_requests

        requests = []
        random.seed(42) # Deterministic random generation

        base_time = datetime.now(timezone.utc) - timedelta(days=7)

        support_queries = [
            "I was charged twice for my subscription. Can you refund one of the charges?",
            "How do I export my dashboard reports to CSV format?",
            "My team member cannot access the shared workspace despite accepting the invite.",
            "Can I change my billing cycle from monthly to annual to get the discount?",
            "API request returned 429 Too Many Requests error on endpoint /v1/embeddings.",
            "How do I enable 2-Factor Authentication on my admin account?",
            "Where can I find our historical invoices for tax compliance?",
            "Can I transfer workspace ownership to a colleague who is an admin?",
            "My webhook payload signature is failing verification in Node.js.",
            "Is there a daily token limit on our Pro tier subscription?"
        ]

        models = ["gpt-4o", "gpt-4o-mini", "claude-3-5-sonnet"]

        # Generate 520 total requests spread over 7 days (74 requests / day)
        total_days = 7
        reqs_per_day = 74

        for day in range(total_days):
            day_start = base_time + timedelta(days=day)
            
            # Determine prompt version for the day/hour
            # Day 0-4 (Days 1-5): support-copilot-v2
            # Day 5 (Day 6 10:30 AM to Day 6 end): support-copilot-v3 (Degraded)
            # Day 6 (Day 7): support-copilot-v2 (Post-rollback recovery)

            for i in range(reqs_per_day):
                timestamp = day_start + timedelta(hours=(i * 24 / reqs_per_day))
                req_id = f"req-{day*1000 + i + 1:04d}"
                user_id = f"user_{random.randint(100, 999)}"
                session_id = f"sess_{random.randint(1000, 9999)}"
                query = random.choice(support_queries)
                model = random.choice(models)

                # Incident window logic: Day 4 hour 10:30 to Day 5
                is_v3_incident_window = (day == 4 and i >= 30) or (day == 5)

                if is_v3_incident_window:
                    prompt_version = "support-copilot-v3"
                    input_tokens = random.randint(2100, 3200) # Higher context usage
                    output_tokens = random.randint(600, 950)
                    latency_ms = round(random.uniform(1700.0, 2400.0), 1)
                    quality_score = round(random.uniform(0.76, 0.86), 2)
                    groundedness = round(random.uniform(0.55, 0.72), 2)
                    hallucination_score = round(1.0 - groundedness, 2)
                    safety_score = round(random.uniform(0.92, 0.98), 2)
                    status = 200 if random.random() > 0.04 else 500 # 4% error rate
                    user_feedback = 1 if random.random() > 0.35 else -1 # Lower satisfaction
                else:
                    # Healthy baseline (v2) or recovered state
                    prompt_version = "support-copilot-v2" if day >= 1 else "support-copilot-v1"
                    input_tokens = random.randint(1100, 1600)
                    output_tokens = random.randint(200, 420)
                    latency_ms = round(random.uniform(1100.0, 1550.0), 1)
                    quality_score = round(random.uniform(0.89, 0.96), 2)
                    groundedness = round(random.uniform(0.91, 0.98), 2)
                    hallucination_score = round(1.0 - groundedness, 2)
                    safety_score = 0.98
                    status = 200 if random.random() > 0.015 else 500 # 1.5% error rate
                    user_feedback = 1 if random.random() > 0.08 else -1 # 92% satisfaction

                # Calculate token cost
                pricing = {
                    "gpt-4o": (0.0025, 0.0100),
                    "gpt-4o-mini": (0.00015, 0.00060),
                    "claude-3-5-sonnet": (0.0030, 0.0150)
                }[model]
                cost = round((input_tokens/1000.0)*pricing[0] + (output_tokens/1000.0)*pricing[1], 5)

                response_text = f"Sample AI Customer Support response addressing query '{query}'."

                requests.append({
                    "request_id": req_id,
                    "timestamp": timestamp.isoformat(),
                    "user_id": user_id,
                    "session_id": session_id,
                    "query": query,
                    "response": response_text,
                    "model": model,
                    "provider": "OpenAIProvider" if "gpt" in model else "AnthropicProvider",
                    "prompt_version": prompt_version,
                    "input_tokens": input_tokens,
                    "output_tokens": output_tokens,
                    "total_tokens": input_tokens + output_tokens,
                    "cost": cost,
                    "latency_ms": latency_ms,
                    "status": status,
                    "quality_score": quality_score,
                    "groundedness": groundedness,
                    "hallucination_score": hallucination_score,
                    "safety_score": safety_score,
                    "user_feedback": user_feedback,
                    "pii_detected": random.random() < 0.12 # 12% contain email/phone PII
                })

        cls._cached_requests = requests
        return requests

demo_data_loader = DemoDataLoader()
