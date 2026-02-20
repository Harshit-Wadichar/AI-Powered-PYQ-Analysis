"""
Question Extractor Service — parses raw OCR/PDF text into individual questions.

Approach:
  1. Clean and normalize the text (remove headers, footers, noise)
  2. Split on common question numbering patterns
  3. Filter out noise (very short fragments, instructions, etc.)
  4. Return a deduplicated list of clean question strings
"""
import re
import logging
from typing import List

log = logging.getLogger(__name__)

# ── Regex patterns for common question numbering formats ───────────────────
# Matches: "Q1.", "Q.1", "1.", "1)", "(1)", "i.", "i)", "(i)", "a.", "a)"
QUESTION_SPLIT_PATTERN = re.compile(
    r"""
    (?:^|\n)                     # Start of line
    \s*                          # Optional whitespace
    (?:
        [Qq]\.?\s*\d+[\.\)]      # Q1. Q1) Q.1.
      | \d{1,2}[\.\)]            # 1. 1) 2. 2)
      | \(\s*\d{1,2}\s*\)        # (1) (2)
      | [ivxlcdmIVXLCDM]{1,5}[\.\)] # Roman numerals i. iv) etc.
      | [a-hA-H][\.\)]           # a. b) c. 
    )
    \s+                          # At least one space after the marker
    """,
    re.VERBOSE | re.MULTILINE,
)

# Noise patterns to remove before splitting
NOISE_PATTERNS = [
    re.compile(r"page\s+\d+\s+of\s+\d+", re.IGNORECASE),
    re.compile(r"^\s*(roll\s+no|student\s+name|date|subject|max\s+marks?|time\s+allowed|exam\s+name)[:\s].*$", re.IGNORECASE | re.MULTILINE),
    re.compile(r"^\s*[-=_*]{3,}\s*$", re.MULTILINE),  # standalone dividers
    re.compile(r"\x0c"),     # form feed characters
    re.compile(r"\u2022|\u2023|\u25e6|\u2043"),  # bullet chars
]

# Patterns that indicate a line is an instruction, not a question
INSTRUCTION_KEYWORDS = [
    "attempt any", "all questions are compulsory", "answer all",
    "section", "part", "note:", "instructions:", "time:", "marks:",
    "maximum marks", "total marks", "this paper consists",
]

MIN_QUESTION_LENGTH = 15   # characters
MAX_QUESTION_LENGTH = 1500  # guard against merging whole sections


def _clean_text(text: str) -> str:
    """Remove known noise patterns from raw text."""
    for pattern in NOISE_PATTERNS:
        text = pattern.sub(" ", text)
    # Collapse 3+ newlines into 2
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def _is_valid_question(text: str) -> bool:
    """Return True if the text looks like a real question."""
    text_lower = text.lower().strip()
    if len(text_lower) < MIN_QUESTION_LENGTH:
        return False
    if len(text_lower) > MAX_QUESTION_LENGTH:
        return False
    # Reject if it's just an instruction line
    for kw in INSTRUCTION_KEYWORDS:
        if text_lower.startswith(kw):
            return False
    return True


def _normalize_question(text: str) -> str:
    """Normalize whitespace and punctuation in a question string."""
    # Collapse internal whitespace
    text = re.sub(r"\s+", " ", text)
    # Remove leading numbering if it leaked into the question text
    text = re.sub(r"^[\d]+[.)]\s*", "", text.strip())
    return text.strip()


def extract_questions(raw_text: str) -> List[str]:
    """
    Given raw text from a PDF page (or full document), extract and return
    a list of individual question strings.

    Algorithm:
      1. Clean noise
      2. Split on numbered question markers
      3. Validate and normalize each candidate fragment
      4. Deduplicate exact matches (case-insensitive)
    """
    cleaned = _clean_text(raw_text)

    # Find all split positions
    splits = list(QUESTION_SPLIT_PATTERN.finditer(cleaned))

    if not splits:
        # Fallback: split on double newlines and treat each paragraph as a candidate
        log.debug("No numbered patterns found; falling back to paragraph splitting")
        candidates = re.split(r"\n{2,}", cleaned)
    else:
        # Extract text between consecutive markers
        candidates = []
        for i, match in enumerate(splits):
            start = match.end()
            end = splits[i + 1].start() if i + 1 < len(splits) else len(cleaned)
            candidates.append(cleaned[start:end])

    # Validate, normalize, deduplicate
    seen = set()
    questions = []
    for raw_q in candidates:
        q = _normalize_question(raw_q)
        if _is_valid_question(q):
            key = q.lower()
            if key not in seen:
                seen.add(key)
                questions.append(q)

    log.info(f"Extracted {len(questions)} questions from text of length {len(raw_text)}")
    return questions
