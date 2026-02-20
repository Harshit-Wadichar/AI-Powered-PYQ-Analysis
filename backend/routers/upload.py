"""
Upload Router — POST /api/upload
Accepts multiple PDF files, runs OCR, extracts questions, returns results.
"""
import logging
from pathlib import Path
from typing import List

from fastapi import APIRouter, File, UploadFile, HTTPException

from services.ocr_service import extract_text_from_pdf
from services.question_extractor import extract_questions
from utils.pdf_utils import save_uploaded_file, cleanup_file

router = APIRouter(prefix="/api", tags=["Upload"])
log = logging.getLogger(__name__)


@router.post("/upload")
async def upload_papers(files: List[UploadFile] = File(...)):
    """
    Upload one or more PDF question papers.

    - Saves each file temporarily
    - Extracts text (pdfplumber → Tesseract fallback)
    - Parses individual questions via regex
    - Returns per-file extraction results

    Request:  multipart/form-data  (field name: 'files')
    Response: List of { filename, total_pages, questions: [str], raw_text }
    """
    if not files:
        raise HTTPException(status_code=400, detail="No files uploaded")

    allowed_types = {"application/pdf", "application/x-pdf"}
    results = []

    for upload in files:
        # Validate MIME type
        if upload.content_type not in allowed_types and not (
            upload.filename or ""
        ).lower().endswith(".pdf"):
            raise HTTPException(
                status_code=415,
                detail=f"File '{upload.filename}' is not a PDF",
            )

        # Read file bytes
        content = await upload.read()
        if len(content) == 0:
            raise HTTPException(
                status_code=400,
                detail=f"File '{upload.filename}' is empty",
            )

        saved_path: Path | None = None
        try:
            # Save to temp directory
            saved_path = save_uploaded_file(content, upload.filename or "paper.pdf")

            # OCR / text extraction
            extraction = extract_text_from_pdf(saved_path)
            raw_text = extraction["full_text"]
            total_pages = extraction["total_pages"]

            # Question parsing
            questions = extract_questions(raw_text)

            results.append({
                "filename": upload.filename,
                "total_pages": total_pages,
                "ocr_used": extraction["ocr_used"],
                "questions": questions,
                "raw_text": raw_text[:500] + "..." if len(raw_text) > 500 else raw_text,
            })

            log.info(
                f"Processed '{upload.filename}': "
                f"{total_pages} pages, {len(questions)} questions"
            )

        except RuntimeError as e:
            raise HTTPException(status_code=422, detail=str(e)) from e
        finally:
            if saved_path:
                cleanup_file(saved_path)

    return {
        "status": "success",
        "papers_processed": len(results),
        "results": results,
    }
