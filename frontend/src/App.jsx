import { AlertCircle, CheckCircle2, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import History from "./pages/History.jsx";

export default function App() {
  const [toast, setToast] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  function notify(message, type = "success") {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 5500);
  }

  return (
    <div className="min-h-screen bg-[#f8f9fc]">
      <Sidebar />
      <div className="min-h-screen lg:pl-[248px]">
        <div className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur lg:hidden">
          <Link to="/" className="flex items-center gap-2 text-sm font-extrabold text-ink"><span className="grid h-8 w-8 place-items-center rounded-xl bg-brand text-white"><span className="text-sm">✦</span></span> Smart Notes</Link>
          <button onClick={() => setMenuOpen((open) => !open)} className="rounded-lg p-2 text-slate-500" aria-label="Toggle navigation">{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
        {menuOpen && <nav className="fixed inset-x-0 top-14 z-20 border-b border-slate-200 bg-white p-3 shadow-lg lg:hidden"><NavLink onClick={() => setMenuOpen(false)} to="/" className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600">Dashboard</NavLink><NavLink onClick={() => setMenuOpen(false)} to="/history" className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600">My notes</NavLink></nav>}
        <main><Routes><Route path="/" element={<Dashboard notify={notify} />} /><Route path="/history" element={<History notify={notify} />} /></Routes></main>
      </div>
      {toast && <div role="status" className={`fixed bottom-5 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-start gap-2 rounded-xl px-4 py-3 text-xs font-semibold text-white shadow-xl sm:left-auto sm:right-6 sm:translate-x-0 ${toast.type === "error" ? "bg-rose-600" : toast.type === "warning" ? "bg-amber-600" : "bg-slate-900"}`}><span className="mt-0.5 shrink-0">{toast.type === "error" ? <AlertCircle size={15} /> : <CheckCircle2 size={15} />}</span><span>{toast.message}</span><button aria-label="Dismiss notification" onClick={() => setToast(null)} className="ml-1 opacity-70 hover:opacity-100"><X size={14} /></button></div>}
    </div>
  );
}
