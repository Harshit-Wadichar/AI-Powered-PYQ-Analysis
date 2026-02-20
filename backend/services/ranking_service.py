"""
Ranking Service — assigns frequency counts and priority labels to question groups,
then sorts them from most important to least important.

Priority Rules (configurable via .env):
  HIGH   : appeared in >= HIGH_PRIORITY_MIN papers  (default: 3)
  MEDIUM : appeared in >= MEDIUM_PRIORITY_MIN papers (default: 2)
  LOW    : appeared in only 1 paper
"""
import os
import logging
import numpy as np
from typing import List, Dict, Any

from dotenv import load_dotenv
from sklearn.metrics.pairwise import cosine_similarity as sk_cosine

load_dotenv()

HIGH_MIN = int(os.getenv("HIGH_PRIORITY_MIN", "3"))
MED_MIN = int(os.getenv("MEDIUM_PRIORITY_MIN", "2"))

log = logging.getLogger(__name__)


def _choose_representative(
    group_indices: List[int],
    questions: List[Dict[str, str]],
    embeddings: np.ndarray,
) -> str:
    """
    Pick the 'most central' question in a group as the representative.

    Strategy: choose the question whose embedding has the highest average
    similarity to all other questions in the group (centroid-nearest member).
    """
    if len(group_indices) == 1:
        return questions[group_indices[0]]["text"]

    group_embeddings = embeddings[group_indices]  # (G, 384)
    sim_matrix = sk_cosine(group_embeddings)      # (G, G)

    # Sum of similarities for each member (excluding self-similarity on diagonal)
    np.fill_diagonal(sim_matrix, 0)
    avg_sims = sim_matrix.sum(axis=1)

    best_local_idx = int(np.argmax(avg_sims))
    best_global_idx = group_indices[best_local_idx]
    return questions[best_global_idx]["text"]


def _assign_priority(source_count: int) -> str:
    """Return priority label based on how many papers the question appeared in."""
    if source_count >= HIGH_MIN:
        return "High"
    elif source_count >= MED_MIN:
        return "Medium"
    else:
        return "Low"


def rank_question_groups(
    groups: List[List[int]],
    questions: List[Dict[str, str]],
    embeddings: np.ndarray,
) -> List[Dict[str, Any]]:
    """
    Build ranked question group objects.

    Args:
        groups:     List of question-index groups from clustering_service
        questions:  List of {"source": filename, "text": question_string}
        embeddings: (N, 384) numpy array of BERT embeddings

    Returns:
        List of QuestionGroup dicts sorted by (source_count DESC, group_size DESC).

    Data flow:
        groups → for each group:
          1. Collect sources (unique filenames)
          2. Count unique sources = frequency
          3. Assign priority
          4. Pick representative question (centroid-nearest)
          5. Build variants list
        → Sort descending by source_count, then group_size
    """
    ranked = []

    for group_id, group_indices in enumerate(groups):
        variants = [
            {"source": questions[i]["source"], "text": questions[i]["text"]}
            for i in group_indices
        ]

        unique_sources = list({q["source"] for q in variants})
        frequency = len(unique_sources)
        priority = _assign_priority(frequency)

        representative = _choose_representative(group_indices, questions, embeddings)

        ranked.append({
            "group_id": group_id,
            "representative_question": representative,
            "frequency": frequency,
            "priority": priority,
            "sources": unique_sources,
            "variants": variants,
        })

    # Primary sort: frequency (desc), secondary: group size (desc)
    ranked.sort(key=lambda g: (g["frequency"], len(g["variants"])), reverse=True)

    # Re-assign sequential group_ids after sorting
    for idx, group in enumerate(ranked):
        group["group_id"] = idx + 1

    counts = {"High": 0, "Medium": 0, "Low": 0}
    for g in ranked:
        counts[g["priority"]] += 1

    log.info(
        f"Ranked {len(ranked)} groups: "
        f"High={counts['High']}, Medium={counts['Medium']}, Low={counts['Low']}"
    )
    return ranked, counts
