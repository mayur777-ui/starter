from pathlib import Path

from dotenv import load_dotenv

BACKEND = Path(__file__).resolve().parents[2]
load_dotenv(BACKEND.parent / ".env")
DB = BACKEND / "workspace.db"
