from fastapi import APIRouter
from services.model_manager import model_manager

router = APIRouter()


@router.get("/health")
async def health_check():
    status = model_manager.status()
    return {
        "status": "healthy" if status["models_loaded"] else "degraded",
        "models": status,
    }
