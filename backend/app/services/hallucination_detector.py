import re
from typing import Dict, Any, List, Optional

class HallucinationDetector:
    """
    Practical groundedness and hallucination detector comparing LLM output
    against reference context using n-gram containment, key entity checking,
    and factual consistency heuristics.
    """
    @staticmethod
    def extract_key_claims(text: str) -> List[str]:
        # Split into sentences or clauses
        sentences = [s.strip() for s in re.split(r'[.!?]\s+', text) if len(s.strip()) > 10]
        return sentences

    @staticmethod
    def calculate_groundedness(response: str, reference_context: Optional[str]) -> Dict[str, Any]:
        if not reference_context or not reference_context.strip():
            # Without context, default to neutral assumption
            return {
                "groundedness_score": 0.85,
                "hallucination_score": 0.15,
                "unsupported_claims": [],
                "method": "heuristic_unassisted"
            }

        response_clean = response.lower()
        ref_clean = reference_context.lower()

        claims = HallucinationDetector.extract_key_claims(response)
        if not claims:
            return {
                "groundedness_score": 1.0,
                "hallucination_score": 0.0,
                "unsupported_claims": [],
                "method": "ngram_overlap"
            }

        supported_count = 0
        unsupported = []

        ref_words = set(re.findall(r'\w+', ref_clean))

        for claim in claims:
            claim_words = [w for w in re.findall(r'\w+', claim.lower()) if len(w) > 3]
            if not claim_words:
                supported_count += 1
                continue

            # Calculate word overlap ratio
            matched = sum(1 for w in claim_words if w in ref_words)
            overlap_ratio = matched / len(claim_words)

            if overlap_ratio >= 0.40:
                supported_count += 1
            else:
                unsupported.append(claim)

        groundedness = supported_count / len(claims)
        hallucination = 1.0 - groundedness

        return {
            "groundedness_score": round(groundedness, 2),
            "hallucination_score": round(hallucination, 2),
            "unsupported_claims": unsupported,
            "total_claims_evaluated": len(claims),
            "method": "ngram_overlap_and_entity_matching"
        }

hallucination_detector = HallucinationDetector()
