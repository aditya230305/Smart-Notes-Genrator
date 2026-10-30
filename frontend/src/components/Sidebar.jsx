import { BookOpenCheck, Clock3, LayoutDashboard, Sparkles } from "lucide-react";
import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/history", label: "My notes", icon: Clock3 },
];

export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-slate-200/80 bg-white px-5 py-6 lg:flex lg:flex-col">
      <NavLink to="/" className="mb-10 flex items-center gap-3 px-1">
        <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-brand text-white shadow-lg shadow-brand/20">
          <BookOpenCheck size={21} strokeWidth={2.2} />
        </span>
        <span>
          <span className="block text-[15px] font-extrabold tracking-tight text-ink">Smart Notes</span>
          <span className="block text-[10px] font-medium tracking-wide text-slate-400">LEARN WITH CLARITY</span>
        </span>
      </NavLink>

      <p className="eyebrow mb-3 px-3">Workspace</p>
      <nav className="space-y-1">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${
                isActive ? "bg-brand/10 text-brand" : "text-slate-500 hover:bg-slate-50 hover:text-ink"
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto rounded-2xl bg-gradient-to-br from-[#f1efff] to-[#f8f7ff] p-4">
        <span className="mb-3 grid h-8 w-8 place-items-center rounded-lg bg-white text-brand shadow-sm">
          <Sparkles size={16} />
        </span>
        <p className="text-sm font-bold text-ink">Make learning stick</p>
        <p className="mt-1 text-xs leading-5 text-slate-500">Turn your lecture material into notes you’ll actually want to revisit.</p>
      </div>
      <p className="mt-5 px-1 text-[11px] text-slate-400">Your notes stay on this device.</p>
    </aside>
  );
}
