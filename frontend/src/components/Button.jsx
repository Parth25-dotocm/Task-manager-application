export default function Button({ children, variant = "primary", className = "", ...props }) {
  const variants = {
    primary: "bg-cyan-400 text-slate-950 shadow-glow hover:bg-cyan-300",
    ghost: "border border-white/10 bg-white/5 text-cyan-50 hover:border-cyan-300/40 hover:bg-cyan-300/10",
    danger: "border border-rose-400/30 bg-rose-500/15 text-rose-100 hover:bg-rose-500/25"
  };

  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold transition duration-300 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
