from contextlib import asynccontextmanager

from fastapi import FastAPI

from .api import documents, notes
from .db.notes import initialize


@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize()
    yield


def create_app() -> FastAPI:
    app = FastAPI(title="Folio", lifespan=lifespan)
    app.include_router(documents.router, prefix="/api")
    app.include_router(notes.router, prefix="/api")
    return app


app = create_app()
