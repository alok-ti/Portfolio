"""DocMind API — retrieval-augmented document intelligence (FastAPI).

Run:  cd backend/docmind && pip install -r requirements.txt && uvicorn app:app
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from core import TfIdfIndex

app = FastAPI(title="DocMind", version="1.0.0")
INDEX = TfIdfIndex()


class IngestRequest(BaseModel):
    doc_id: str = Field(min_length=1, max_length=120)
    text: str = Field(min_length=1)


class SearchRequest(BaseModel):
    query: str = Field(min_length=1)
    k: int = Field(default=5, ge=1, le=20)


class AskRequest(BaseModel):
    query: str = Field(min_length=1)
    k: int = Field(default=3, ge=1, le=10)


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "documents_indexed": len(INDEX)}


@app.post("/ingest")
def ingest(request: IngestRequest) -> dict:
    chunks = INDEX.add_document(request.doc_id, request.text)
    return {"doc_id": request.doc_id, "chunks_added": chunks, "total_chunks": len(INDEX)}


@app.post("/search")
def search(request: SearchRequest) -> dict:
    results = INDEX.search(request.query, k=request.k)
    return {
        "query": request.query,
        "results": [
            {
                "chunk_id": result.chunk.chunk_id,
                "doc_id": result.chunk.doc_id,
                "score": round(result.score, 4),
                "text": result.chunk.text,
            }
            for result in results
        ],
    }


@app.post("/ask")
def ask(request: AskRequest) -> dict:
    if len(INDEX) == 0:
        raise HTTPException(status_code=409, detail="No documents ingested yet")
    return INDEX.answer(request.query, k=request.k)
