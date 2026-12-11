# Backend — real implementations for the featured projects

Working services behind the portfolio's project claims. Every service has a
**pure-Python core** (real algorithms, zero dependencies, self-tested) and a
thin **FastAPI** layer on top.

| Service | Portfolio project | What the core actually does |
|---|---|---|
| `docmind/` | DocMind — RAG Document Intelligence | Sentence-aware chunking with overlap, TF-IDF + cosine retrieval, extractive answers with grounded citations |
| `modelforge/` | ModelForge — End-to-End MLOps Platform | Linear regression via gradient descent, MSE/R² evaluation, JSON model registry with staged promotion, PSI drift detection |
| `visionqc/` | VisionQC — Real-Time Defect Detection | Robust median/MAD anomaly scoring + seeded isolation-trees ensemble over inspection feature vectors |
| `fincast/` | FinCast — Demand Forecasting Engine | Seasonal-naive + moving-average + Holt-Winters ensemble, walk-forward MAPE backtesting |

## Run the self-tests (no dependencies needed)

```bash
python3 backend/tests/run_all.py
# or individually:
python3 backend/docmind/core.py
python3 backend/modelforge/core.py
python3 backend/visionqc/core.py
python3 backend/fincast/core.py
```

## Run any service as an API

```bash
cd backend/docmind        # or modelforge / visionqc / fincast
pip install -r requirements.txt
uvicorn app:app --port 8001
```

### Endpoints

- **docmind** — `POST /ingest` · `POST /search` · `POST /ask` · `GET /health`
- **modelforge** — `POST /train` · `GET /registry/{name}` · `POST /promote/{name}/{version}` · `POST /predict` · `POST /drift`
- **visionqc** — `POST /calibrate` · `POST /analyze` · `GET /health`
- **fincast** — `POST /forecast` · `POST /backtest` · `GET /health`

Each directory is self-contained — deploy any of them independently
(Containers, Cloud Run, EC2, wherever). The cores are dependency-free so
they also run as plain library code inside notebooks or batch jobs.
