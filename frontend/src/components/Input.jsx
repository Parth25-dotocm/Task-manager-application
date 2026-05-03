export default function Input({ label, error, icon: _Icon, ...props }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-cyan-100">{label}</span>
      <input className="field" {...props} />
      {error ? <span className="text-xs text-rose-300">{error}</span> : null}
    </label>
  );
}
