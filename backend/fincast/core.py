"""FinCast core — ensemble forecasting + walk-forward backtest (pure Python).

Seasonal-naive, moving-average and additive Holt-Winters (triple
exponential smoothing) combined into one ensemble, with MAPE-scored
walk-forward backtesting.

Run the self-test:  python3 core.py
"""

from __future__ import annotations

import random
from dataclasses import dataclass


def mape(actual: list[float], predicted: list[float]) -> float:
    pairs = [(a, p) for a, p in zip(actual, predicted) if a != 0]
    if not pairs:
        raise ValueError("no non-zero actuals to score")
    return 100.0 * sum(abs((a - p) / a) for a, p in pairs) / len(pairs)


def naive_forecast(series: list[float], horizon: int, season_length: int) -> list[float]:
    """Seasonal naive: repeat the last full season."""
    season = series[-season_length:]
    return [season[i % season_length] for i in range(horizon)]


def moving_average_forecast(series: list[float], horizon: int, window: int = 7) -> list[float]:
    window = min(window, len(series))
    average = sum(series[-window:]) / window
    return [average] * horizon


def holt_winters_additive(
    series: list[float],
    season_length: int,
    horizon: int,
    alpha: float = 0.3,
    beta: float = 0.05,
    gamma: float = 0.2,
) -> tuple[list[float], list[float]]:
    """Additive triple exponential smoothing -> (fitted, forecast)."""
    n = len(series)
    if n < season_length * 2:
        raise ValueError("need at least two full seasons")

    season_average = sum(series[:season_length]) / season_length
    level = season_average
    trend = (sum(series[season_length : 2 * season_length]) - season_average * season_length) / season_length
    seasonal = [series[i] - season_average for i in range(season_length)]

    fitted: list[float] = []
    for index in range(n):
        season_index = index % season_length
        prediction = level + trend + seasonal[season_index]
        fitted.append(prediction)
        value = series[index]
        previous_level = level
        level = alpha * (value - seasonal[season_index]) + (1 - alpha) * (level + trend)
        trend = beta * (level - previous_level) + (1 - beta) * trend
        seasonal[season_index] = gamma * (value - level) + (1 - gamma) * seasonal[season_index]

    forecast = [
        level + (step + 1) * trend + seasonal[step % season_length]
        for step in range(horizon)
    ]
    return fitted, forecast


@dataclass
class EnsembleResult:
    forecast: list[float]
    components: dict


def ensemble_forecast(
    series: list[float],
    horizon: int,
    season_length: int = 7,
) -> EnsembleResult:
    if len(series) < season_length * 2:
        raise ValueError("series too short for the given season length")
    naive = naive_forecast(series, horizon, season_length)
    average = moving_average_forecast(series, horizon)
    _, winters = holt_winters_additive(series, season_length, horizon)
    combined = [
        0.3 * n + 0.2 * a + 0.5 * w for n, a, w in zip(naive, average, winters)
    ]
    return EnsembleResult(
        forecast=[round(value, 4) for value in combined],
        components={
            "seasonal_naive": [round(v, 4) for v in naive],
            "moving_average": [round(v, 4) for v in average],
            "holt_winters": [round(v, 4) for v in winters],
        },
    )


def backtest(
    series: list[float],
    season_length: int = 7,
    horizon: int = 7,
    folds: int = 4,
) -> dict:
    """Walk-forward backtest: train on the past, score the next horizon."""
    scores: list[float] = []
    for fold in range(folds):
        cutoff = len(series) - (folds - fold) * horizon
        if cutoff < season_length * 2:
            continue
        train = series[:cutoff]
        test = series[cutoff : cutoff + horizon]
        result = ensemble_forecast(train, len(test), season_length)
        scores.append(mape(test, result.forecast))
    if not scores:
        raise ValueError("series too short for the requested folds")
    return {
        "fold_mape": [round(score, 2) for score in scores],
        "mean_mape": round(sum(scores) / len(scores), 2),
        "folds": len(scores),
        "horizon": horizon,
    }


def self_test() -> None:
    rng = random.Random(11)
    season = [8, 12, 18, 24, 20, 14, 6]
    series = [
        40.0 + index * 0.45 + season[index % 7] + rng.gauss(0, 0.7)
        for index in range(120)
    ]
    result = ensemble_forecast(series, horizon=7, season_length=7)
    assert len(result.forecast) == 7
    scores = backtest(series, season_length=7, horizon=7, folds=4)
    assert scores["mean_mape"] < 15.0, scores
    print("fincast.core self-test ✓")


if __name__ == "__main__":
    self_test()
