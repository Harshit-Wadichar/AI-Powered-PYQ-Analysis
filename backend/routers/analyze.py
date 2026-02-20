"""
Analyze Router — POST /api/analyze
Accepts extracted questions from all papers, runs BERT similarity pipeline,
clusters, ranks, and returns priority-ordered results.
"""
import os
import logging
from typing import List, Dict

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from dotenv import load_dotenv

from services.bert_service import generate_embeddings, compute_similarity_matrix, find_similar_pairs
from services.clustering_service import cluster_questions
from services.ranking_service import rank_question_groups

load_dotenv()

router = APIRouter(prefix="/api", tags=["Analyze"])
log = logging.getLogger(__name__)

DEFAULT_THRESHOLD = float(os.getenv("SIMILARITY_THRESHOLD", "0.80"))


class QuestionInput(BaseModel):
    source: str = Field(..., description="Filename of the source paper")
    text: str = Field(..., description="The question text")


class AnalyzeRequest(BaseModel):
    questions: List[QuestionInput]
    similarity_threshold: float = Field(
        default=DEFAULT_THRESHOLD,
        ge=0.0,
        le=1.0,
        description="Cosine similarity threshold (0–1). Questions above this are grouped together.",
    )


@router.post("/analyze")
async def analyze_questions(request: AnalyzeRequest):
    """
    Analyze a flat list of questions from multiple papers.

    Pipeline:
      1. Generate BERT embeddings for all questions
      2. Compute N×N cosine similarity matrix
      3. Find pairs above threshold
      4. Cluster with Union-Find (transitive grouping)
      5. Rank groups by frequency and assign priority
      6. Return sorted results

    Request body:
      {
        "questions": [{"source": "paper1.pdf", "text": "What is..."}, ...],
        "similarity_threshold": 0.80
      }

    Response:
      {
        "total_questions_input": N,
        "total_unique_groups": G,
        "high_priority_count": H,
        "medium_priority_count": M,
        "low_priority_count": L,
        "ranked_groups": [...]
      }
    """
    questions_data = [q.dict() for q in request.questions]

    if not questions_data:
        raise HTTPException(status_code=400, detail="No questions provided")

    if len(questions_data) > 2000:
        raise HTTPException(
            status_code=400,
            detail="Too many questions (max 2000). Consider pre-filtering.",
        )

    question_texts = [q["text"] for q in questions_data]

    try:
        # ── Step 1: Generate BERT embeddings ──────────────────────────────
        embeddings = generate_embeddings(question_texts)

        # ── Step 2: Similarity matrix ─────────────────────────────────────
        sim_matrix = compute_similarity_matrix(embeddings)

        # ── Step 3: Find similar pairs ────────────────────────────────────
        similar_pairs = find_similar_pairs(sim_matrix, threshold=request.similarity_threshold)

        # ── Step 4: Cluster ───────────────────────────────────────────────
        groups = cluster_questions(similar_pairs, n_questions=len(questions_data))

        # ── Step 5: Rank ──────────────────────────────────────────────────
        ranked_groups, priority_counts = rank_question_groups(
            groups, questions_data, embeddings
        )

    except Exception as e:
        log.exception("Analysis pipeline failed")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}") from e

    return {
        "status": "success",
        "total_questions_input": len(questions_data),
        "total_unique_groups": len(ranked_groups),
        "high_priority_count": priority_counts["High"],
        "medium_priority_count": priority_counts["Medium"],
        "low_priority_count": priority_counts["Low"],
        "similarity_threshold_used": request.similarity_threshold,
        "ranked_groups": ranked_groups,
    }
