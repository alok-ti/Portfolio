"""ModelForge API — MLOps registry, training and drift (FastAPI).

Run:  cd backend/modelforge && pip install -r requirements.txt && uvicorn app:app
"""

import os

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from core import ModelRegistry, evaluate, predict, psi, train_linear_regression

app = FastAPI(title="ModelForge", version="1.0.0")
REGISTRY = ModelRegistry(os.path.join(os.path.dirname(__file__), "registry.json"))


class TrainRequest(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    X: list[list[float]] = Field(min_length=20)
    y: list[float] = Field(min_length=20)


class PredictRequest(BaseModel):
    name: str
    version: int | None = None
    X: list[list[float]]


class DriftRequest(BaseModel):
    expected: list[float] = Field(min_length=20)
    actual: list[float] = Field(min_length=20)


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/train")
def train(request: TrainRequest) -> dict:
    if len(request.X) != len(request.y):
        raise HTTPException(status_code=422, detail="X and y misaligned")
    model = train_linear_regression(request.X, request.y)
    version = REGISTRY.register(request.name, model)
    metrics = evaluate(model, request.X, request.y)
    return {"name": request.name, "version": version, "stage": "staging", "metrics": metrics}


@app.get("/registry/{name}")
def registry(name: str) -> dict:
    return {"name": name, "versions": REGISTRY.list(name)}


@app.post("/promote/{name}/{version}")
def promote(name: str, version: int) -> dict:
    try:
        entry = REGISTRY.promote(name, version)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return {"name": name, "version": entry["version"], "stage": entry["stage"]}


@app.post("/predict")
def predict_endpoint(request: PredictRequest) -> dict:
    try:
        entry = REGISTRY.get(request.name, request.version)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    predictions = [predict(row, entry["payload"]) for row in request.X]
    return {"name": request.name, "version": entry["version"], "predictions": predictions}


@app.post("/drift")
def drift(request: DriftRequest) -> dict:
    score = psi(request.expected, request.actual)
    severity = "low" if score < 0.1 else "medium" if score < 0.25 else "high"
    return {"psi": round(score, 4), "severity": severity}
