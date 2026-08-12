import math
import statistics
from typing import List, Dict, Any

class LatencyEngine:
    @staticmethod
    def calculate_percentiles(latencies: List[float]) -> Dict[str, float]:
        if not latencies:
            return {"avg": 0.0, "p50": 0.0, "p90": 0.0, "p95": 0.0, "p99": 0.0}

        sorted_lats = sorted(latencies)
        n = len(sorted_lats)

        def percentile(p: float) -> float:
            k = (n - 1) * (p / 100.0)
            f = math.floor(k)
            c = math.ceil(k)
            if f == c:
                return sorted_lats[int(k)]
            d0 = sorted_lats[int(f)] * (c - k)
            d1 = sorted_lats[int(c)] * (k - f)
            return d0 + d1

        avg_val = round(statistics.mean(latencies), 2)
        p50_val = round(percentile(50.0), 2)
        p90_val = round(percentile(90.0), 2)
        p95_val = round(percentile(95.0), 2)
        p99_val = round(percentile(99.0), 2)

        return {
            "avg": avg_val,
            "p50": p50_val,
            "p90": p90_val,
            "p95": p95_val,
            "p99": p99_val
        }

    @staticmethod
    def breakdown_by_dimension(requests: List[Dict[str, Any]], dimension: str) -> Dict[str, Dict[str, float]]:
        grouped = {}
        for r in requests:
            key = r.get(dimension, "unknown")
            if key not in grouped:
                grouped[key] = []
            grouped[key].append(r.get("latency_ms", 0.0))

        result = {}
        for key, vals in grouped.items():
            result[key] = LatencyEngine.calculate_percentiles(vals)
        return result

    @staticmethod
    def detect_latency_regression(baseline_latencies: List[float], current_latencies: List[float], threshold_pct: float = 20.0) -> Dict[str, Any]:
        if not baseline_latencies or not current_latencies:
            return {"is_regression": False, "change_pct": 0.0}

        base_p95 = LatencyEngine.calculate_percentiles(baseline_latencies)["p95"]
        curr_p95 = LatencyEngine.calculate_percentiles(current_latencies)["p95"]

        if base_p95 <= 0:
            return {"is_regression": False, "change_pct": 0.0}

        change_pct = ((curr_p95 - base_p95) / base_p95) * 100.0
        is_regression = change_pct >= threshold_pct

        return {
            "is_regression": is_regression,
            "baseline_p95_ms": round(float(base_p95), 2),
            "current_p95_ms": round(float(curr_p95), 2),
            "change_pct": round(float(change_pct), 1),
            "severity": "CRITICAL" if change_pct >= 40.0 else "WARNING" if is_regression else "OK"
        }

latency_engine = LatencyEngine()
