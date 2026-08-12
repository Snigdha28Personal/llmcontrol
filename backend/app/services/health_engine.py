from typing import Dict, Any, List, Optional
from app.config import settings

class HealthEngine:
    """
    Python AI Health Engine calculating dynamic composite production health.
    """
    @staticmethod
    def calculate_health_score(
        quality_score: float,      # 0 to 100
        reliability_score: float,  # 0 to 100
        latency_score: float,      # 0 to 100
        cost_score: float,         # 0 to 100
        safety_score: float,       # 0 to 100
        custom_weights: Optional[Dict[str, float]] = None
    ) -> Dict[str, Any]:
        
        weights = custom_weights or {
            "quality": settings.HEALTH_WEIGHT_QUALITY,
            "reliability": settings.HEALTH_WEIGHT_RELIABILITY,
            "latency": settings.HEALTH_WEIGHT_LATENCY,
            "cost_efficiency": settings.HEALTH_WEIGHT_COST,
            "safety": settings.HEALTH_WEIGHT_SAFETY
        }

        # Normalize weights to ensure sum is 1.0
        total_w = sum(weights.values())
        if total_w > 0:
            weights = {k: v / total_w for k, v in weights.items()}

        raw_score = (
            quality_score * weights["quality"] +
            reliability_score * weights["reliability"] +
            latency_score * weights["latency"] +
            cost_score * weights["cost_efficiency"] +
            safety_score * weights["safety"]
        )

        health_score = round(raw_score, 1)

        # Health Grade
        if health_score >= 90:
            grade = "Excellent"
        elif health_score >= 80:
            grade = "Good"
        elif health_score >= 70:
            grade = "Fair"
        elif health_score >= 60:
            grade = "Degraded"
        else:
            grade = "Critical"

        warnings = []
        if quality_score < 85:
            warnings.append(f"Quality score degraded to {quality_score}% (Threshold: 85%)")
        if reliability_score < 98:
            warnings.append(f"Reliability degraded to {reliability_score}% (Threshold: 98%)")
        if latency_score < 80:
            warnings.append(f"Latency score degraded to {latency_score}%")
        if cost_score < 75:
            warnings.append(f"Cost efficiency score dropped to {cost_score}%")
        if safety_score < 95:
            warnings.append(f"Safety score dropped to {safety_score}%")

        return {
            "health_score": health_score,
            "health_grade": grade,
            "components": {
                "quality": round(quality_score, 1),
                "reliability": round(reliability_score, 1),
                "latency": round(latency_score, 1),
                "cost_efficiency": round(cost_score, 1),
                "safety": round(safety_score, 1)
            },
            "weights": {k: round(v, 2) for k, v in weights.items()},
            "warnings": warnings
        }

health_engine = HealthEngine()
