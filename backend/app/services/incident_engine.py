from typing import List, Dict, Any, Optional
from datetime import datetime, timezone
from app.services.recommendation_engine import recommendation_engine

class IncidentEngine:
    def __init__(self):
        # State tracking active active/resolved incidents and active prompt version
        self.active_prompt_version = "support-copilot-v3"
        self.incidents_db = [
            {
                "id": "INC-2026-0801",
                "title": "Support Copilot Quality & Latency Degradation",
                "status": "OPEN", # OPEN, INVESTIGATING, RESOLVED
                "severity": "CRITICAL",
                "detected_at": "2026-08-12T10:32:00Z",
                "affected_feature": "AI Customer Support Copilot",
                "affected_prompt": "support-copilot-v3",
                "previous_prompt": "support-copilot-v2",
                "symptoms": [
                    "Quality dropped by -7% (91% -> 84%)",
                    "P95 Latency increased by +26% (1.5s -> 1.9s)",
                    "Hallucination rate spiked to 6.1%",
                    "Error rate rose to 3.4%"
                ],
                "alerts": [
                    {"id": "ALT-101", "metric": "Quality Score", "threshold": "< 85%", "current": "84.0%", "severity": "CRITICAL"},
                    {"id": "ALT-102", "metric": "Hallucination Rate", "threshold": "> 5.0%", "current": "6.1%", "severity": "WARNING"},
                    {"id": "ALT-103", "metric": "P95 Latency", "threshold": "> 1.8s", "current": "1.9s", "severity": "WARNING"}
                ]
            }
        ]

    def get_incidents(self) -> List[Dict[str, Any]]:
        return self.incidents_db

    def get_incident_by_id(self, incident_id: str) -> Optional[Dict[str, Any]]:
        for inc in self.incidents_db:
            if inc["id"] == incident_id:
                # Attach RCA
                rca = recommendation_engine.analyze_incident(inc, [])
                inc_copy = dict(inc)
                inc_copy["root_cause_analysis"] = rca
                return inc_copy
        return None

    def trigger_rollback(self, incident_id: str, target_prompt_version: str = "support-copilot-v2") -> Dict[str, Any]:
        incident = self.get_incident_by_id(incident_id)
        if not incident:
            return {"success": False, "message": "Incident not found"}

        self.active_prompt_version = target_prompt_version
        
        # Update incident status to RESOLVED
        for inc in self.incidents_db:
            if inc["id"] == incident_id:
                inc["status"] = "RESOLVED"
                inc["resolved_at"] = datetime.now(timezone.utc).isoformat()
                inc["resolution_notes"] = f"Automated rollback to {target_prompt_version} executed. Metrics restored to baseline SLA."

        return {
            "success": True,
            "incident_id": incident_id,
            "new_active_prompt": target_prompt_version,
            "status": "RESOLVED",
            "message": f"Successfully rolled back prompt version to '{target_prompt_version}'. Incident {incident_id} marked as RESOLVED."
        }

incident_engine = IncidentEngine()
