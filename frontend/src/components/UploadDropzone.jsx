import { FileText, FileUp, LoaderCircle, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const ACCEPTED = ".pdf,.doc,.docx";

function prettySize(bytes) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadDropzone({ fileInfo, onUpload, onRemove, progress, busy }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState("");

  async function acceptFile(file) {
    setLocalError("");
    if (!file) return;
    if (!/\.(pdf|docx?)$/i.test(file.name)) {
      setLocalError("Please choose a PDF, DOCX, or DOC file.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setLocalError("This file is larger than the 20 MB limit.");
      return;
    }
    await onUpload(file);
  }

  return (
    <div>
      {!fileInfo ? (
        <div
          onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => { event.preventDefault(); setDragging(false); acceptFile(event.dataTransfer.files[0]); }}
          className={`group rounded-2xl border-2 border-dashed px-5 py-8 text-center transition sm:py-10 ${
            dragging ? "border-brand bg-brand/[0.04]" : "border-slate-200 bg-slate-50/60 hover:border-brand/50 hover:bg-brand/[0.025]"
          }`}
        >
          <input ref={inputRef} type="file" accept={ACCEPTED} className="hidden" onChange={(event) => acceptFile(event.target.files[0])} />
          <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-white text-brand shadow-sm ring-1 ring-slate-100">
            {busy ? <LoaderCircle className="animate-spin" size={22} /> : <FileUp size={22} />}
          </span>
          <p className="text-sm font-bold text-ink">{busy ? "Reading your transcript…" : "Drop your transcript here"}</p>
          <p className="mt-1.5 text-xs text-slate-400">PDF, DOCX, or DOC · up to 20 MB</p>
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="mt-5 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-brand/20 transition hover:bg-brand-dark disabled:opacity-60"
          >
            Browse files
          </button>
          {busy && <div className="mx-auto mt-5 h-1.5 max-w-[230px] overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${progress}%` }} /></div>}
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl border border-brand/15 bg-brand/[0.035] p-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-brand shadow-sm"><FileText size={19} /></span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-ink">{fileInfo.filename}</p>
            <p className="mt-0.5 text-xs text-slate-500">{prettySize(fileInfo.size_bytes)} · {fileInfo.character_count.toLocaleString()} characters extracted</p>
          </div>
          <button type="button" onClick={onRemove} aria-label="Remove uploaded file" className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-rose-500"><Trash2 size={17} /></button>
        </div>
      )}
      {localError && <p role="alert" className="mt-3 text-xs font-medium text-rose-600">{localError}</p>}
    </div>
  );
}
