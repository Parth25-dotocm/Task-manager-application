import { motion } from "framer-motion";
import { ArrowUpRight, Pencil, Trash2, Users } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "./Button.jsx";

function initials(name) {
  return name?.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

export default function ProjectCard({ project, canManage, onEdit, onDelete }) {
  const done = project.tasks?.filter((task) => task.status === "DONE").length || 0;
  const total = project.tasks?.length || 0;
  const progress = total ? Math.round((done / total) * 100) : 0;

  return (
    <motion.div whileHover={{ y: -8, scale: 1.015 }} className="glass glass-hover rounded-3xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-white">{project.name}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-slate-300">{project.description}</p>
        </div>
        <Link className="rounded-2xl bg-cyan-300/10 p-2 text-cyan-200 transition hover:bg-cyan-300/20" to={`/projects/${project.id}`}>
          <ArrowUpRight size={20} />
        </Link>
      </div>
      <div className="mt-6 flex items-center justify-between">
        <div className="flex -space-x-2">
          {project.members?.slice(0, 4).map((member) => (
            <div key={member.id} className="grid h-9 w-9 place-items-center rounded-full border border-slate-950 bg-cyan-400 text-xs font-black text-slate-950">
              {initials(member.user.name)}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-300">
          <Users size={16} /> {project.members?.length || 0}
        </div>
      </div>
      <div className="mt-5">
        <div className="mb-2 flex justify-between text-xs text-slate-300">
          <span>Progress</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 rounded-full bg-slate-900/70">
          <div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-violet-400" style={{ width: `${progress}%` }} />
        </div>
      </div>
      {canManage ? (
        <div className="mt-5 flex gap-2">
          <Button variant="ghost" className="min-h-9 flex-1 rounded-xl px-3 py-1 text-xs" onClick={() => onEdit(project)}>
            <Pencil size={14} /> Edit
          </Button>
          <Button variant="danger" className="min-h-9 rounded-xl px-3 py-1 text-xs" onClick={() => onDelete(project.id)}>
            <Trash2 size={14} />
          </Button>
        </div>
      ) : null}
    </motion.div>
  );
}
