import csv
import io
from pathlib import Path

import pymupdf
from fastapi import HTTPException


def extract(name: str, data: bytes) -> str:
    if len(data) > 5_000_000:
        raise HTTPException(413, "Choose a file under 5 MB.")
    ext = Path(name).suffix.lower()
    if ext not in {".pdf", ".txt", ".csv"}:
        raise HTTPException(415, "Choose PDF, TXT or CSV.")
    try:
        if ext == ".pdf":
            with pymupdf.open(stream=data, filetype="pdf") as doc:
                if doc.needs_pass or len(doc) > 30:
                    raise HTTPException(422, "Use an unlocked PDF with up to 30 pages.")
                text = "\n".join(page.get_text() for page in doc)
        else:
            text = data.decode("utf-8-sig")
            if ext == ".csv":
                rows = csv.reader(io.StringIO(text), strict=True)
                text = "\n".join(" | ".join(row) for row in rows)
    except (ValueError, RuntimeError, csv.Error, pymupdf.FileDataError, pymupdf.EmptyFileError) as exc:
        raise HTTPException(422, "Cannot read this file. Check the format.") from exc
    if not text.strip() or len(text) > 50000:
        raise HTTPException(422, "Provide 1–50,000 readable characters. Scans require OCR.")
    return text.strip()
