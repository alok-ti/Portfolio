"""ModelForge core — training, evaluation, registry, drift (pure Python).

Linear regression via gradient descent, MSE/R² evaluation, a JSON-file
model registry with staged promotion, and PSI-based drift detection.

Run the self-test:  python3 core.py
"""

from __future__ import annotations

import json
import math
import os
import random
import tempfile
from dataclasses import dataclass


def train_linear_regression(
    X: list[list[float]],
    y: list[float],
    learning_rate: float = 0.05,
    epochs: int = 400,
) -> dict:
    """Fit y ≈ Xw + b with batch gradient descent; returns the model card."""
    if not X or len(X) != len(y):
        raise ValueError("X and y must be non-empty and aligned")
    n_features = len(X[0])
    n = len(X)
    weights = [0.0] * n_features
    bias = 0.0
    history: list[float] = []

    for epoch in range(epochs):
        grad_w = [0.0] * n_features
        grad_b = 0.0
        for row, target in zip(X, y):
            prediction = bias + sum(w * x for w, x in zip(weights, row))
            error = prediction - target
            grad_b += error
            for i, x in enumerate(row):
                grad_w[i] += error * x
        weights = [w - learning_rate * g / n for w, g in zip(weights, grad_w)]
        bias -= learning_rate * grad_b / n
        if epoch % 100 == 0:
            predictions = [bias + sum(w * x for w, x in zip(weights, row)) for row in X]
            history.append(mse(y, predictions))

    return {"weights": weights, "bias": bias, "loss_history": history}


def predict(row: list[float], model: dict) -> float:
    return model["bias"] + sum(w * x for w, x in zip(model["weights"], row))


def mse(actual: list[float], predicted: list[float]) -> float:
    n = len(actual)
    return sum((a - p) ** 2 for a, p in zip(actual, predicted)) / (n or 1)


def r2(actual: list[float], predicted: list[float]) -> float:
    mean = sum(actual) / (len(actual) or 1)
    total = sum((a - mean) ** 2 for a in actual)
    residual = sum((a - p) ** 2 for a, p in zip(actual, predicted))
    return 1.0 - residual / (total or 1.0)


def evaluate(model: dict, X: list[list[float]], y: list[float]) -> dict:
    predictions = [predict(row, model) for row in X]
    return {
        "mse": round(mse(y, predictions), 6),
        "r2": round(r2(y, predictions), 6),
        "n_samples": len(y),
    }


@dataclass
class RegistryEntry:
    version: int
    payload: dict
    stage: str  # "staging" | "production"


class ModelRegistry:
    """Small JSON-file registry: register -> promote -> serve."""

    def __init__(self, path: str) -> None:
        self.path = path
        self._store: dict[str, dict] = {}
        if os.path.exists(self.path):
            with open(self.path, encoding="utf-8") as handle:
                self._store = json.load(handle)

    def _flush(self) -> None:
        directory = os.path.dirname(self.path)
        if directory:
            os.makedirs(directory, exist_ok=True)
        with open(self.path, "w", encoding="utf-8") as handle:
            json.dump(self._store, handle, indent=2)

    def register(self, name: str, payload: dict) -> int:
        entries = self._store.setdefault(name, {})
        version = max((int(v) for v in entries), default=0) + 1
        entries[str(version)] = {
            "version": version,
            "payload": payload,
            "stage": "staging",
        }
        self._flush()
        return version

    def promote(self, name: str, version: int) -> dict:
        entries = self._store.get(name, {})
        entry = entries.get(str(version))
        if not entry:
            raise KeyError(f"{name} v{version} not found")
        for other in entries.values():
            if other["stage"] == "production":
                other["stage"] = "archived"
        entry["stage"] = "production"
        self._flush()
        return entry

    def get(self, name: str, version: int | None = None) -> dict:
        entries = self._store.get(name, {})
        if version is not None:
            entry = entries.get(str(version))
            if not entry:
                raise KeyError(f"{name} v{version} not found")
            return entry
        production = [e for e in entries.values() if e["stage"] == "production"]
        if production:
            return production[-1]
        if entries:
            return entries[str(max(int(v) for v in entries))]
        raise KeyError(f"{name} has no versions")

    def list(self, name: str) -> list[dict]:
        entries = self._store.get(name, {})
        return [
            {"version": e["version"], "stage": e["stage"]}
            for e in sorted(entries.values(), key=lambda e: e["version"])
        ]


def psi(
    expected: list[float],
    actual: list[float],
    bins: int = 10,
) -> float:
    """Population Stability Index between two distributions."""
    if not expected or not actual:
        raise ValueError("both samples must be non-empty")
    low = min(min(expected), min(actual))
    high = max(max(expected), max(actual))
    if high == low:
        return 0.0
    width = (high - low) / bins

    def histogram(sample: list[float]) -> list[float]:
        counts = [0.0] * bins
        for value in sample:
            index = min(int((value - low) / width), bins - 1)
            counts[index] += 1
        total = sum(counts) or 1.0
        return [(c + 0.5) / total for c in counts]  # Laplace smoothing

    expected_hist = histogram(expected)
    actual_hist = histogram(actual)
    return sum(
        (a - e) * math.log(a / e) for e, a in zip(expected_hist, actual_hist)
    )


def self_test() -> None:
    rng = random.Random(7)
    X = [[rng.uniform(-3, 3)] for _ in range(240)]
    y = [3.0 * row[0] + 2.0 + rng.gauss(0, 0.15) for row in X]
    model = train_linear_regression(X, y)
    w = model["weights"][0]
    assert abs(w - 3.0) < 0.15, w
    assert abs(model["bias"] - 2.0) < 0.25, model["bias"]
    metrics = evaluate(model, X, y)
    assert metrics["r2"] > 0.98, metrics

    with tempfile.TemporaryDirectory() as tmp:
        registry = ModelRegistry(os.path.join(tmp, "registry.json"))
        v1 = registry.register("churn", model)
        registry.promote("churn", v1)
        loaded = registry.get("churn")
        assert loaded["payload"]["weights"] == model["weights"]
        assert loaded["stage"] == "production"

    baseline = [rng.gauss(0, 1) for _ in range(500)]
    same = [rng.gauss(0, 1) for _ in range(500)]
    shifted = [rng.gauss(1.2, 1) for _ in range(500)]
    assert psi(baseline, same) < 0.15
    assert psi(baseline, shifted) > 0.2
    print("modelforge.core self-test ✓")


if __name__ == "__main__":
    self_test()
