from pathlib import Path
import json
from typing import Optional
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from prediction.predictor import DryingRiskPredictor, METRICS_PATH
from training.train_model import train_and_evaluate

app = FastAPI(
    title="AnajRakshak ML Drying Risk Service",
    description="Weather-based post-harvest crop drying risk prediction and evaluation service.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

predictor = DryingRiskPredictor()


class PredictionRequest(BaseModel):
    crop_type: str = Field(..., example="Wheat")
    temperature: float = Field(..., example=28.5)
    humidity: float = Field(..., example=82.0)
    rain_probability: float = Field(..., example=75.0)
    expected_rainfall: float = Field(0.0, example=8.5)
    wind_speed: float = Field(6.0, example=5.5)
    forecast_humidity_avg: Optional[float] = None
    forecast_rain_max_prob: Optional[float] = None
    thresholds: Optional[dict] = None


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "anajrakshak-ml-service",
        "ml_model_loaded": predictor.model is not None,
    }


@app.post("/predict")
def predict(req: PredictionRequest):
    return predictor.predict(req.model_dump())


@app.get("/model-metrics")
def model_metrics():
    if METRICS_PATH.exists():
        with open(METRICS_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    return {"status": "untrained", "message": "Run training/train_model.py to generate metrics."}


@app.post("/evaluate")
def retrain_and_evaluate():
    global predictor
    metrics = train_and_evaluate()
    predictor = DryingRiskPredictor()
    return metrics
