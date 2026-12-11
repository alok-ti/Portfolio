"""FinCast API — demand forecasting engine (FastAPI).

Run:  cd backend/fincast && pip install -r requirements.txt && uvicorn app:app
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from core import backtest, ensemble_forecast

app = FastAPI(title="FinCast", version="1.0.0")


class SeriesRequest(BaseModel):
    series: list[float] = Field(min_length=30)
    horizon: int = Field(default=7, ge=1, le=60)
    season_length: int = Field(default=7, ge=2, le=60)


class BacktestRequest(BaseModel):
    series: list[float] = Field(min_length=60)
    season_length: int = Field(default=7, ge=2, le=60)
    horizon: int = Field(default=7, ge=1, le=30)
    folds: int = Field(default=4, ge=1, le=12)


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/forecast")
def forecast(request: SeriesRequest) -> dict:
    try:
        result = ensemble_forecast(
            request.series, request.horizon, request.season_length
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return {
        "forecast": result.forecast,
        "horizon": request.horizon,
        "season_length": request.season_length,
        "components": result.components,
    }


@app.post("/backtest")
def backtest_endpoint(request: BacktestRequest) -> dict:
    try:
        return backtest(
            request.series,
            season_length=request.season_length,
            horizon=request.horizon,
            folds=request.folds,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
