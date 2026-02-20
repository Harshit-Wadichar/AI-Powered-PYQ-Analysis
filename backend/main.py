"""
FastAPI Application Entry Point

University Question Paper Analysis & Priority Ranking System
"""
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import upload, analyze

# ── Logging ────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)

# ── App instance ───────────────────────────────────────────────────────────
app = FastAPI(
    title="University Question Paper Analysis API",
    description=(
        "Upload PDFs of previous-year question papers. "
        "The system extracts questions via OCR, detects semantic similarity "
        "using BERT embeddings, groups them, and returns a priority-ranked list."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS — allow React dev server ──────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ────────────────────────────────────────────────────────────────
app.include_router(upload.router)
app.include_router(analyze.router)


@app.get("/", tags=["Health"])
async def root():
    return {
        "status": "ok",
        "message": "University Question Paper Analysis API",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
async def health():
    return {"status": "healthy"}
