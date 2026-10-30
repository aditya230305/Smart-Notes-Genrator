import { ArrowDownToLine, Clock3, FileText, LoaderCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import { api, getErrorMessage } from "../services/api.js";
import { readHistory, removeHistoryEntry } from "../services/history.js";

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function History({ notify }) {
  const [entries, setEntries] = useState(readHistory);
  const [busyFile, setBusyFile] = useState("");

  async function download(entry) {
    setBusyFile(entry.filename);
    try {
      const response = await api.get(`/api/download/${encodeURIComponent(entry.filename)}`, { responseType: "blob" });
      const url = URL.createObjectURL(response.data);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${entry.title.replace(/[^a-z0-9-_ ]/gi, "").trim().replace(/\s+/g, "-") || "study-notes"}.docx`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      notify(getErrorMessage(error), "error");
    } finally {
      setBusyFile("");
    }
  }

  async function remove(entry) {
    setBusyFile(entry.filename);
    try {
      await api.delete(`/api/history/${encodeURIComponent(entry.filename)}`);
      setEntries(removeHistoryEntry(entry.filename));
      notify("Document removed from your history.", "success");
    } catch (error) {
      if (error.response?.status === 404) {
        setEntries(removeHistoryEntry(entry.filename));
        notify("History entry removed; its document was already missing.", "warning");
        return;
      }
      notify(getErrorMessage(error), "error");
    } finally {
      setBusyFile("");
    }
  }

  return (
    <div className="mx-auto max-w-[1000px] px-4 pb-14 pt-7 sm:px-7 lg:px-10 lg:pt-10">
      <div className="mb-8"><p className="eyebrow">Your library</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-[30px]">My notes</h1><p className="mt-2 text-sm text-slate-500">Your generated study guides, ready whenever you are.</p></div>
      {entries.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-16 text-center"><span className="grid h-14 w-14 place-items-center rounded-2xl bg-violet-50 text-brand"><FileText size={24} /></span><h2 className="mt-4 text-lg font-bold text-ink">Your library is waiting</h2><p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">Generate your first set of notes and download the DOCX to see it here.</p><a href="/" className="mt-5 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white">Create your first notes</a></div>
      ) : (
        <div className="space-y-3">{entries.map((entry) => <article key={entry.filename} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-50 text-brand"><FileText size={20} /></span><div className="min-w-0 flex-1"><h2 className="truncate text-sm font-bold text-ink">{entry.title}</h2><p className="mt-1 truncate text-xs text-slate-400">From {entry.sourceName}</p><p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400"><Clock3 size={12} /> {formatDate(entry.createdAt)}</p></div><div className="flex items-center gap-2 sm:ml-auto"><button disabled={busyFile === entry.filename} onClick={() => download(entry)} className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-brand/30 hover:text-brand disabled:opacity-50 sm:flex-none">{busyFile === entry.filename ? <LoaderCircle size={14} className="animate-spin" /> : <ArrowDownToLine size={14} />} Download</button><button disabled={busyFile === entry.filename} onClick={() => remove(entry)} aria-label={`Delete ${entry.title}`} className="rounded-lg border border-slate-200 p-2 text-slate-400 transition hover:border-rose-200 hover:text-rose-500 disabled:opacity-50"><Trash2 size={15} /></button></div></article>)}</div>
      )}
    </div>
  );
}
