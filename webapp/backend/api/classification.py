from fastapi import APIRouter, HTTPException
from schemas.payload import CancerFeatureSchema, ClassificationResponse
from services.model_manager import model_manager

router = APIRouter()


@router.post("/classification", response_model=ClassificationResponse)
async def predict_classification(payload: CancerFeatureSchema):
    try:
        data = payload.model_dump()
        model_name = data.get("model_name")
        result = model_manager.predict_classification(data, model_name=model_name)
        return result
    except ValueError as ve:
        # Model not loaded or input issue → 400
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Classification inference failed: {str(e)}",
        )
