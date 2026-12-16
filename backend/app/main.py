from fastapi import FastAPI

from .folio import router as folio_router
from .routes import router

app = FastAPI(title="Prototype API")
app.include_router(router)
app.include_router(folio_router)
