import os
import json
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from dotenv import load_dotenv

load_dotenv()

from .schemas import (
    PredictionRequest,
    PredictionResponse,
    BatchPredictionRequest,
    BatchPredictionResponse,
    HealthResponse,
    MetricsResponse
)
from .predictor import predictor

app = FastAPI(
    title="CampusCare AI - Machine Learning Prediction Service",
    description="NLP microservice for multi-class complaint classification, urgency ranking, and automated routing.",
    version="1.0.0"
)

# CORS Middleware
cors_origins_env = os.getenv("CORS_ORIGINS", "*").strip()
allowed_origins = [o.strip() for o in cors_origins_env.split(",") if o.strip()] if cors_origins_env != "*" else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False if allowed_origins == ["*"] else True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/", tags=["Root"])
def root():
    return {
        "service": "CampusCare AI ML Microservice",
        "status": "online",
        "docs": "/docs",
        "active_model": predictor.active_model
    }

@app.get("/health", response_model=HealthResponse, tags=["Diagnostics"])
def health_check():
    return HealthResponse(
        status="healthy" if predictor.is_loaded else "degraded",
        active_model=predictor.active_model,
        model_loaded=predictor.is_loaded,
        version="1.0.0"
    )

@app.post("/predict", response_model=PredictionResponse, tags=["Inference"])
def predict_complaint(request: PredictionRequest):
    if not request.text or len(request.text.strip()) < 5:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Complaint description must be at least 5 characters long."
        )
    result = predictor.predict(request.text)
    return result

@app.post("/predict/batch", response_model=BatchPredictionResponse, tags=["Inference"])
def predict_batch(request: BatchPredictionRequest):
    if not request.texts:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="List of complaint texts cannot be empty."
        )
    results = predictor.predict_batch(request.texts)
    return BatchPredictionResponse(
        predictions=results,
        total_count=len(results)
    )

@app.get("/metrics", tags=["Evaluation"])
def get_metrics():
    metrics_path = os.path.join(predictor.models_dir, "metrics.json")
    if not os.path.exists(metrics_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Metrics report not found. Please train models first."
        )
    with open(metrics_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    return data

@app.get("/confusion-matrix/{model_name}", tags=["Evaluation"])
def get_confusion_matrix(model_name: str):
    image_name = f"confusion_matrix_{model_name.lower()}.png"
    image_path = os.path.join(predictor.models_dir, image_name)
    if not os.path.exists(image_path):
        # Fallback to svm matrix if specific one doesn't exist
        image_path = os.path.join(predictor.models_dir, "confusion_matrix_svm.png")
        if not os.path.exists(image_path):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Confusion matrix image for {model_name} not found."
            )
    return FileResponse(image_path, media_type="image/png")
