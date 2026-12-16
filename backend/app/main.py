from contextlib import asynccontextmanager

from fastapi import FastAPI

from .database import initialize
from .routes import router


@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize()
    yield


def create_app() -> FastAPI:
    app = FastAPI(title="Folio", lifespan=lifespan)
    app.include_router(router)
    return app


app = create_app()
