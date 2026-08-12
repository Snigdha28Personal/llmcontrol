import math
import statistics
from typing import List, Dict, Any, Optional

class AnomalyDetector:
    """
    Statistical Anomaly Detector using Rolling Averages, Z-Scores, and IQR thresholds.
    Uses pure Python standard library statistics.
    """
    @staticmethod
    def detect_zscore_anomalies(data: List[float], threshold_z: float = 2.0) -> List[Dict[str, Any]]:
        if len(data) < 5:
            return []

        mean_val = statistics.mean(data)
        std_val = statistics.stdev(data) if len(data) > 1 else 0.0

        if std_val == 0:
            return []

        anomalies = []
        for idx, val in enumerate(data):
            z_score = (val - mean_val) / std_val
            if abs(z_score) >= threshold_z:
                anomalies.append({
                    "index": idx,
                    "value": round(float(val), 2),
                    "mean": round(float(mean_val), 2),
                    "z_score": round(float(z_score), 2),
                    "type": "SPIKE" if z_score > 0 else "DROP"
                })
        return anomalies

class RegressionEngine:
    @staticmethod
    def evaluate_metric_regression(
        baseline_val: float,
        current_val: float,
        metric_name: str,
        higher_is_better: bool = True,
        threshold_pct: float = 5.0
    ) -> Dict[str, Any]:
        if baseline_val == 0:
            return {"is_regression": False, "change_pct": 0.0, "severity": "NONE"}

        diff = current_val - baseline_val
        pct_change = (diff / abs(baseline_val)) * 100.0

        if higher_is_better:
            is_regression = pct_change <= -threshold_pct
        else:
            is_regression = pct_change >= threshold_pct

        severity = "NONE"
        if is_regression:
            abs_change = abs(pct_change)
            if abs_change >= 15.0:
                severity = "HIGH"
            elif abs_change >= 8.0:
                severity = "MEDIUM"
            else:
                severity = "LOW"

        return {
            "metric_name": metric_name,
            "baseline_value": round(baseline_val, 2),
            "current_value": round(current_val, 2),
            "change_pct": round(pct_change, 1),
            "is_regression": is_regression,
            "severity": severity
        }

anomaly_detector = AnomalyDetector()
regression_engine = RegressionEngine()
