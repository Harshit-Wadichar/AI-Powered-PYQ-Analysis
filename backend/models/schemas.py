from pydantic import BaseModel
from typing import List, Optional


class UploadResponse(BaseModel):
    """Response after uploading and extracting text from PDFs."""
    filename: str
    total_pages: int
    questions: List[str]
    raw_text: str


class AnalyzeRequest(BaseModel):
    """Request body for the analyze endpoint."""
    # List of (source_filename, question_text) pairs
    questions: List[dict]  # [{"source": "paper1.pdf", "text": "What is ..."}]
    similarity_threshold: Optional[float] = None  # override env default


class QuestionVariant(BaseModel):
    """A single variant of a question from a specific source."""
    source: str
    text: str


class QuestionGroup(BaseModel):
    """A group of semantically similar questions."""
    group_id: int
    representative_question: str
    frequency: int
    priority: str  # "High", "Medium", "Low"
    sources: List[str]  # list of paper filenames
    variants: List[QuestionVariant]
    similarity_score: Optional[float] = None  # avg pairwise similarity


class RankedResult(BaseModel):
    """Final ranked output from the analyze endpoint."""
    total_questions_input: int
    total_unique_groups: int
    high_priority_count: int
    medium_priority_count: int
    low_priority_count: int
    ranked_groups: List[QuestionGroup]
