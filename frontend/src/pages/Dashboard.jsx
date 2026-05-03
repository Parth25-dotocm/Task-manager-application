import { CheckCircle2, Clock3, FolderKanban, ListTodo, TimerReset } from "lucide-react";
import { useEffect, useState } from "react";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import StatCard from "../components/StatCard.jsx";
import { dashboardApi } from "../lib/api.js";

const colors = ["#22d3ee", "#60a5fa", "#a78bfa"];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    dashboardApi.get().then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="rounded-3xl border border-rose-400/20 bg-rose-500/10 p-4 text-rose-100">{error}</p>;
  if (!data) return <p className="text-cyan-100">Loading dashboard...</p>;

  const stats = [
    { label: "Total Projects", value: data.stats.totalProjects, icon: FolderKanban, tone: "cyan" },
    { label: "Total Tasks", value: data.stats.totalTasks, icon: ListTodo, tone: "blue" },
    { label: "Pending", value: data.stats.pending, icon: Clock3, tone: "violet" },
    { label: "Completed", value: data.stats.completed, icon: CheckCircle2, tone: "green" },
    { label: "Overdue", value: data.stats.overdue, icon: TimerReset, tone: "rose" }
  ];

  return (
    <div className="space-y-8">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
      </section>
      <section className="grid gap-6 xl:grid-cols-2">
        <div className="glass rounded-3xl p-5">
          <h2 className="mb-5 text-lg font-bold text-white">Task Status</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.statusCounts}>
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" allowDecimals={false} />
                <Tooltip contentStyle={{ background: "#020617", border: "1px solid rgba(255,255,255,.12)", borderRadius: 16 }} />
                <Bar dataKey="value" radius={[12, 12, 0, 0]} fill="#22d3ee" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="glass rounded-3xl p-5">
          <h2 className="mb-5 text-lg font-bold text-white">Priority Mix</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.charts.priorityCounts} dataKey="value" nameKey="name" outerRadius={100} label>
                  {data.charts.priorityCounts.map((entry, index) => <Cell key={entry.name} fill={colors[index]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "#020617", border: "1px solid rgba(255,255,255,.12)", borderRadius: 16 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
      <section className="grid gap-6 xl:grid-cols-2">
        <TaskList title="Recent Tasks" tasks={data.recentTasks} />
        <TaskList title="My Tasks" tasks={data.myTasks} />
      </section>
    </div>
  );
}

function TaskList({ title, tasks }) {
  return (
    <div className="glass rounded-3xl p-5">
      <h2 className="mb-4 text-lg font-bold text-white">{title}</h2>
      <div className="space-y-3">
        {tasks.length ? tasks.map((task) => (
          <div key={task.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-white">{task.title}</p>
                <p className="text-sm text-slate-400">{task.project?.name}</p>
              </div>
              <span className="rounded-full bg-cyan-300/10 px-3 py-1 text-xs font-bold text-cyan-100">{task.status.replace("_", " ")}</span>
            </div>
          </div>
        )) : <p className="text-sm text-slate-400">No tasks yet.</p>}
      </div>
    </div>
  );
}
