import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path

import httpx
import pymupdf
from fastapi.testclient import TestClient

from backend.app.core import config
from backend.app.main import create_app
note = {"title": "Brief", "text": "a" * 401}


class Tests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.enterContext(patch.object(config, "DB", Path(tmp.name) / "test.db"))
        self.client = self.enterContext(TestClient(create_app()))

    def test_local(self):
        with patch("backend.app.services.ai.httpx.post") as outbound:
            saved = self.client.post("/api/notes", json=note).json()
            outbound.assert_not_called()
        self.assertEqual(saved["summary"], "a" * 320)
        self.assertEqual(self.client.get("/api/notes").json(), [saved])
        self.assertEqual(self.client.delete("/api/notes/1").status_code, 200)
        self.assertEqual(self.client.delete("/api/notes/1").status_code, 404)

    def test_validation(self):
        self.assertEqual(self.client.post("/api/notes", json=dict(note, text=" ")).status_code, 422)

    def upload(self, name, data):
        return self.client.post("/api/extract", files={"file": (name, data)})

    def test_uploads(self):
        self.assertEqual(self.upload("a.csv", b'x,"a,b"').json()["text"], "x | a,b")
        self.assertEqual(self.upload("a.txt", b"hello").json()["text"], "hello")
        with pymupdf.open() as doc:
            doc.new_page().insert_text((50, 50), "Hello")
            self.assertEqual(self.upload("a.pdf", doc.tobytes()).json()["text"], "Hello")

    def test_invalid_files(self):
        self.assertEqual(self.upload("a.pdf", b"broken").status_code, 422)
        self.assertEqual(self.upload("a.exe", b"bad").status_code, 415)
        self.assertEqual(self.upload("a.txt", b"x" * 5000001).status_code, 413)

    @patch.dict("os.environ", {"AI_KEY": ""})
    def test_unconfigured(self):
        self.assertEqual(self.client.post("/api/notes", json=dict(note, ai=True)).status_code, 503)

    @patch.dict("os.environ", {"AI_KEY":"test", "AI_URL":"https://example.invalid", "AI_MODEL":"test"})
    @patch("backend.app.services.ai.httpx.post")
    def test_provider(self, post):
        post.return_value.json.return_value = {"choices":[{"message":{"content":'{"summary":"ok"}'}}]}
        self.assertEqual(self.client.post("/api/notes", json=dict(note, ai=True)).json()["summary"], "ok")
        post.return_value.json.return_value = {}
        self.assertEqual(self.client.post("/api/notes", json=dict(note, ai=True)).status_code, 502)
        post.side_effect = httpx.ReadTimeout("timeout")
        self.assertEqual(self.client.post("/api/notes", json=dict(note, ai=True)).status_code, 502)
        self.assertEqual(len(self.client.get("/api/notes").json()), 1)
