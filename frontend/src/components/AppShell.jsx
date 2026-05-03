import { motion } from "framer-motion";
import { BarChart3, FolderKanban, LogOut, Menu, Rocket } from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../state/AuthContext.jsx";

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const nav = [
    { to: "/", label: "Dashboard", icon: BarChart3 },
    { to: "/projects", label: "Projects", icon: FolderKanban }
  ];

  function signOut() {
    logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen lg:flex">
      <motion.aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-white/10 bg-slate-950/75 p-5 backdrop-blur-2xl transition lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
        initial={{ x: -24, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
      >
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-cyan-300 text-slate-950 shadow-glow">
            <Rocket size={23} />
          </div>
          <div>
            <p className="font-black text-white">Team Task</p>
            <p className="text-xs text-cyan-200">Manager</p>
          </div>
        </div>
        <nav className="mt-10 space-y-2">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${isActive ? "bg-cyan-300 text-slate-950 shadow-glow" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>
              <item.icon size={19} /> {item.label}
            </NavLink>
          ))}
        </nav>
        <button onClick={signOut} className="absolute bottom-5 left-5 right-5 flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white">
          <LogOut size={19} /> Logout
        </button>
      </motion.aside>

      {open ? <button className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden" onClick={() => setOpen(false)} aria-label="Close navigation" /> : null}

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-slate-950/55 px-4 py-4 backdrop-blur-2xl sm:px-6 lg:px-8">
          <button className="rounded-2xl bg-white/10 p-2 text-cyan-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Open navigation">
            <Menu />
          </button>
          <div>
            <p className="text-sm text-slate-400">Welcome back</p>
            <h1 className="text-xl font-black text-white">{user?.name}</h1>
          </div>
          <div className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-sm font-bold text-cyan-100">{user?.role}</div>
        </header>
        <motion.div className="p-4 sm:p-6 lg:p-8" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
