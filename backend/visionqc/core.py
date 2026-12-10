"""VisionQC core — robust anomaly detection for inspection features.

Consumes per-item feature vectors (texture stats, edge density, embedding
projections from a vision model) and flags outliers with a robust
median/MAD detector combined with a lightweight isolation-trees ensemble
(seeded — deterministic).

Run the self-test:  python3 core.py
"""

from __future__ import annotations

import random
from dataclasses import dataclass


def median(values: list[float]) -> float:
    ordered = sorted(values)
    n = len(ordered)
    mid = n // 2
    if n % 2 == 1:
        return ordered[mid]
    return (ordered[mid - 1] + ordered[mid]) / 2


def mad(values: list[float]) -> float:
    center = median(values)
    return median([abs(value - center) for value in values])


class RobustZDetector:
    """Per-dimension median/MAD z-scores; score = max |z| across dims."""

    def __init__(self) -> None:
        self.centers: list[float] = []
        self.scales: list[float] = []

    def fit(self, rows: list[list[float]]) -> "RobustZDetector":
        if not rows:
            raise ValueError("empty training set")
        dimensions = len(rows[0])
        columns = [[row[i] for row in rows] for i in range(dimensions)]
        self.centers = [median(column) for column in columns]
        self.scales = [max(mad(column), 1e-6) for column in columns]
        return self

    def score(self, row: list[float]) -> float:
        return max(
            0.6745 * abs(value - center) / scale
            for value, center, scale in zip(row, self.centers, self.scales)
        )

    def predict(self, rows: list[list[float]], threshold: float = 3.5) -> list[bool]:
        return [self.score(row) > threshold for row in rows]


class IsolationTrees:
    """Lightweight isolation scoring: short random-split paths = anomalous.

    Each tree is a nested (dimension, split, left, right) node; leaves are
    None. The path length from root to leaf is the isolation depth.
    """

    def __init__(self, n_trees: int = 24, sample_size: int = 64, seed: int = 13):
        self.n_trees = n_trees
        self.sample_size = sample_size
        self.seed = seed
        self._trees: list = []

    def _build(self, rng: random.Random, rows: list[list[float]], depth: int):
        if depth >= 8 or len(rows) <= 1:
            return None
        dimension = rng.randrange(len(rows[0]))
        values = [row[dimension] for row in rows]
        low, high = min(values), max(values)
        if high == low:
            return None
        split = rng.uniform(low, high)
        left_rows = [row for row in rows if row[dimension] < split]
        right_rows = [row for row in rows if row[dimension] >= split]
        return (
            dimension,
            split,
            self._build(rng, left_rows, depth + 1),
            self._build(rng, right_rows, depth + 1),
        )

    def fit(self, rows: list[list[float]]) -> "IsolationTrees":
        rng = random.Random(self.seed)
        self._trees = []
        for _ in range(self.n_trees):
            sample = [
                rows[rng.randrange(len(rows))]
                for _ in range(min(self.sample_size, len(rows)))
            ]
            self._trees.append(self._build(rng, sample, 0))
        return self

    @staticmethod
    def _path_length(row: list[float], tree, depth: int = 0) -> float:
        if tree is None:
            return depth
        dimension, split, left, right = tree
        if row[dimension] < split:
            return IsolationTrees._path_length(row, left, depth + 1)
        return IsolationTrees._path_length(row, right, depth + 1)

    def score(self, row: list[float]) -> float:
        """Higher = more anomalous (shorter average isolation path)."""
        if not self._trees:
            return 0.0
        average_path = sum(self._path_length(row, tree) for tree in self._trees) / len(
            self._trees
        )
        return 1.0 / (1.0 + average_path)


@dataclass
class AnalysisResult:
    flags: list[bool]
    scores: list[float]
    threshold: float
    flagged_rate: float


class EnsembleDetector:
    """Combines robust z-scores and isolation paths into one score."""

    def __init__(self) -> None:
        self.z = RobustZDetector()
        self.trees = IsolationTrees()
        self._max_iso = 1.0

    def fit(self, rows: list[list[float]]) -> "EnsembleDetector":
        self.z.fit(rows)
        self.trees.fit(rows)
        self._max_iso = max((self.trees.score(row) for row in rows), default=1.0) or 1.0
        return self

    def score(self, row: list[float]) -> float:
        z_component = min(self.z.score(row) / 6.0, 1.0)
        iso_component = min(self.trees.score(row) / self._max_iso, 1.0)
        return 0.6 * z_component + 0.4 * iso_component

    def analyze(self, rows: list[list[float]], threshold: float = 0.55) -> AnalysisResult:
        scores = [self.score(row) for row in rows]
        flags = [score > threshold for score in scores]
        flagged_rate = sum(flags) / (len(flags) or 1)
        return AnalysisResult(flags, scores, threshold, flagged_rate)


def self_test() -> None:
    rng = random.Random(3)
    inliers = [[rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0, 1)] for _ in range(200)]
    outliers = [[6.2, -5.8, 7.1], [7.4, 6.9, -6.2], [-7.8, 6.4, 5.9], [-6.1, -7.2, -6.6]]
    detector = EnsembleDetector().fit(inliers)
    result = detector.analyze(inliers + outliers)

    true_positives = sum(result.flags[-len(outliers):])
    false_positives = sum(result.flags[: len(inliers)])
    assert true_positives >= 3, (true_positives, result.scores[-4:])
    assert false_positives <= 8, false_positives
    print("visionqc.core self-test ✓")


if __name__ == "__main__":
    self_test()
