"""
Clustering Service — groups semantically similar questions together
using a Union-Find (Disjoint Set Union) data structure.

Why Union-Find?
  - O(α(N)) per operation (near-constant)
  - Transitively groups questions: if A≈B and B≈C, then A,B,C are in one group
  - Simple, fast, and deterministic
"""
import logging
from typing import List, Tuple

log = logging.getLogger(__name__)


class UnionFind:
    """
    Disjoint Set Union with path compression and union by rank.
    Each element starts in its own set.
    """

    def __init__(self, n: int):
        self.parent = list(range(n))
        self.rank = [0] * n

    def find(self, x: int) -> int:
        """Return the root/representative of x's set (with path compression)."""
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    def union(self, x: int, y: int) -> None:
        """Merge the sets containing x and y."""
        rx, ry = self.find(x), self.find(y)
        if rx == ry:
            return
        # Union by rank — attach smaller tree under larger tree root
        if self.rank[rx] < self.rank[ry]:
            rx, ry = ry, rx
        self.parent[ry] = rx
        if self.rank[rx] == self.rank[ry]:
            self.rank[rx] += 1

    def get_groups(self) -> dict:
        """Return {root_index: [member_indices]} mapping."""
        groups: dict[int, list] = {}
        for i in range(len(self.parent)):
            root = self.find(i)
            groups.setdefault(root, []).append(i)
        return groups


def cluster_questions(
    similar_pairs: List[Tuple[int, int, float]],
    n_questions: int,
) -> List[List[int]]:
    """
    Group questions by transitive similarity using Union-Find.

    Args:
        similar_pairs: List of (i, j, score) from bert_service.find_similar_pairs
        n_questions:   Total number of questions

    Returns:
        List of groups, where each group is a list of question indices.
        Sorted by group size (largest first).

    Example:
        similar_pairs = [(0,1,0.92), (1,2,0.85), (3,4,0.88)]
        → groups = [[0,1,2], [3,4], [5], [6], ...]
    """
    uf = UnionFind(n_questions)

    for i, j, _score in similar_pairs:
        uf.union(i, j)

    groups_dict = uf.get_groups()
    # Convert to sorted list-of-lists, largest group first
    groups = sorted(groups_dict.values(), key=len, reverse=True)

    log.info(
        f"Clustered {n_questions} questions into {len(groups)} groups "
        f"(largest group size: {len(groups[0]) if groups else 0})"
    )
    return groups
