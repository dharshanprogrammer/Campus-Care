from typing import List, Dict, Optional, Any
from pydantic import BaseModel, Field

class PredictionRequest(BaseModel):
    text: str = Field(..., min_length=5, description="Complaint text description")

class BatchPredictionRequest(BaseModel):
    texts: List[str] = Field(..., min_items=1, description="List of complaint texts")

class PredictionResponse(BaseModel):
    category: str
    urgency: str
    department: str
    confidence: float
    probabilities: Dict[str, float]
    urgency_probabilities: Dict[str, float]
    model: str
    latency_ms: float
    safety_escalation: bool = False

class BatchPredictionResponse(BaseModel):
    predictions: List[PredictionResponse]
    total_count: int

class HealthResponse(BaseModel):
    status: str
    active_model: str
    model_loaded: bool
    version: str = "1.0.0"

class MetricsResponse(BaseModel):
    models: Dict[str, Any]
    active_model: str
    dataset_summary: Dict[str, Any]
