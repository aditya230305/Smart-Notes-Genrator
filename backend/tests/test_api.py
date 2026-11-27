from io import BytesIO

import fitz
from docx import Document
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def make_docx() -> bytes:
    document = Document()
    document.add_paragraph("Photosynthesis converts light energy into chemical energy.")
    output = BytesIO()
    document.save(output)
    return output.getvalue()


def make_pdf() -> bytes:
    document = fitz.open()
    page = document.new_page()
    page.insert_text((72, 72), "A cell is the basic unit of life.")
    return document.tobytes()


def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_upload_extracts_docx():
    response = client.post(
        "/api/upload",
        files={"file": ("lecture.docx", make_docx(), "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    )
    assert response.status_code == 200
    assert "Photosynthesis" in response.json()["text"]
    assert response.json()["character_count"] > 0


def test_upload_extracts_pdf():
    response = client.post(
        "/api/upload",
        files={"file": ("lecture.pdf", make_pdf(), "application/pdf")},
    )
    assert response.status_code == 200
    assert "basic unit of life" in response.json()["text"]
    assert response.json()["scanned_pdf_detected"] is False


def test_upload_rejects_unsupported_format():
    response = client.post("/api/upload", files={"file": ("lecture.txt", b"lecture", "text/plain")})
    assert response.status_code == 415


def test_generate_notes_requires_gemini_configuration(monkeypatch):
    from app.config import settings

    monkeypatch.setattr(settings, "gemini_api_key", "")
    response = client.post("/api/generate-notes", json={"transcript": "A lecture transcript."})
    assert response.status_code == 503
    assert "GEMINI_API_KEY" in response.json()["detail"]


def test_generate_notes_reports_invalid_gemini_key(monkeypatch):
    from app.config import settings
    from app.services import gemini
    from google.genai.errors import ClientError

    class FakeModels:
        def generate_content(self, **_kwargs):
            raise ClientError(400, {"error": {"message": "API key not valid", "status": "INVALID_ARGUMENT"}})

    class FakeClient:
        models = FakeModels()

    monkeypatch.setattr(settings, "gemini_api_key", "test-key")
    monkeypatch.setattr(gemini.genai, "Client", lambda **_kwargs: FakeClient())
    response = client.post("/api/generate-notes", json={"transcript": "A lecture transcript."})
    assert response.status_code == 503
    assert "rejected GEMINI_API_KEY as invalid" in response.json()["detail"]


def test_generate_notes_reports_unavailable_model(monkeypatch):
    from app.config import settings
    from app.services import gemini
    from google.genai.errors import ClientError

    class FakeModels:
        def generate_content(self, **_kwargs):
            raise ClientError(404, {"error": {"message": "Model not found", "status": "NOT_FOUND"}})

    class FakeClient:
        models = FakeModels()

    monkeypatch.setattr(settings, "gemini_api_key", "test-key")
    monkeypatch.setattr(settings, "gemini_model", "gemini-obsolete")
    monkeypatch.setattr(gemini.genai, "Client", lambda **_kwargs: FakeClient())
    response = client.post("/api/generate-notes", json={"transcript": "A lecture transcript."})
    assert response.status_code == 503
    assert "gemini-obsolete" in response.json()["detail"]
    assert "GEMINI_MODEL" in response.json()["detail"]


def test_export_and_download_docx(tmp_path, monkeypatch):
    from app.config import settings

    monkeypatch.setattr(settings, "generated_notes_dir", tmp_path)
    notes = {
        "lecture_title": "Cell Biology",
        "overview": "An introduction to cells.",
        "important_concepts": [],
        "topics": [],
        "definitions": [],
        "terminologies": [],
        "examples": [],
        "formulas": [],
        "important_points": [],
        "summary": "Cells are the basic units of life.",
        "potential_exam_questions": [],
        "mcqs": [],
        "short_answer_questions": [],
        "long_answer_questions": [],
    }
    response = client.post("/api/export-docx", json=notes)
    assert response.status_code == 200
    assert response.content[:2] == b"PK"
    filename = response.headers["x-generated-filename"]
    assert client.get(f"/api/download/{filename}").status_code == 200
    assert client.delete(f"/api/history/{filename}").status_code == 200
    assert client.get(f"/api/download/{filename}").status_code == 404
