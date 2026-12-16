import sqlite3
from contextlib import closing
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, UploadFile
from pydantic import BaseModel, ConfigDict, Field

from .services import configured, extract, summarize

load_dotenv()
DB = Path(__file__).with_name("workspace.db")
app = FastAPI(title="Folio")


def query(sql, args=()):
    with closing(sqlite3.connect(DB)) as db, db:
        db.row_factory = sqlite3.Row
        db.execute("""CREATE TABLE IF NOT EXISTS notes (
            id INTEGER PRIMARY KEY, title TEXT, summary TEXT, mode TEXT,
            created TEXT DEFAULT CURRENT_TIMESTAMP)""")
        return [dict(row) for row in db.execute(sql, args)]


class Note(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    title: str = Field(min_length=1, max_length=160)
    text: str = Field(min_length=1, max_length=50000)
    ai: bool = False


@app.get("/api/status")
def status():
    return {"ai": configured()}


@app.post("/api/extract")
def parse(file: UploadFile):
    return {"text": extract(file.filename or "", file.file.read(5_000_001))}


@app.get("/api/notes")
def notes():
    return query("SELECT * FROM notes ORDER BY id DESC LIMIT 100")


@app.post("/api/notes", status_code=201)
def create(note: Note):
    preview = summarize(note.text) if note.ai else note.text[:320]
    return query("INSERT INTO notes(title,summary,mode) VALUES(?,?,?) RETURNING *",
                 (note.title, preview, "AI summary" if note.ai else "Excerpt"))[0]


@app.delete("/api/notes/{note_id}")
def remove(note_id: int):
    if not query("DELETE FROM notes WHERE id=? RETURNING id", (note_id,)):
        raise HTTPException(404, "Note no longer exists.")
    return {"deleted": note_id}
