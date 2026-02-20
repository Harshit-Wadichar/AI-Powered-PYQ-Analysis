"""
PDF utility helpers — save uploaded files, clean up temp dirs.
"""
import os
import shutil
import uuid
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", "temp_uploads"))


def get_upload_dir() -> Path:
    """Ensure the upload directory exists and return its path."""
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    return UPLOAD_DIR


def save_uploaded_file(file_content: bytes, original_filename: str) -> Path:
    """
    Save raw bytes as a PDF in the upload directory.
    Returns the full path to the saved file.
    """
    upload_dir = get_upload_dir()
    # Use a UUID prefix to avoid filename collisions
    safe_name = f"{uuid.uuid4().hex}_{original_filename}"
    dest = upload_dir / safe_name
    dest.write_bytes(file_content)
    return dest


def cleanup_file(path: Path) -> None:
    """Remove a single temp file if it exists."""
    try:
        if path.exists():
            path.unlink()
    except Exception:
        pass


def cleanup_upload_dir() -> None:
    """Remove and recreate the entire upload directory."""
    try:
        if UPLOAD_DIR.exists():
            shutil.rmtree(UPLOAD_DIR)
        UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    except Exception:
        pass
