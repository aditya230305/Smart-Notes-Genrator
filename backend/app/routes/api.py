from pathlib import Path

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import FileResponse

from app.config import settings
from app.models import GenerateNotesRequest, GeneratedNotes
from app.services.docx_export import create_docx
from app.services.extraction import extract_upload
from app.services.gemini import generate_notes

router = APIRouter(prefix="/api")


@router.get("/health")
def health() -> dict:
    return {"status": "ok", "gemini_configured": bool(settings.gemini_api_key)}


@router.post("/upload")
async def upload_transcript(file: UploadFile = File(...)) -> dict:
    try:
        return await extract_upload(file, settings.max_upload_size_mb * 1024 * 1024)
    finally:
        await file.close()


@router.post("/generate-notes", response_model=GeneratedNotes)
def create_notes(request: GenerateNotesRequest) -> GeneratedNotes:
    if not request.transcript.strip():
        raise HTTPException(status_code=422, detail="The transcript contains no text to summarize.")
    return generate_notes(request.transcript, request.preferences)


@router.post("/export-docx")
def export_docx(notes: GeneratedNotes) -> FileResponse:
    filename = create_docx(notes, settings.generated_notes_dir)
    return FileResponse(
        settings.generated_notes_dir / filename,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        filename=filename,
        headers={"X-Generated-Filename": filename},
    )


@router.get("/download/{filename}")
def download_docx(filename: str) -> FileResponse:
    if Path(filename).name != filename or not filename.endswith(".docx"):
        raise HTTPException(status_code=400, detail="Invalid document filename.")
    path = settings.generated_notes_dir / filename
    if not path.is_file():
        raise HTTPException(status_code=404, detail="The requested document was not found.")
    return FileResponse(
        path,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        filename=filename,
    )


@router.delete("/history/{filename}")
def delete_history(filename: str) -> dict:
    if Path(filename).name != filename or not filename.endswith(".docx"):
        raise HTTPException(status_code=400, detail="Invalid document filename.")
    path = settings.generated_notes_dir / filename
    if not path.is_file():
        raise HTTPException(status_code=404, detail="The requested document was not found.")
    path.unlink()
    return {"deleted": filename}
