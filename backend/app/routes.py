from fastapi import APIRouter, UploadFile

from .config import ai_configured
from .documents import extract

router = APIRouter(prefix="/api")


@router.get("/status", tags=["Documents"])
def status():
    return {"ai": ai_configured()}


@router.post("/extract", tags=["Documents"])
def parse(file: UploadFile):
    return {"text": extract(file.filename or "", file.file.read(5_000_001))}
