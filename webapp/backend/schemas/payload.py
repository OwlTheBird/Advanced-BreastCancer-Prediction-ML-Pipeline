"""
Pydantic v2 schemas for request/response validation.
Ranges derived from the Wisconsin Breast Cancer dataset with generous buffers.
"""
from pydantic import BaseModel, Field
from typing import Optional, Dict


# ──────────────────────────────────────────────
# Request Schema
# ──────────────────────────────────────────────
class CancerFeatureSchema(BaseModel):
    """
    Strict input schema for the 12 selected breast-cancer features.
    Each field has ge/le validators based on dataset-observed ranges
    (with ~20 % headroom for unseen samples).
    """
    model_name: Optional[str] = Field(
        None, description="Optional name of the classification model to use."
    )

    # ── Size Metrics ──
    radius_mean: float = Field(
        ..., ge=0.0, le=40.0,
        description="Mean of distances from centre to points on the perimeter",
    )
    radius_worst: float = Field(
        ..., ge=0.0, le=50.0,
        description="Worst (largest) radius value",
    )
    area_mean: float = Field(
        ..., ge=0.0, le=4000.0,
        description="Mean tumour area",
    )
    area_worst: float = Field(
        ..., ge=0.0, le=6000.0,
        description="Worst (largest) tumour area",
    )
    perimeter_worst: float = Field(
        ..., ge=0.0, le=350.0,
        description="Worst (largest) tumour perimeter",
    )
    perimeter_se: float = Field(
        ..., ge=0.0, le=30.0,
        description="Standard error of tumour perimeter",
    )

    # ── Texture Metrics ──
    texture_mean: float = Field(
        ..., ge=0.0, le=60.0,
        description="Mean grey-scale value (texture)",
    )
    texture_worst: float = Field(
        ..., ge=0.0, le=65.0,
        description="Worst (highest) texture value",
    )

    # ── Concavity Metrics ──
    concavity_mean: float = Field(
        ..., ge=0.0, le=1.0,
        description="Mean severity of concave portions of the contour",
    )
    concavity_worst: float = Field(
        ..., ge=0.0, le=2.0,
        description="Worst concavity value",
    )
    concave_points_mean: float = Field(
        ..., ge=0.0, le=0.5,
        description="Mean number of concave portions of the contour",
    )
    concave_points_worst: float = Field(
        ..., ge=0.0, le=0.5,
        description="Worst (highest) number of concave portions",
    )

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "radius_mean": 17.99,
                    "radius_worst": 25.38,
                    "area_mean": 1001.0,
                    "area_worst": 2019.0,
                    "perimeter_worst": 184.6,
                    "perimeter_se": 8.589,
                    "texture_mean": 10.38,
                    "texture_worst": 17.33,
                    "concavity_mean": 0.3001,
                    "concavity_worst": 0.7119,
                    "concave_points_mean": 0.1471,
                    "concave_points_worst": 0.2654,
                }
            ]
        }
    }


# ──────────────────────────────────────────────
# Response Schemas
# ──────────────────────────────────────────────
class ClassificationResponse(BaseModel):
    prediction: int
    label: str
    confidence: float
    probabilities: Dict[str, float]


class ClusteringResponse(BaseModel):
    cluster: int
    label: str
    message: str
