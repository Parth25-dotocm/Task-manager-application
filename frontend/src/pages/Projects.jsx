import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import Button from "../components/Button.jsx";
import Input from "../components/Input.jsx";
import Modal from "../components/Modal.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import { projectsApi } from "../lib/api.js";
import { useAuth } from "../state/AuthContext.jsx";

export default function Projects() {
  const { isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const [error, setError] = useState("");

  async function load() {
    const data = await projectsApi.list();
    setProjects(data.projects);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (editingId) await projectsApi.update(editingId, form);
    else await projectsApi.create(form);
    setForm({ name: "", description: "" });
    setEditingId(null);
    setOpen(false);
    await load();
  }

  function beginCreate() {
    setEditingId(null);
    setForm({ name: "", description: "" });
    setOpen(true);
  }

  function beginEdit(project) {
    setEditingId(project.id);
    setForm({ name: project.name, description: project.description });
    setOpen(true);
  }

  async function deleteProject(projectId) {
    await projectsApi.remove(projectId);
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">Projects</h1>
          <p className="mt-1 text-slate-300">Plan work, track progress, and keep the team aligned.</p>
        </div>
        {isAdmin ? <Button onClick={beginCreate}><Plus size={18} /> Create Project</Button> : null}
      </div>
      {error ? <p className="rounded-3xl border border-rose-400/20 bg-rose-500/10 p-4 text-rose-100">{error}</p> : null}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} canManage={isAdmin} onEdit={beginEdit} onDelete={deleteProject} />
        ))}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title={editingId ? "Edit Project" : "Create Project"}>
        <form className="space-y-4" onSubmit={submit}>
          <Input label="Project name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          <label className="block space-y-2">
            <span className="text-sm font-medium text-cyan-100">Description</span>
            <textarea className="field min-h-28" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required />
          </label>
          <Button>{editingId ? "Save Project" : "Create Project"}</Button>
        </form>
      </Modal>
    </div>
  );
}
