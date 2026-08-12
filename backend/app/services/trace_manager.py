from typing import Dict, Any, List

class TraceManager:
    """
    Builds waterfall trace spans for LLM request executions.
    """
    @staticmethod
    def build_waterfall_trace(request_data: Dict[str, Any]) -> Dict[str, Any]:
        total_latency = request_data.get("latency_ms", 1200)
        
        # Calculate proportional spans
        prompt_span_ms = round(total_latency * 0.03, 1)  # ~3%
        context_span_ms = round(total_latency * 0.07, 1) # ~7%
        llm_span_ms = round(total_latency * 0.78, 1)     # ~78%
        eval_span_ms = round(total_latency * 0.08, 1)    # ~8%
        safety_span_ms = round(total_latency * 0.04, 1)  # ~4%

        spans = [
            {
                "id": "span-1",
                "name": "Prompt Resolution",
                "service": "prompt_version_manager",
                "duration_ms": prompt_span_ms,
                "start_offset_ms": 0.0,
                "status": "OK",
                "attributes": {
                    "prompt_version": request_data.get("prompt_version"),
                    "template": "AI Support Copilot Template v" + str(request_data.get("prompt_version", "")[-1])
                }
            },
            {
                "id": "span-2",
                "name": "Vector Store Context Retrieval",
                "service": "knowledge_retriever",
                "duration_ms": context_span_ms,
                "start_offset_ms": prompt_span_ms,
                "status": "OK",
                "attributes": {
                    "chunks_retrieved": 3,
                    "relevance_score": 0.94
                }
            },
            {
                "id": "span-3",
                "name": "LLM Gateway Generation",
                "service": request_data.get("provider", "OpenAIProvider"),
                "duration_ms": llm_span_ms,
                "start_offset_ms": prompt_span_ms + context_span_ms,
                "status": "OK" if request_data.get("status") == 200 else "ERROR",
                "attributes": {
                    "model": request_data.get("model"),
                    "input_tokens": request_data.get("input_tokens"),
                    "output_tokens": request_data.get("output_tokens"),
                    "cost": request_data.get("cost")
                }
            },
            {
                "id": "span-4",
                "name": "Quality & Groundedness Evaluation",
                "service": "quality_engine",
                "duration_ms": eval_span_ms,
                "start_offset_ms": prompt_span_ms + context_span_ms + llm_span_ms,
                "status": "OK",
                "attributes": {
                    "quality_score": request_data.get("quality_score"),
                    "hallucination_score": request_data.get("hallucination_score")
                }
            },
            {
                "id": "span-5",
                "name": "Safety & PII Redaction",
                "service": "safety_engine",
                "duration_ms": safety_span_ms,
                "start_offset_ms": prompt_span_ms + context_span_ms + llm_span_ms + eval_span_ms,
                "status": "OK",
                "attributes": {
                    "safety_score": request_data.get("safety_score"),
                    "pii_redacted": request_data.get("pii_detected", False)
                }
            }
        ]

        return {
            "trace_id": f"trace-{request_data.get('request_id')}",
            "request_id": request_data.get("request_id"),
            "timestamp": request_data.get("timestamp"),
            "total_latency_ms": total_latency,
            "spans": spans
        }

trace_manager = TraceManager()
