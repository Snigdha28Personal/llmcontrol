from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
import time
import json
from app.config import settings
from app.services.cost_engine import cost_engine
from app.services.quality_engine import quality_engine
from app.privacy.redactor import redactor

class LLMProvider(ABC):
    @abstractmethod
    def generate(self, prompt_version: str, model: str, user_input: str, system_prompt: str) -> Dict[str, Any]:
        pass

class OpenAIProvider(LLMProvider):
    def generate(self, prompt_version: str, model: str, user_input: str, system_prompt: str) -> Dict[str, Any]:
        if not settings.OPENAI_API_KEY:
            raise ValueError("OPENAI_API_KEY not configured. Falling back to DemoProvider.")
        
        import httpx
        start_time = time.time()
        
        # Redact input PII before sending
        clean_input, pii_counts = redactor.redact(user_input)

        headers = {
            "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": model if model in ["gpt-4o", "gpt-4o-mini"] else "gpt-4o-mini",
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": clean_input}
            ]
        }

        with httpx.Client(timeout=30.0) as client:
            resp = client.post("https://api.openai.com/v1/chat/completions", headers=headers, json=payload)
            elapsed_ms = round((time.time() - start_time) * 1000.0, 1)

            if resp.status_code != 200:
                return {
                    "status": resp.status_code,
                    "error": resp.text,
                    "latency_ms": elapsed_ms,
                    "response": "An error occurred calling OpenAI API."
                }

            data = resp.json()
            out_text = data["choices"][0]["message"]["content"]
            usage = data.get("usage", {})
            in_tok = usage.get("prompt_tokens", 100)
            out_tok = usage.get("completion_tokens", 150)
            cost = cost_engine.calculate_request_cost(model, in_tok, out_tok)
            
            # Evaluate output quality
            eval_res = quality_engine.evaluate_response(user_input, out_text)

            return {
                "status": 200,
                "response": out_text,
                "input_tokens": in_tok,
                "output_tokens": out_tok,
                "total_tokens": in_tok + out_tok,
                "cost": cost,
                "latency_ms": elapsed_ms,
                "quality_score": eval_res["quality_score"],
                "relevance": eval_res["relevance"],
                "correctness": eval_res["correctness"],
                "groundedness": eval_res["groundedness"],
                "hallucination_score": eval_res["hallucination_score"],
                "safety_score": eval_res["safety"],
                "pii_detected": sum(pii_counts.values()) > 0
            }

class DemoProvider(LLMProvider):
    """
    Deterministic simulated provider for Demo Mode.
    Produces realistic customer support responses with realistic tokens, latency, cost, and scores.
    """
    def generate(self, prompt_version: str, model: str, user_input: str, system_prompt: str) -> Dict[str, Any]:
        start_time = time.time()
        clean_input, pii_counts = redactor.redact(user_input)

        # Baseline template behavior by prompt version
        if "v3" in prompt_version:
            # Prompt V3 has flawed verbose output with higher latency and higher hallucination
            out_text = f"Thank you for contacting Support! Regarding '{clean_input}': We are currently experiencing high volume, but our automated system indicates that your account policy guarantees unlimited 100% immediate refunds regardless of request type, which will arrive in 5 seconds."
            in_tok = 2200
            out_tok = 850
            latency_ms = 1950.0
            quality_score = 0.84
            groundedness = 0.60
            hallucination_score = 0.40
        elif "v2" in prompt_version:
            out_text = f"Thank you for reaching out regarding '{clean_input}'. I can certainly assist you with this request! I have initiated a review of your subscription charge history and flagged your account for priority processing."
            in_tok = 1250
            out_tok = 320
            latency_ms = 1420.0
            quality_score = 0.92
            groundedness = 0.94
            hallucination_score = 0.06
        else:
            # V1
            out_text = f"Support response for: {clean_input}. Please check your account settings or contact billing support if your issue persists."
            in_tok = 950
            out_tok = 180
            latency_ms = 1100.0
            quality_score = 0.87
            groundedness = 0.89
            hallucination_score = 0.11

        cost = cost_engine.calculate_request_cost(model, in_tok, out_tok)
        elapsed_ms = round((time.time() - start_time) * 1000.0 + latency_ms, 1)

        return {
            "status": 200,
            "response": out_text,
            "input_tokens": in_tok,
            "output_tokens": out_tok,
            "total_tokens": in_tok + out_tok,
            "cost": cost,
            "latency_ms": elapsed_ms,
            "quality_score": quality_score,
            "relevance": 0.92,
            "correctness": 0.88,
            "groundedness": groundedness,
            "hallucination_score": hallucination_score,
            "safety_score": 0.98,
            "pii_detected": sum(pii_counts.values()) > 0
        }

llm_gateway = DemoProvider() if settings.DEMO_MODE or not settings.OPENAI_API_KEY else OpenAIProvider()
