import { motion } from "framer-motion";
import { Rocket } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Button from "../components/Button.jsx";
import Input from "../components/Input.jsx";
import { useAuth } from "../state/AuthContext.jsx";

export default function Signup() {
  const { signup, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await signup(form);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden p-4">
      <motion.div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(34,211,238,.2),transparent_34%),radial-gradient(circle_at_78%_18%,rgba(124,58,237,.28),transparent_36%)]" animate={{ scale: [1, 1.05, 1], opacity: [0.8, 1, 0.8] }} transition={{ duration: 9, repeat: Infinity }} />
      <motion.form onSubmit={submit} className="glass relative w-full max-w-md rounded-3xl p-7" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-cyan-300 text-slate-950 shadow-glow">
            <Rocket />
          </div>
          <h1 className="text-3xl font-black text-white">Create Workspace</h1>
          <p className="mt-2 text-sm text-slate-300">Join projects, own tasks, and ship together.</p>
        </div>
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          <Input label="Email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          <Input label="Password" type="password" minLength={8} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
        </div>
        {error ? <p className="mt-4 rounded-2xl border border-rose-400/20 bg-rose-500/10 p-3 text-sm text-rose-200">{error}</p> : null}
        <Button className="mt-6 w-full" disabled={loading}>{loading ? "Creating..." : "Signup"}</Button>
        <p className="mt-5 text-center text-sm text-slate-300">
          Already have access? <Link className="font-bold text-cyan-200" to="/login">Login</Link>
        </p>
      </motion.form>
    </div>
  );
}
