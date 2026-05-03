import { motion } from "framer-motion";

export default function StatCard({ icon: Icon, label, value, tone = "cyan" }) {
  const tones = {
    cyan: "from-cyan-300/25 to-blue-500/10 text-cyan-200",
    blue: "from-blue-300/25 to-indigo-500/10 text-blue-200",
    violet: "from-violet-300/25 to-fuchsia-500/10 text-violet-200",
    green: "from-emerald-300/25 to-cyan-500/10 text-emerald-200",
    rose: "from-rose-300/25 to-orange-500/10 text-rose-200"
  };

  return (
    <motion.div whileHover={{ y: -8, rotateX: 4, rotateY: -4 }} className="glass glass-hover rounded-3xl p-5">
      <div className={`mb-5 inline-flex rounded-2xl bg-gradient-to-br p-3 ${tones[tone]}`}>
        <Icon size={24} />
      </div>
      <p className="text-sm text-slate-300">{label}</p>
      <p className="mt-1 text-3xl font-black text-white">{value}</p>
    </motion.div>
  );
}
