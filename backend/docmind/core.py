"""DocMind core — retrieval and extractive answering with citations.

Pure-Python TF-IDF retrieval (cosine similarity) over sentence-packed
chunks with overlap, plus extractive answers that always return source
spans. No third-party dependencies.

Run the self-test:  python3 core.py
"""

from __future__ import annotations

import math
import re
from dataclasses import dataclass

TOKEN_RE = re.compile(r"[a-z0-9']+")
SENTENCE_RE = re.compile(r"(?<=[.!?])\s+")


def tokenize(text: str) -> list[str]:
    return TOKEN_RE.findall(text.lower())


@dataclass(frozen=True)
class Chunk:
    doc_id: str
    chunk_id: str
    text: str
    start: int
    end: int


@dataclass(frozen=True)
class SearchResult:
    chunk: Chunk
    score: float


class TfIdfIndex:
    """In-memory TF-IDF index with sentence-aware chunking."""

    def __init__(self) -> None:
        self.chunks: list[Chunk] = []
        self._vectors: list[dict[str, float]] = []
        self._idf: dict[str, float] = {}

    def __len__(self) -> int:
        return len(self.chunks)

    def add_document(
        self,
        doc_id: str,
        text: str,
        chunk_size: int = 420,
        overlap_sentences: int = 1,
    ) -> int:
        """Chunk a document on sentence boundaries; returns chunks added."""
        sentences = SENTENCE_RE.split(text.strip())
        starts: list[int] = []
        cursor = 0
        for sentence in sentences:
            index = text.find(sentence, cursor)
            if index < 0:
                index = cursor
            starts.append(index)
            cursor = index + len(sentence)

        added = 0
        buffer = ""
        buffer_start = 0
        pending: list[str] = []
        for sentence, start in zip(sentences, starts):
            if not buffer:
                buffer_start = start
            buffer = f"{buffer} {sentence}".strip() if buffer else sentence
            pending.append(sentence)
            if len(buffer) >= chunk_size:
                self._append(
                    doc_id, buffer, buffer_start, buffer_start + len(buffer)
                )
                added += 1
                pending = pending[-overlap_sentences:] if overlap_sentences else []
                buffer = " ".join(pending)
                buffer_start = start + len(sentence) - len(buffer)
        if buffer.strip():
            self._append(doc_id, buffer, buffer_start, buffer_start + len(buffer))
            added += 1
        self._rebuild()
        return added

    def _append(self, doc_id: str, text: str, start: int, end: int) -> None:
        chunk_id = f"{doc_id}#chunk-{len(self.chunks)}"
        self.chunks.append(Chunk(doc_id, chunk_id, text, start, end))

    def _rebuild(self) -> None:
        n = len(self.chunks)
        document_frequency: dict[str, int] = {}
        term_frequencies: list[dict[str, float]] = []
        for chunk in self.chunks:
            counts: dict[str, int] = {}
            for token in tokenize(chunk.text):
                counts[token] = counts.get(token, 0) + 1
            for token in counts:
                document_frequency[token] = document_frequency.get(token, 0) + 1
            term_frequencies.append(self._term_frequency(counts))
        self._idf = {
            token: math.log((n + 1) / (freq + 1)) + 1.0
            for token, freq in document_frequency.items()
        }
        self._vectors = [self._weight(tf) for tf in term_frequencies]

    @staticmethod
    def _term_frequency(counts: dict[str, int]) -> dict[str, float]:
        total = sum(counts.values()) or 1
        return {token: count / total for token, count in counts.items()}

    def _weight(self, tf: dict[str, float]) -> dict[str, float]:
        return {
            token: value * self._idf.get(token, 0.0) for token, value in tf.items()
        }

    def _query_vector(self, query: str) -> dict[str, float]:
        counts: dict[str, int] = {}
        for token in tokenize(query):
            counts[token] = counts.get(token, 0) + 1
        return self._weight(self._term_frequency(counts))

    @staticmethod
    def _cosine(a: dict[str, float], b: dict[str, float]) -> float:
        if len(a) > len(b):
            a, b = b, a
        dot = sum(value * b.get(token, 0.0) for token, value in a.items())
        norm_a = math.sqrt(sum(v * v for v in a.values())) or 1.0
        norm_b = math.sqrt(sum(v * v for v in b.values())) or 1.0
        return dot / (norm_a * norm_b)

    def search(self, query: str, k: int = 5) -> list[SearchResult]:
        vector = self._query_vector(query)
        scored = [
            SearchResult(chunk, self._cosine(vector, vec))
            for chunk, vec in zip(self.chunks, self._vectors)
        ]
        scored.sort(key=lambda result: result.score, reverse=True)
        return [result for result in scored[:k] if result.score > 0]

    def answer(self, query: str, k: int = 3) -> dict:
        """Extractive answer: best-matching sentence + grounded citations."""
        results = self.search(query, k=k)
        if not results:
            return {"answer": "", "confidence": 0.0, "citations": []}

        query_tokens = set(tokenize(query))
        best_sentence = ""
        best_score = -1.0
        for result in results:
            for sentence in SENTENCE_RE.split(result.chunk.text):
                tokens = set(tokenize(sentence))
                if not tokens:
                    continue
                overlap = len(query_tokens & tokens) / max(len(query_tokens), 1)
                score = overlap * (0.5 + result.score)
                if score > best_score:
                    best_score = score
                    best_sentence = sentence.strip()

        citations = [
            {
                "chunk_id": result.chunk.chunk_id,
                "doc_id": result.chunk.doc_id,
                "span": [result.chunk.start, result.chunk.end],
                "score": round(result.score, 4),
                "excerpt": result.chunk.text[:160],
            }
            for result in results
        ]
        return {
            "answer": best_sentence,
            "confidence": round(min(max(best_score, 0.0), 1.0), 4),
            "citations": citations,
        }


def self_test() -> None:
    index = TfIdfIndex()
    index.add_document(
        "handbook",
        "The deployment pipeline runs unit tests first. Integration tests "
        "gate every production release. Rollbacks are automated when health "
        "checks fail after a deploy.",
    )
    index.add_document(
        "runbook",
        "On-call engineers receive alerts from the monitoring stack. "
        "Severity one incidents trigger the incident bridge immediately.",
    )
    results = index.search("how are production releases gated")
    assert results and results[0].chunk.doc_id == "handbook", results
    answer = index.answer("who receives alerts")
    assert "on-call" in answer["answer"].lower(), answer
    assert answer["citations"], answer
    print("docmind.core self-test ✓")


if __name__ == "__main__":
    self_test()
