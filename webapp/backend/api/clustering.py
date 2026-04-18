from fastapi import APIRouter, HTTPException
from schemas.payload import CancerFeatureSchema, ClusteringResponse
from services.model_manager import model_manager

router = APIRouter()


@router.post("/clustering", response_model=ClusteringResponse)
async def predict_clustering(payload: CancerFeatureSchema):
    try:
        result = model_manager.predict_clustering(payload.model_dump())
        return result
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Clustering inference failed: {str(e)}",
        )
