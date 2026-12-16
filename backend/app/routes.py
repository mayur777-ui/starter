from fastapi import APIRouter, HTTPException, UploadFile

from . import database
from .ai import configured, summarize
from .documents import extract
from .schemas import Note, SavedNote

router = APIRouter(prefix="/api")


@router.get("/status", tags=["Documents"])
def status():
    return {"ai": configured()}


@router.post("/extract", tags=["Documents"])
def parse(file: UploadFile):
    return {"text": extract(file.filename or "", file.file.read(5_000_001))}


@router.get("/notes", tags=["Notes"], response_model=list[SavedNote])
def recent():
    return database.recent()


@router.post("/notes", tags=["Notes"], status_code=201, response_model=SavedNote)
def create(note: Note):
    preview = summarize(note.text) if note.ai else note.text[:320]
    return database.save(note.title, preview, "AI summary" if note.ai else "Excerpt")


@router.delete("/notes/{note_id}", tags=["Notes"])
def remove(note_id: int):
    if not database.delete(note_id):
        raise HTTPException(404, "Note no longer exists.")
    return {"deleted": note_id}
