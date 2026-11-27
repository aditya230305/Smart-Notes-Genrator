# Smart Notes Generator

Smart Notes Generator turns lecture transcripts into organized study notes with Google Gemini and exports them as Microsoft Word documents. The React dashboard supports PDF, DOCX, and legacy DOC uploads, study preferences, an extracted-text preview, and a browser-based notes library.

## Live demo

Try the deployed app: [Smart Notes Generator](https://smart-notes-genrator-six.vercel.app/)

## Screenshot

![Smart Notes Generator dashboard](docs/screenshots/dashboard.png)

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

Set `GEMINI_API_KEY` in `backend/.env`. The model defaults to `gemini-3.5-flash-lite`; set `GEMINI_MODEL` to another supported text-generation model available to your API key if desired. The API key is read only by Python and is never sent to or embedded in the frontend.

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

## Free deployment (Vercel + Render)

The included [frontend/vercel.json](./frontend/vercel.json) enables SPA routes on Vercel, and [render.yaml](./render.yaml) describes a free Render web service for the API. These free tiers are suitable for demos and hobby projects; service limits and terms can change.

1. Push the project to a GitHub repository. Confirm your real API key is not committed; `backend/.env` is ignored by Git.
2. In Render, create a **Blueprint** from the repository and select the `render.yaml` configuration. When prompted, set:
   - `GEMINI_API_KEY`: your Gemini API key (keep this only in Render's backend environment).
   - `GEMINI_MODEL`: `gemini-3.5-flash-lite` by default, or another model currently available to that key and supporting `generateContent`.
   - `CORS_ORIGINS`: temporarily `http://localhost:5173`, or the final Vercel deployment origin if already known.
3. Wait for the Render service to deploy. Copy its HTTPS service URL, for example `https://smart-notes-api.onrender.com`.
4. Import the same GitHub repository into Vercel and set **Root Directory** to `frontend`. Add the build-time environment variable `VITE_API_URL` with the Render HTTPS URL (no trailing slash), then deploy.
5. Copy the Vercel production domain (for example `https://your-project.vercel.app`). In Render's service environment, set `CORS_ORIGINS` to that exact origin, with no path or trailing slash, and redeploy. For local development plus production, use a comma-separated value such as `http://localhost:5173,https://your-project.vercel.app`.
6. Verify `https://<your-render-service>.onrender.com/api/health`, then try an upload and generation from the Vercel site.

The Vercel `VITE_API_URL` value is public by design; **never** put `GEMINI_API_KEY` in Vercel or any `VITE_` variable. If you change Vercel's domain, update Render's `CORS_ORIGINS`.

### Free-tier limitations

- Render free web services can spin down when idle, so the first request afterward may take around a minute. A generation request can appear to wait during a cold start.
- Free Render services have an ephemeral filesystem. Generated DOCX files and server-side history downloads can disappear after a spin-down, restart, or deploy. Users should download notes when created. Persistent server-side history requires storage that survives restarts, which is not included in this no-database free setup.
- Gemini usage is subject to Google's API availability, model access, rate limits, and quota.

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
