"""Replaceable notes demo. The router owns its schema and table lifecycle."""

from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from .ai import generate_structured
from .database import connection


class Note(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    title: str = Field(min_length=1, max_length=160)
    text: str = Field(min_length=1, max_length=50000)
    ai: bool = False


class SavedNote(BaseModel):
    id: int
    title: str
    summary: str
    mode: str
    created: str


class Summary(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    summary: str = Field(min_length=1, max_length=2000)


LEGACY_TABLE = """CREATE TABLE notes (
    id INTEGER PRIMARY KEY, title TEXT, summary TEXT, mode TEXT,
    created TEXT DEFAULT CURRENT_TIMESTAMP)"""
TABLE = LEGACY_TABLE.replace("PRIMARY KEY", "PRIMARY KEY AUTOINCREMENT")


def normalized(sql: str) -> str:
    return "".join(sql.lower().split())


@asynccontextmanager
async def lifespan(app: FastAPI):
    with connection() as db:
        # SQLite needs a table rebuild to stop reusing deleted IDs in older Folio databases.
        db.execute("BEGIN IMMEDIATE")
        old = db.execute("SELECT sql FROM sqlite_master WHERE type='table' AND name='notes'").fetchone()
        if not old:
            db.execute(TABLE)
        elif "AUTOINCREMENT" not in old["sql"].upper():
            extras = db.execute(
                "SELECT 1 FROM sqlite_master WHERE type IN ('trigger','index') AND tbl_name='notes'"
            ).fetchone()
            if extras or normalized(old["sql"]) != normalized(LEGACY_TABLE):
                raise RuntimeError("Custom notes schema detected. Use a separate Folio database.")
            db.execute(TABLE.replace("TABLE notes", "TABLE folio_upgraded"))
            db.execute("INSERT INTO folio_upgraded SELECT * FROM notes")
            db.execute("DROP TABLE notes")
            db.execute("ALTER TABLE folio_upgraded RENAME TO notes")
    yield


router = APIRouter(prefix="/api/notes", tags=["Notes"], lifespan=lifespan)


@router.get("", response_model=list[SavedNote])
def recent():
    with connection() as db:
        return [dict(row) for row in db.execute("SELECT * FROM notes ORDER BY id DESC LIMIT 100")]


@router.post("", status_code=201, response_model=SavedNote)
def create(note: Note):
    preview = note.text[:320]
    if note.ai:
        preview = generate_structured(
            "Summarize only supported facts in two sentences.", note.text, Summary
        ).summary
    with connection() as db:
        row = db.execute(
            "INSERT INTO notes(title,summary,mode) VALUES(?,?,?) RETURNING *",
            (note.title, preview, "AI summary" if note.ai else "Excerpt"),
        ).fetchone()
        return dict(row)


@router.delete("/{note_id}")
def remove(note_id: int):
    with connection() as db:
        if not db.execute("DELETE FROM notes WHERE id=?", (note_id,)).rowcount:
            raise HTTPException(404, "This note was already removed.")
    return {"deleted": note_id}
