from fastapi import APIRouter, UploadFile

from ..services.ai import configured
from ..services.documents import extract

router = APIRouter(tags=["Documents"])


@router.get("/status")
def status():
    return {"ai": configured()}


@router.post("/extract")
def parse(file: UploadFile):
    return {"text": extract(file.filename or "", file.file.read(5_000_001))}
