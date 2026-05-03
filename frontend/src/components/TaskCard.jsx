import { motion } from "framer-motion";
import { Calendar, GripVertical, Trash2 } from "lucide-react";
import Button from "./Button.jsx";

const priorityClass = {
  LOW: "text-emerald-200 bg-emerald-400/10",
  MEDIUM: "text-blue-200 bg-blue-400/10",
  HIGH: "text-rose-200 bg-rose-400/10"
};

export default function TaskCard({ task, canManage, canUpdateStatus, onEdit, onDelete, onStatus }) {
  return (
    <motion.div layout whileHover={{ y: -5, rotateX: 3 }} className="glass rounded-3xl p-4 transition hover:border-cyan-300/30">
      <div className="mb-3 flex items-start gap-3">
        <GripVertical className="mt-1 text-cyan-300/70" size={18} />
        <div className="min-w-0 flex-1">
          <h4 className="font-bold text-white">{task.title}</h4>
          <p className="mt-1 line-clamp-2 text-sm text-slate-300">{task.description}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className={`rounded-full px-3 py-1 font-bold ${priorityClass[task.priority]}`}>{task.priority}</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 text-slate-300">
          <Calendar size={13} /> {new Date(task.dueDate).toLocaleDateString()}
        </span>
      </div>
      <p className="mt-3 text-xs text-slate-400">Assigned to {task.assignedTo?.name || "Unassigned"}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {canManage ? <Button variant="ghost" className="min-h-9 px-3 py-1 text-xs" onClick={() => onEdit(task)}>Edit</Button> : null}
        {canUpdateStatus ? (
          <select className="field min-h-9 w-auto rounded-xl py-1 text-xs" value={task.status} onChange={(event) => onStatus(task, event.target.value)}>
            <option value="TODO">TODO</option>
            <option value="IN_PROGRESS">IN PROGRESS</option>
            <option value="DONE">DONE</option>
          </select>
        ) : null}
        {canManage ? (
          <Button variant="danger" className="min-h-9 px-3 py-1 text-xs" onClick={() => onDelete(task.id)}>
            <Trash2 size={14} />
          </Button>
        ) : null}
      </div>
    </motion.div>
  );
}
