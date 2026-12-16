import os
from pathlib import Path

from dotenv import load_dotenv

BACKEND = Path(__file__).resolve().parents[1]
load_dotenv(BACKEND.parent / ".env")
DB = BACKEND / "workspace.db"


def ai_configured() -> bool:
    return all(os.getenv(key, "").strip() for key in ("AI_KEY", "AI_URL", "AI_MODEL"))
