"""
BERT Embedding Service — generates sentence embeddings and computes
pairwise cosine similarity using sentence-transformers.

Model: sentence-transformers/all-MiniLM-L6-v2
  - Lightweight (22M params, 80 MB)
  - Fast inference on CPU
  - Strong performance on semantic similarity tasks
  - Output: 384-dimensional embeddings
"""
import os
import logging
import numpy as np
from typing import List

from dotenv import load_dotenv
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

load_dotenv()

log = logging.getLogger(__name__)

MODEL_NAME = os.getenv("BERT_MODEL", "sentence-transformers/all-MiniLM-L6-v2")

# ── Lazy-load the model (singleton) ───────────────────────────────────────
_model: SentenceTransformer | None = None


def get_model() -> SentenceTransformer:
    """Load (or return cached) SentenceTransformer model."""
    global _model
    if _model is None:
        log.info(f"Loading BERT model: {MODEL_NAME}")
        _model = SentenceTransformer(MODEL_NAME)
        log.info("Model loaded successfully")
    return _model


def generate_embeddings(questions: List[str]) -> np.ndarray:
    """
    Generate BERT sentence embeddings for a list of question strings.

    Returns:
        np.ndarray of shape (N, 384) — one 384-dim vector per question.

    Steps:
      1. Tokenise each question (handled internally by sentence-transformers)
      2. Pass through BERT encoder layers
      3. Mean-pool the token embeddings to get a single sentence vector
      4. L2-normalise the vector (for efficient cosine similarity via dot product)
    """
    model = get_model()
    
    if not questions:
        return np.array([])

    log.info(f"Generating embeddings for {len(questions)} questions")
    
    # batch_size=32 is efficient for CPU; sentence-transformers handles batching
    embeddings = model.encode(
        questions,
        batch_size=32,
        show_progress_bar=False,
        normalize_embeddings=True,   # L2-normalize → cosine sim = dot product
        convert_to_numpy=True,
    )

    log.info(f"Embeddings shape: {embeddings.shape}")
    return embeddings  # (N, 384)


def compute_similarity_matrix(embeddings: np.ndarray) -> np.ndarray:
    """
    Compute an N×N pairwise cosine similarity matrix.

    Since embeddings are L2-normalised, cosine similarity equals dot product.
    Using sklearn for numerical stability and clarity.

    Returns:
        np.ndarray of shape (N, N), values in [-1, 1] but practically [0, 1]
        for these sentence embeddings (they are all positive).
    """
    if embeddings.size == 0:
        return np.array([[]])

    sim_matrix = cosine_similarity(embeddings)
    return sim_matrix  # (N, N)


def find_similar_pairs(
    sim_matrix: np.ndarray,
    threshold: float = 0.80,
) -> List[tuple]:
    """
    Return all (i, j) index pairs where similarity >= threshold and i < j.

    Args:
        sim_matrix: (N, N) cosine similarity matrix
        threshold:  minimum similarity to consider two questions "similar"

    Returns:
        List of (i, j, score) tuples, sorted by score descending.
    """
    n = sim_matrix.shape[0]
    pairs = []
    for i in range(n):
        for j in range(i + 1, n):
            score = float(sim_matrix[i, j])
            if score >= threshold:
                pairs.append((i, j, score))

    pairs.sort(key=lambda x: x[2], reverse=True)
    log.info(
        f"Found {len(pairs)} similar pairs above threshold {threshold}"
    )
    return pairs
