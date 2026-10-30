import shutil
import subprocess
import tempfile
from pathlib import Path

import fitz
from docx import Document
from fastapi import HTTPException, UploadFile

SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".doc"}


def _extract_pdf(data: bytes) -> tuple[str, bool]:
    try:
        with fitz.open(stream=data, filetype="pdf") as document:
            text = "\n\n".join(page.get_text("text") for page in document)
    except Exception as exc:
        raise HTTPException(status_code=422, detail="The PDF could not be read. It may be damaged or password-protected.") from exc
    return text.strip(), not bool(text.strip())


def _extract_docx(path: Path) -> str:
    try:
        document = Document(path)
    except Exception as exc:
        raise HTTPException(status_code=422, detail="The Word document could not be read. Please check that it is a valid DOCX file.") from exc
    paragraphs = [paragraph.text.strip() for paragraph in document.paragraphs if paragraph.text.strip()]
    for table in document.tables:
        paragraphs.extend(
            " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
            for row in table.rows
        )
    return "\n".join(paragraphs).strip()


def _convert_legacy_doc(path: Path, temp_dir: Path) -> Path:
    converter = shutil.which("libreoffice") or shutil.which("soffice")
    if not converter:
        raise HTTPException(
            status_code=415,
            detail="Legacy .doc files need LibreOffice to be installed on the server. Please convert this file to .docx and try again.",
        )
    try:
        result = subprocess.run(
            [converter, "--headless", "--convert-to", "docx", "--outdir", str(temp_dir), str(path)],
            capture_output=True,
            check=False,
            timeout=30,
        )
    except subprocess.TimeoutExpired as exc:
        raise HTTPException(status_code=422, detail="Converting this .doc file took too long.") from exc
    converted = temp_dir / f"{path.stem}.docx"
    if result.returncode != 0 or not converted.is_file():
        raise HTTPException(status_code=422, detail="The legacy .doc file could not be converted to DOCX.")
    return converted


async def extract_upload(upload: UploadFile, max_size_bytes: int) -> dict:
    filename = Path(upload.filename or "transcript").name
    extension = Path(filename).suffix.lower()
    if extension not in SUPPORTED_EXTENSIONS:
        raise HTTPException(status_code=415, detail="Unsupported file type. Upload a PDF, DOCX, or DOC file.")

    data = await upload.read(max_size_bytes + 1)
    if not data:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(data) > max_size_bytes:
        raise HTTPException(status_code=413, detail=f"File is too large. Maximum upload size is {max_size_bytes // (1024 * 1024)} MB.")

    with tempfile.TemporaryDirectory(prefix="smart-notes-") as directory:
        temp_dir = Path(directory)
        temp_path = temp_dir / filename
        temp_path.write_bytes(data)
        scanned_pdf_detected = False
        if extension == ".pdf":
            text, scanned_pdf_detected = _extract_pdf(data)
        else:
            document_path = _convert_legacy_doc(temp_path, temp_dir) if extension == ".doc" else temp_path
            text = _extract_docx(document_path)

    return {
        "filename": filename,
        "size_bytes": len(data),
        "text": text,
        "character_count": len(text),
        "scanned_pdf_detected": scanned_pdf_detected,
        "warning": (
            "No selectable text was found. This may be a scanned PDF; OCR is not currently configured."
            if scanned_pdf_detected
            else "No text could be extracted from this document." if not text else None
        ),
    }
