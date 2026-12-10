"""VisionQC API — real-time defect anomaly detection (FastAPI).

Run:  cd backend/visionqc && pip install -r requirements.txt && uvicorn app:app
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from core import EnsembleDetector

app = FastAPI(title="VisionQC", version="1.0.0")
DETECTOR = EnsembleDetector()
CALIBRATED = False


class CalibrateRequest(BaseModel):
    """Feature vectors from known-good production items."""

    rows: list[list[float]] = Field(min_length=30)


class AnalyzeRequest(BaseModel):
    rows: list[list[float]] = Field(min_length=1)
    threshold: float = Field(default=0.55, ge=0.0, le=1.0)


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "calibrated": CALIBRATED}


@app.post("/calibrate")
def calibrate(request: CalibrateRequest) -> dict:
    global CALIBRATED
    dimensions = len(request.rows[0])
    if any(len(row) != dimensions for row in request.rows):
        raise HTTPException(status_code=422, detail="inconsistent feature dimensions")
    DETECTOR.fit(request.rows)
    CALIBRATED = True
    return {"status": "calibrated", "n_items": len(request.rows), "dimensions": dimensions}


@app.post("/analyze")
def analyze(request: AnalyzeRequest) -> dict:
    if not CALIBRATED:
        raise HTTPException(status_code=409, detail="calibrate with good items first")
    result = DETECTOR.analyze(request.rows, threshold=request.threshold)
    return {
        "flags": result.flags,
        "scores": [round(score, 4) for score in result.scores],
        "threshold": result.threshold,
        "flagged_rate": round(result.flagged_rate, 4),
    }
