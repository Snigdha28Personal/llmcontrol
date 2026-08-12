from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings

from app.api import health, requests, evaluations, models, incidents

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="LLMControl — LLMOps Production Intelligence Platform API"
)

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Routers under /api
app.include_router(health.router, prefix="/api", tags=["Health"])
app.include_router(requests.router, prefix="/api", tags=["Requests & Traces"])
app.include_router(evaluations.router, prefix="/api", tags=["Evaluations & Prompts"])
app.include_router(models.router, prefix="/api", tags=["Models & Costs & Experiments"])
app.include_router(incidents.router, prefix="/api", tags=["Incidents & Alerts & Playground & Privacy"])

@app.get("/")
def root():
    return {
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "online",
        "demo_mode": settings.DEMO_MODE,
        "docs": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
