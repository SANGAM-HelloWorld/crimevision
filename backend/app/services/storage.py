import hashlib
from pathlib import Path

from app.core.config import get_settings

CHUNK_SIZE = 1024 * 1024  # 1 MiB

ALLOWED_MIME_PREFIXES = {
    "image/": "image",
    "video/": "video",
    "audio/": "audio",
    "application/pdf": "document",
    "application/vnd.openxmlformats-officedocument": "document",
    "application/vnd.ms-excel": "document",
    "application/msword": "document",
    "text/": "document",
}

ALLOWED_EXTENSIONS = {
    ".jpg", ".jpeg", ".png", ".tif", ".tiff", ".webp",
    ".mp4", ".mov", ".avi", ".mkv",
    ".wav", ".mp3", ".m4a", ".flac",
    ".pdf", ".docx", ".doc", ".txt", ".csv", ".xlsx", ".xls",
}


def sanitize_filename(name: str) -> str:
    base = Path(name).name
    if not base or base in {".", ".."}:
        raise ValueError("Invalid filename")
    return base


def ensure_storage_dirs() -> None:
    s = get_settings()
    for d in (s.storage_originals, s.storage_working, s.storage_derived, s.storage_reports):
        Path(d).mkdir(parents=True, exist_ok=True)


def classify_mime(mime: str) -> str:
    for prefix, modality in ALLOWED_MIME_PREFIXES.items():
        if mime.startswith(prefix):
            return modality
    raise ValueError(f"Unsupported MIME type: {mime}")


def validate_extension(filename: str) -> None:
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError(f"Unsupported file extension: {ext or '(none)'}")


def sha256_and_copy(src_fileobj, dst_path: Path, max_bytes: int | None = None) -> tuple[str, int]:
    """Stream src into dst_path while computing SHA-256. Returns (hex_digest, size)."""
    h = hashlib.sha256()
    size = 0
    dst_path.parent.mkdir(parents=True, exist_ok=True)
    with open(dst_path, "wb") as out:
        while True:
            chunk = src_fileobj.read(CHUNK_SIZE)
            if not chunk:
                break
            size += len(chunk)
            if max_bytes is not None and size > max_bytes:
                raise ValueError(f"File exceeds maximum allowed size of {max_bytes} bytes")
            h.update(chunk)
            out.write(chunk)
    return h.hexdigest(), size