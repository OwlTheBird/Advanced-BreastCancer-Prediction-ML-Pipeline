from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager

from api.health import router as health_router
from api.classification import router as classification_router
from api.clustering import router as clustering_router
from services.model_manager import model_manager

# --- Lifespan Manager ---
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    print("Starting up: Loading Machine Learning models...")
    model_manager.load_models()
    yield
    # Shutdown actions
    print("Shutting down: Unloading models and freeing resources...")
    model_manager.offload_models()

# --- App Initialization ---
app = FastAPI(
    title="ML Model Serving API",
    description="Production-grade API to serve PyTorch and scikit-learn models.",
    version="1.0.0",
    lifespan=lifespan
)

# --- CORS Middleware Setup ---
# Accepting requests from the React frontend (usually running on port 5173 for Vite)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Global Error Handler ---
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={"message": "An internal unexpected error occurred.", "details": str(exc)},
    )

# --- Routers ---
app.include_router(health_router, prefix="/api", tags=["General"])
app.include_router(classification_router, prefix="/api/predict", tags=["Prediction"])
app.include_router(clustering_router, prefix="/api/predict", tags=["Prediction"])

if __name__ == "__main__":
    import uvicorn
    # Make sure to run this using `cd backend` then `python main.py` or `uvicorn main:app --reload`
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
