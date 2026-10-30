import { BookOpen, CheckCircle2, Download, FileQuestion, Lightbulb, ListChecks, LoaderCircle, Sparkles } from "lucide-react";

function Section({ title, icon: Icon, children }) {
  if (!children) return null;
  return (
    <section className="border-t border-slate-100 py-5 first:border-0 first:pt-0">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-ink"><Icon size={16} className="text-brand" />{title}</h3>
      {children}
    </section>
  );
}

export default function NotesPreview({ notes, onDownload, downloading }) {
  return (
    <div className="card animate-float-in overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-slate-100 bg-gradient-to-r from-[#faf9ff] to-white px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div>
          <div className="mb-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-600"><CheckCircle2 size={14} /> Notes are ready</div>
          <h2 className="text-xl font-extrabold tracking-tight text-ink">{notes.lecture_title}</h2>
        </div>
        <button onClick={onDownload} disabled={downloading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-brand/20 transition hover:bg-brand-dark disabled:opacity-60">
          {downloading ? <LoaderCircle size={15} className="animate-spin" /> : <Download size={15} />}
          {downloading ? "Preparing…" : "Download DOCX"}
        </button>
      </div>
      <div className="space-y-1 px-5 py-6 sm:px-7">
        <Section title="Overview and introduction" icon={BookOpen}><p className="text-sm leading-7 text-slate-600">{notes.overview}</p></Section>
        {notes.important_concepts?.length > 0 && <Section title="Important concepts" icon={Lightbulb}><div className="grid gap-3 sm:grid-cols-2">{notes.important_concepts.map((item, index) => <div key={`${item.title}-${index}`} className="rounded-xl bg-slate-50 p-4"><p className="mb-1 text-sm font-bold text-ink">{item.title}</p><p className="text-xs leading-6 text-slate-600">{item.explanation}</p></div>)}</div></Section>}
        {notes.topics?.length > 0 && <Section title="Detailed topic-wise explanation" icon={ListChecks}><div className="space-y-4">{notes.topics.map((topic, index) => <div key={`${topic.title}-${index}`}><h4 className="text-sm font-bold text-ink">{topic.title}</h4><p className="mt-1 text-sm leading-6 text-slate-600">{topic.explanation}</p>{topic.key_points?.length > 0 && <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-5 text-slate-500">{topic.key_points.map((point, pointIndex) => <li key={pointIndex}>{point}</li>)}</ul>}</div>)}</div></Section>}
        {(notes.definitions?.length > 0 || notes.terminologies?.length > 0) && <Section title="Definitions & terminology" icon={Sparkles}><div className="space-y-2">{[...notes.definitions, ...notes.terminologies].map((item, index) => <p key={`${item.term}-${index}`} className="rounded-lg bg-[#f7f5ff] px-3 py-2 text-sm leading-6 text-slate-600"><strong className="text-brand">{item.term}: </strong>{item.definition}</p>)}</div></Section>}
        {notes.examples?.length > 0 && <Section title="Examples" icon={BookOpen}><ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-slate-600">{notes.examples.map((item, index) => <li key={index}>{item}</li>)}</ul></Section>}
        {notes.formulas?.length > 0 && <Section title="Formulas" icon={ListChecks}><ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-slate-600">{notes.formulas.map((item, index) => <li key={index}>{item}</li>)}</ul></Section>}
        {notes.important_points?.length > 0 && <Section title="Important points to remember" icon={CheckCircle2}><ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-slate-600">{notes.important_points.map((item, index) => <li key={index}>{item}</li>)}</ul></Section>}
        <Section title="Summary" icon={BookOpen}><p className="text-sm leading-7 text-slate-600">{notes.summary}</p></Section>
        {[["Potential exam questions", notes.potential_exam_questions], ["Short-answer questions", notes.short_answer_questions], ["Long-answer questions", notes.long_answer_questions]].map(([title, questions]) => questions?.length > 0 && <Section key={title} title={title} icon={FileQuestion}><div className="space-y-3">{questions.map((item, index) => <div key={index}><p className="text-sm font-semibold text-ink">{item.question}</p><p className="mt-1 text-xs leading-6 text-slate-500">{item.answer}</p></div>)}</div></Section>)}
        {notes.mcqs?.length > 0 && <Section title="Multiple-choice questions" icon={FileQuestion}><div className="space-y-4">{notes.mcqs.map((item, index) => <div key={index}><p className="text-sm font-semibold text-ink">{index + 1}. {item.question}</p><ul className="mt-2 space-y-1 pl-3 text-xs text-slate-500">{item.options.map((option, optionIndex) => <li key={optionIndex}>{String.fromCharCode(65 + optionIndex)}. {option}</li>)}</ul><p className="mt-2 text-xs font-semibold text-emerald-700">Answer: {item.answer}</p></div>)}</div></Section>}
      </div>
    </div>
  );
}
