import { Plus, UserPlus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import Button from "../components/Button.jsx";
import Input from "../components/Input.jsx";
import Modal from "../components/Modal.jsx";
import TaskCard from "../components/TaskCard.jsx";
import { projectsApi, tasksApi } from "../lib/api.js";
import { useAuth } from "../state/AuthContext.jsx";

const emptyTask = { title: "", description: "", priority: "MEDIUM", status: "TODO", dueDate: "", assignedToId: "" };
const columns = ["TODO", "IN_PROGRESS", "DONE"];

export default function ProjectDetail() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const [project, setProject] = useState(null);
  const [taskModal, setTaskModal] = useState(false);
  const [memberModal, setMemberModal] = useState(false);
  const [taskForm, setTaskForm] = useState(emptyTask);
  const [editingId, setEditingId] = useState(null);
  const [memberEmail, setMemberEmail] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const data = await projectsApi.detail(id);
    setProject(data.project);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [id]);

  const members = project?.members || [];
  const grouped = useMemo(() => {
    const output = { TODO: [], IN_PROGRESS: [], DONE: [] };
    for (const task of project?.tasks || []) output[task.status].push(task);
    return output;
  }, [project]);

  function openCreateTask() {
    setEditingId(null);
    setTaskForm(emptyTask);
    setTaskModal(true);
  }

  function openEditTask(task) {
    setEditingId(task.id);
    setTaskForm({
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate.slice(0, 10),
      assignedToId: task.assignedTo?.id || ""
    });
    setTaskModal(true);
  }

  async function saveTask(event) {
    event.preventDefault();
    const payload = { ...taskForm, projectId: id, assignedToId: taskForm.assignedToId || null };
    if (editingId) await tasksApi.update(editingId, payload);
    else await tasksApi.create(payload);
    setTaskModal(false);
    await load();
  }

  async function deleteTask(taskId) {
    await tasksApi.remove(taskId);
    await load();
  }

  async function updateStatus(task, status) {
    await tasksApi.status(task.id, status);
    await load();
  }

  async function addMember(event) {
    event.preventDefault();
    await projectsApi.addMember(id, { email: memberEmail });
    setMemberEmail("");
    setMemberModal(false);
    await load();
  }

  async function removeMember(userId) {
    await projectsApi.removeMember(id, userId);
    await load();
  }

  if (error) return <p className="rounded-3xl border border-rose-400/20 bg-rose-500/10 p-4 text-rose-100">{error}</p>;
  if (!project) return <p className="text-cyan-100">Loading project...</p>;

  return (
    <div className="space-y-7">
      <section className="glass rounded-3xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <h1 className="text-3xl font-black text-white">{project.name}</h1>
            <p className="mt-2 max-w-3xl text-slate-300">{project.description}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {isAdmin ? <Button variant="ghost" onClick={() => setMemberModal(true)}><UserPlus size={18} /> Add Member</Button> : null}
            {isAdmin ? <Button onClick={openCreateTask}><Plus size={18} /> New Task</Button> : null}
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          {members.map((member) => (
            <div key={member.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-2">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-cyan-300 text-xs font-black text-slate-950">{member.user.name.slice(0, 2).toUpperCase()}</div>
              <div>
                <p className="text-sm font-semibold text-white">{member.user.name}</p>
                <p className="text-xs text-slate-400">{member.user.email}</p>
              </div>
              {isAdmin && member.user.id !== user.id ? <button className="text-xs font-bold text-rose-200" onClick={() => removeMember(member.user.id)}>Remove</button> : null}
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-3">
        {columns.map((status) => (
          <div key={status} className="min-h-96 rounded-3xl border border-white/10 bg-slate-950/30 p-4 backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-black text-white">{status.replace("_", " ")}</h2>
              <span className="rounded-full bg-cyan-300/10 px-3 py-1 text-xs font-bold text-cyan-100">{grouped[status].length}</span>
            </div>
            <div className="space-y-4">
              {grouped[status].map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  canManage={isAdmin}
                  canUpdateStatus={isAdmin || task.assignedTo?.id === user.id}
                  onEdit={openEditTask}
                  onDelete={deleteTask}
                  onStatus={updateStatus}
                />
              ))}
            </div>
          </div>
        ))}
      </section>

      <Modal open={taskModal} onClose={() => setTaskModal(false)} title={editingId ? "Edit Task" : "Create Task"}>
        <form className="grid gap-4" onSubmit={saveTask}>
          <Input label="Title" value={taskForm.title} onChange={(event) => setTaskForm({ ...taskForm, title: event.target.value })} required />
          <label className="block space-y-2">
            <span className="text-sm font-medium text-cyan-100">Description</span>
            <textarea className="field min-h-28" value={taskForm.description} onChange={(event) => setTaskForm({ ...taskForm, description: event.target.value })} required />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-2">
              <span className="text-sm font-medium text-cyan-100">Priority</span>
              <select className="field" value={taskForm.priority} onChange={(event) => setTaskForm({ ...taskForm, priority: event.target.value })}>
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
              </select>
            </label>
            <label className="block space-y-2">
              <span className="text-sm font-medium text-cyan-100">Status</span>
              <select className="field" value={taskForm.status} onChange={(event) => setTaskForm({ ...taskForm, status: event.target.value })}>
                <option value="TODO">TODO</option>
                <option value="IN_PROGRESS">IN PROGRESS</option>
                <option value="DONE">DONE</option>
              </select>
            </label>
            <Input label="Due date" type="date" value={taskForm.dueDate} onChange={(event) => setTaskForm({ ...taskForm, dueDate: event.target.value })} required />
            <label className="block space-y-2">
              <span className="text-sm font-medium text-cyan-100">Assignee</span>
              <select className="field" value={taskForm.assignedToId} onChange={(event) => setTaskForm({ ...taskForm, assignedToId: event.target.value })}>
                <option value="">Unassigned</option>
                {members.map((member) => <option key={member.user.id} value={member.user.id}>{member.user.name}</option>)}
              </select>
            </label>
          </div>
          <Button>{editingId ? "Save Task" : "Create Task"}</Button>
        </form>
      </Modal>

      <Modal open={memberModal} onClose={() => setMemberModal(false)} title="Add Project Member">
        <form className="space-y-4" onSubmit={addMember}>
          <Input label="Member email" type="email" value={memberEmail} onChange={(event) => setMemberEmail(event.target.value)} required />
          <Button>Add Member</Button>
        </form>
      </Modal>
    </div>
  );
}
