import { ArrowRight, BookOpen, Clock3, FileText, GraduationCap, Sparkles, WandSparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import UploadDropzone from "../components/UploadDropzone.jsx";
import NotesPreview from "../components/NotesPreview.jsx";
import { api, getErrorMessage } from "../services/api.js";
import { readHistory, saveHistoryEntry } from "../services/history.js";

const initialPreferences = { style: "detailed", difficulty: "intermediate", language: "English", include_mcqs: true, include_exam_questions: true };

export default function Dashboard({ notify }) {
  const [fileInfo, setFileInfo] = useState(null);
  const [preferences, setPreferences] = useState(initialPreferences);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [notes, setNotes] = useState(null);
  const [showTranscript, setShowTranscript] = useState(false);
  const history = readHistory();

  async function uploadFile(file) {
    setUploading(true);
    setProgress(0);
    setNotes(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await api.post("/api/upload", body, {
        onUploadProgress: (event) => event.total && setProgress(Math.round((event.loaded / event.total) * 100)),
      });
      setFileInfo(response.data);
      if (response.data.warning) notify(response.data.warning, "warning");
      else notify("Transcript extracted and ready to use.", "success");
    } catch (error) {
      notify(getErrorMessage(error), "error");
    } finally {
      setUploading(false);
    }
  }

  async function generate() {
    if (!fileInfo?.text?.trim()) {
      notify("This file has no selectable text to generate notes from.", "error");
      return;
    }
    setGenerating(true);
    setNotes(null);
    try {
      const response = await api.post("/api/generate-notes", { transcript: fileInfo.text, preferences });
      setNotes(response.data);
      notify("Your study notes are ready.", "success");
    } catch (error) {
      notify(getErrorMessage(error), "error");
    } finally {
      setGenerating(false);
    }
  }

  async function downloadNotes() {
    setDownloading(true);
    try {
      const response = await api.post("/api/export-docx", notes, { responseType: "blob" });
      const filename = response.headers["x-generated-filename"] || `smart-notes-${Date.now()}.docx`;
      const url = URL.createObjectURL(response.data);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = notes.lecture_title.replace(/[^a-z0-9-_ ]/gi, "").trim().replace(/\s+/g, "-") + ".docx";
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      saveHistoryEntry({ filename, title: notes.lecture_title, sourceName: fileInfo.filename, createdAt: new Date().toISOString() });
      notify("DOCX downloaded and added to your notes history.", "success");
    } catch (error) {
      notify(getErrorMessage(error), "error");
    } finally {
      setDownloading(false);
    }
  }

  function setPreference(key, value) {
    setPreferences((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="mx-auto max-w-[1220px] px-4 pb-14 pt-7 sm:px-7 lg:px-10 lg:pt-10">
      <header className="mb-8 flex items-center justify-between gap-4">
        <div><p className="eyebrow">Your learning workspace</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-[30px]">Good to see you <span aria-hidden="true">✦</span></h1></div>
        <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500 sm:flex"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Your workspace is ready</div>
      </header>

      <section className="relative mb-7 overflow-hidden rounded-[24px] bg-gradient-to-br from-[#6650df] via-[#7257e9] to-[#927cf4] px-6 py-7 text-white shadow-lg shadow-brand/15 sm:px-9 sm:py-9">
        <div className="pointer-events-none absolute -right-7 -top-20 h-64 w-64 rounded-full border-[38px] border-white/[0.07]" />
        <div className="pointer-events-none absolute -bottom-28 right-40 h-56 w-56 rounded-full bg-white/[0.06]" />
        <div className="relative max-w-[590px]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider"><Sparkles size={13} /> Your AI study partner</span>
          <h2 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight sm:text-[32px]">From lecture to learning,<br className="hidden sm:block" /> in just a few clicks.</h2>
          <p className="mt-3 max-w-[460px] text-sm leading-6 text-white/80">Upload a transcript and get clear, structured notes tailored to the way you study.</p>
        </div>
        <div className="absolute bottom-7 right-9 hidden h-28 w-28 rotate-[-8deg] items-center justify-center rounded-[26px] border border-white/20 bg-white/10 shadow-xl backdrop-blur-sm md:flex"><BookOpen size={44} strokeWidth={1.3} /></div>
      </section>

      <div className="mb-7 grid grid-cols-2 gap-3 md:grid-cols-3">
        <div className="card flex items-center gap-3 p-4 sm:p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 text-brand"><FileText size={19} /></span><div><p className="text-xl font-extrabold text-ink">{history.length}</p><p className="text-[11px] font-medium text-slate-400">Notes created</p></div></div>
        <div className="card flex items-center gap-3 p-4 sm:p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600"><GraduationCap size={20} /></span><div><p className="text-sm font-bold text-ink">Study smarter</p><p className="text-[11px] font-medium text-slate-400">One lecture at a time</p></div></div>
        <Link to="/history" className="card hidden items-center justify-between p-5 transition hover:-translate-y-0.5 md:flex"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-600"><Clock3 size={19} /></span><div><p className="text-sm font-bold text-ink">Recent notes</p><p className="text-[11px] text-slate-400">Pick up where you left off</p></div></div><ArrowRight size={17} className="text-slate-400" /></Link>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(290px,0.65fr)]">
        <section className="card p-5 sm:p-7">
          <div className="mb-5 flex items-start justify-between gap-3"><div><p className="eyebrow">Step 1</p><h2 className="section-title mt-1">Upload your transcript</h2><p className="mt-1 text-xs leading-5 text-slate-400">We’ll extract the lecture text before turning it into notes.</p></div><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-50 text-brand"><FileText size={17} /></span></div>
          <UploadDropzone fileInfo={fileInfo} onUpload={uploadFile} onRemove={() => { setFileInfo(null); setNotes(null); }} progress={progress} busy={uploading} />
          {fileInfo?.warning && <p role="status" className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-700">{fileInfo.warning}</p>}
          {fileInfo?.text && <><button onClick={() => setShowTranscript((value) => !value)} className="mt-3 text-xs font-semibold text-brand hover:text-brand-dark">{showTranscript ? "Hide" : "Preview"} extracted text</button>{showTranscript && <pre className="mt-3 max-h-52 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-600">{fileInfo.text.slice(0, 5000)}{fileInfo.text.length > 5000 ? "\n\n… preview shortened" : ""}</pre>}</>}
        </section>

        <section className="card p-5 sm:p-7">
          <div className="mb-5"><p className="eyebrow">Step 2</p><h2 className="section-title mt-1">Make it yours</h2><p className="mt-1 text-xs leading-5 text-slate-400">Choose the format that fits your study session.</p></div>
          <label className="field-label" htmlFor="style">Note style</label>
          <select id="style" className="select-field mb-4" value={preferences.style} onChange={(event) => setPreference("style", event.target.value)}>
            <option value="concise">Concise — essentials only</option><option value="detailed">Detailed — full explanations</option><option value="exam-oriented">Exam-oriented — focus on revision</option>
          </select>
          <label className="field-label" htmlFor="difficulty">Difficulty</label>
          <select id="difficulty" className="select-field mb-4" value={preferences.difficulty} onChange={(event) => setPreference("difficulty", event.target.value)}>
            <option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
          </select>
          <label className="field-label" htmlFor="language">Output language</label>
          <select id="language" className="select-field mb-5" value={preferences.language} onChange={(event) => setPreference("language", event.target.value)}>
            <option>English</option><option>Hindi</option>
          </select>
          <div className="space-y-3 border-t border-slate-100 pt-4">
            {[["include_mcqs", "Multiple-choice questions"], ["include_exam_questions", "Exam & practice questions"]].map(([key, label]) => <label key={key} className="flex cursor-pointer items-center justify-between gap-3 text-xs font-medium text-slate-600"><span>{label}</span><input type="checkbox" checked={preferences[key]} onChange={(event) => setPreference(key, event.target.checked)} className="h-4 w-4 accent-brand" /></label>)}
          </div>
          <button onClick={generate} disabled={!fileInfo || !fileInfo.text || generating || uploading} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white shadow-md shadow-brand/20 transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none">
            {generating ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" /> Creating your notes…</> : <><WandSparkles size={17} /> Generate study notes</>}
          </button>
          <p className="mt-3 text-center text-[10px] text-slate-400">Your transcript is processed securely and not saved.</p>
        </section>
      </div>

      {notes && <div className="mt-6"><NotesPreview notes={notes} onDownload={downloadNotes} downloading={downloading} /></div>}
      {history.length > 0 && <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-5 py-4"><div><p className="text-sm font-bold text-ink">Keep your momentum going</p><p className="mt-1 text-xs text-slate-400">{history[0].title} {history.length > 1 ? `and ${history.length - 1} more` : ""} in your notes library.</p></div><Link to="/history" className="flex shrink-0 items-center gap-1 text-xs font-bold text-brand hover:text-brand-dark">View all <ArrowRight size={14} /></Link></div>}
    </div>
  );
}
