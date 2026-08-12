import os
from pydantic import BaseModel, Field

class Settings(BaseModel):
    PROJECT_NAME: str = "LLMControl"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    DEMO_MODE: bool = True
    OPENAI_API_KEY: str = Field(default_factory=lambda: os.getenv("OPENAI_API_KEY", ""))
    
    # Configurable AI Health Weights (Must sum to 1.0)
    HEALTH_WEIGHT_QUALITY: float = 0.30
    HEALTH_WEIGHT_RELIABILITY: float = 0.20
    HEALTH_WEIGHT_LATENCY: float = 0.20
    HEALTH_WEIGHT_COST: float = 0.15
    HEALTH_WEIGHT_SAFETY: float = 0.15

settings = Settings()
