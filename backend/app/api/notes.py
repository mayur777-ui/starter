from fastapi import APIRouter, HTTPException

from ..db import notes
from ..schemas.notes import Note, SavedNote
from ..services.ai import summarize

router = APIRouter(prefix="/notes", tags=["Notes"])


@router.get("", response_model=list[SavedNote])
def recent():
    return notes.recent()


@router.post("", status_code=201, response_model=SavedNote)
def create(note: Note):
    preview = summarize(note.text) if note.ai else note.text[:320]
    return notes.save(note.title, preview, "AI summary" if note.ai else "Excerpt")


@router.delete("/{note_id}")
def remove(note_id: int):
    if not notes.delete(note_id):
        raise HTTPException(404, "Note no longer exists.")
    return {"deleted": note_id}
