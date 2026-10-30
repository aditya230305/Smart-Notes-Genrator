# Smart Notes Generator

Smart Notes Generator turns lecture transcripts into organized study notes with Google Gemini and exports them as Microsoft Word documents. The React dashboard supports PDF, DOCX, and legacy DOC uploads, study preferences, an extracted-text preview, and a browser-based notes library.

## Features

- Extract selectable text from PDF and DOCX transcripts.
- Convert legacy `.doc` files when LibreOffice is installed on the backend host.
- Generate structured notes in English or Hindi with concise, detailed, or exam-oriented styles and three difficulty levels.
- Optionally include MCQs and exam/practice questions.
- Preview notes and download a styled DOCX with a title page, contents, headings, lists, header, footer, and page numbers.
- Keep document metadata in browser `localStorage` and generated DOCX files in `backend/generated_notes/`. No database is used.
- Limit uploads to 20 MB by default. Change the limit with `MAX_UPLOAD_SIZE_MB`.

## Requirements

- Python 3.10+
- Node.js 18+
- A Google Gemini API key for note generation
- Optional: LibreOffice (`libreoffice` or `soffice` on `PATH`) to convert legacy `.doc` files

PDF OCR is not configured. If a PDF has no selectable text, the app identifies it as likely scanned and explains that OCR is unavailable.

## Setup

### 1. Configure and run the backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
```

Set `GEMINI_API_KEY` in `backend/.env`. The model defaults to `gemini-2.5-flash`; set `GEMINI_MODEL` to another supported model if desired. The API key is read only by Python and is never sent to or embedded in the frontend.

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The backend reads `HOST`, `PORT`, and `MAX_UPLOAD_SIZE_MB` from `backend/.env`. Its interactive API documentation is available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

### 2. Run the frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (by default, [http://127.0.0.1:5173](http://127.0.0.1:5173)). To use a different backend URL, set `VITE_API_URL` in a frontend `.env` file, for example `VITE_API_URL=http://127.0.0.1:8000`.

## Tests and production build

Backend API, PDF/DOCX extraction, and DOCX export tests:

```bash
cd backend
python -m pytest tests -q
```

Build the frontend:

```bash
cd frontend
npm run build
```

The automated tests do not call Gemini. To exercise live note generation, configure a valid `GEMINI_API_KEY`, run both services, upload a transcript, and generate notes in the dashboard.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Backend status and whether Gemini is configured |
| `POST` | `/api/upload` | Validate a transcript and return extracted text and file metadata (`multipart/form-data`, field `file`) |
| `POST` | `/api/generate-notes` | Generate validated structured notes from transcript text and preferences |
| `POST` | `/api/export-docx` | Create and return a DOCX; response includes `X-Generated-Filename` |
| `GET` | `/api/download/{filename}` | Download an existing generated DOCX |
| `DELETE` | `/api/history/{filename}` | Delete an existing generated DOCX |

Example generation request:

```json
{
  "transcript": "The lecture transcript text...",
  "preferences": {
    "style": "detailed",
    "difficulty": "intermediate",
    "language": "English",
    "include_mcqs": true,
    "include_exam_questions": true
  }
}
```

Valid `style` values: `concise`, `detailed`, `exam-oriented`. Valid `difficulty` values: `beginner`, `intermediate`, `advanced`. Valid `language` values: `English`, `Hindi`.

## Storage and privacy

Uploaded file bytes are read into a temporary directory for extraction and removed when processing finishes; the application does not retain source transcripts. Generated documents are stored under `backend/generated_notes/`. The browser stores only filenames and display metadata in `localStorage`, scoped to that browser profile. Deleting a history item also requests deletion of its generated DOCX from the backend.

The `.env`, generated files, uploads, Python caches, build output, and installed frontend dependencies are excluded from Git. Do not commit API keys.
