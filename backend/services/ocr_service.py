"""
OCR Service — extracts text from PDF files.

Strategy:
  1. Try pdfplumber (fast, works on digital PDFs with text layer)
  2. If a page has no selectable text (scanned), fall back to:
     pdf2image → PIL Image → pytesseract OCR
"""
import os
import logging
from pathlib import Path
from typing import List

from dotenv import load_dotenv
load_dotenv()

import pdfplumber
import pytesseract
from PIL import Image

log = logging.getLogger(__name__)

# ── Tesseract binary path (Windows default; change if needed) ──────────────
TESSERACT_CMD = os.getenv(
    "TESSERACT_CMD",
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)
if os.path.exists(TESSERACT_CMD):
    pytesseract.pytesseract.tesseract_cmd = TESSERACT_CMD

# ── Poppler bin path (Windows; required by pdf2image) ─────────────────────
POPPLER_PATH = os.getenv("POPPLER_PATH", None)


def _ocr_image(image: Image.Image) -> str:
    """Run Tesseract OCR on a PIL Image and return extracted text."""
    try:
        config = r"--oem 3 --psm 6"  # LSTM engine, assume uniform block of text
        text = pytesseract.image_to_string(image, config=config)
        return text.strip()
    except Exception as e:
        log.warning(f"Tesseract OCR failed on image: {e}")
        return ""


def _pdf_page_to_image(pdf_path: Path, page_number: int) -> Image.Image | None:
    """Convert a single PDF page to a PIL Image using pdf2image."""
    try:
        from pdf2image import convert_from_path
        kwargs = dict(
            dpi=300,
            first_page=page_number + 1,
            last_page=page_number + 1,
        )
        if POPPLER_PATH:
            kwargs["poppler_path"] = POPPLER_PATH
        images = convert_from_path(str(pdf_path), **kwargs)
        return images[0] if images else None
    except Exception as e:
        log.warning(f"pdf2image failed on page {page_number}: {e}")
        return None


def extract_text_from_pdf(pdf_path: Path) -> dict:
    """
    Extract text from all pages of a PDF.

    Returns:
        {
            "pages": [{"page": 1, "text": "..."}, ...],
            "full_text": "complete concatenated text",
            "total_pages": N,
            "ocr_used": bool  # True if any page needed Tesseract
        }
    """
    pages_result = []
    ocr_used = False

    try:
        with pdfplumber.open(str(pdf_path)) as pdf:
            total_pages = len(pdf.pages)

            for page_num, page in enumerate(pdf.pages):
                text = page.extract_text()

                # Fallback to OCR if no text layer found
                if not text or len(text.strip()) < 20:
                    log.info(
                        f"Page {page_num + 1}: no text layer, using OCR fallback"
                    )
                    img = _pdf_page_to_image(pdf_path, page_num)
                    if img:
                        text = _ocr_image(img)
                        ocr_used = True
                    else:
                        text = ""

                pages_result.append({
                    "page": page_num + 1,
                    "text": text or "",
                })

    except Exception as e:
        log.error(f"Failed to open PDF {pdf_path}: {e}")
        raise RuntimeError(f"Could not process PDF: {e}") from e

    full_text = "\n".join(p["text"] for p in pages_result)

    return {
        "pages": pages_result,
        "full_text": full_text,
        "total_pages": total_pages,
        "ocr_used": ocr_used,
    }
