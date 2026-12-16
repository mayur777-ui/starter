import sqlite3
from contextlib import closing, contextmanager

from ..core import config


@contextmanager
def connection():
    """Commit on success, roll back on error and always close the connection."""
    with closing(sqlite3.connect(config.DB)) as db, db:
        db.row_factory = sqlite3.Row
        yield db
