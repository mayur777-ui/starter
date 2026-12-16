from .session import connection


def initialize():
    with connection() as db:
        db.execute("""CREATE TABLE IF NOT EXISTS notes (
            id INTEGER PRIMARY KEY, title TEXT, summary TEXT, mode TEXT,
            created TEXT DEFAULT CURRENT_TIMESTAMP)""")


def recent():
    with connection() as db:
        return [dict(row) for row in db.execute("SELECT * FROM notes ORDER BY id DESC LIMIT 100")]


def save(title: str, preview: str, mode: str):
    with connection() as db:
        row = db.execute(
            "INSERT INTO notes(title,summary,mode) VALUES(?,?,?) RETURNING *",
            (title, preview, mode),
        ).fetchone()
        return dict(row)


def delete(note_id: int) -> bool:
    with connection() as db:
        return db.execute("DELETE FROM notes WHERE id=?", (note_id,)).rowcount == 1
