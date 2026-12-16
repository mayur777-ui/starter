import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path

import httpx
import pymupdf
from fastapi.testclient import TestClient

from backend import main

client = TestClient(main.app)
note = {"title": "Brief", "text": "a" * 401}


class Tests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.enterContext(patch.object(main, "DB", Path(tmp.name) / "test.db"))

    def test_local(self):
        with patch("backend.services.httpx.post") as outbound:
            saved = client.post("/api/notes", json=note).json()
            outbound.assert_not_called()
        self.assertEqual(saved["summary"], "a" * 320)
        self.assertEqual(client.get("/api/notes").json(), [saved])
        self.assertEqual(client.delete("/api/notes/1").status_code, 200)
        self.assertEqual(client.delete("/api/notes/1").status_code, 404)

    def test_validation(self):
        self.assertEqual(client.post("/api/notes", json=dict(note, text=" ")).status_code, 422)

    def upload(self, name, data):
        return client.post("/api/extract", files={"file": (name, data)})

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
        self.assertEqual(client.post("/api/notes", json=dict(note, ai=True)).status_code, 503)

    @patch.dict("os.environ", {"AI_KEY":"test", "AI_URL":"https://example.invalid", "AI_MODEL":"test"})
    @patch("backend.services.httpx.post")
    def test_provider(self, post):
        post.return_value.json.return_value = {"choices":[{"message":{"content":'{"summary":"ok"}'}}]}
        self.assertEqual(client.post("/api/notes", json=dict(note, ai=True)).json()["summary"], "ok")
        post.return_value.json.return_value = {}
        self.assertEqual(client.post("/api/notes", json=dict(note, ai=True)).status_code, 502)
        post.side_effect = httpx.ReadTimeout("timeout")
        self.assertEqual(client.post("/api/notes", json=dict(note, ai=True)).status_code, 502)
        self.assertEqual(len(client.get("/api/notes").json()), 1)
