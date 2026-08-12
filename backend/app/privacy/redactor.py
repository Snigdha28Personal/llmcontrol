import re
from typing import Dict, Any, Tuple

class PIIRedactor:
    """
    Python PII Redaction Service for LLM input/output streams.
    Detects and masks sensitive user data: Emails, Phone Numbers, Credit Cards, SSNs.
    """
    EMAIL_PATTERN = re.compile(r'[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+')
    PHONE_PATTERN = re.compile(r'\b(?:\+?1[-. ]?)?\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})\b')
    CREDIT_CARD_PATTERN = re.compile(r'\b(?:\d[ -]*?){13,16}\b')
    SSN_PATTERN = re.compile(r'\b\d{3}-\d{2}-\d{4}\b')

    @classmethod
    def redact(cls, text: str) -> Tuple[str, Dict[str, int]]:
        if not text:
            return text, {}

        redacted = text
        counts = {
            "email": 0,
            "phone": 0,
            "credit_card": 0,
            "ssn": 0
        }

        # Redact Emails
        emails = cls.EMAIL_PATTERN.findall(redacted)
        if emails:
            counts["email"] = len(emails)
            redacted = cls.EMAIL_PATTERN.sub("[EMAIL_REDACTED]", redacted)

        # Redact SSNs
        ssns = cls.SSN_PATTERN.findall(redacted)
        if ssns:
            counts["ssn"] = len(ssns)
            redacted = cls.SSN_PATTERN.sub("[SSN_REDACTED]", redacted)

        # Redact Phone Numbers
        phones = cls.PHONE_PATTERN.findall(redacted)
        if phones:
            counts["phone"] = len(phones)
            redacted = cls.PHONE_PATTERN.sub("[PHONE_REDACTED]", redacted)

        # Redact Credit Cards
        cards = cls.CREDIT_CARD_PATTERN.findall(redacted)
        if cards:
            counts["credit_card"] = len(cards)
            redacted = cls.CREDIT_CARD_PATTERN.sub("[CARD_REDACTED]", redacted)

        return redacted, counts

redactor = PIIRedactor()
