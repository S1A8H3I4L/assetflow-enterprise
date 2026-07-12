export default function KpiCard({ label, value, accent = 'violet', icon: Icon }) {
  const accents = {
    violet: 'bg-violet-light',
    coral: 'bg-coral-light',
    teal: 'bg-teal-light',
    white: 'bg-white',
  };
  return (
    <div className={`brut-card p-5 ${accents[accent] || accents.violet}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-heading font-bold uppercase tracking-wider text-ink/60">{label}</span>
        {Icon && <Icon size={18} strokeWidth={2.5} />}
      </div>
      <div className="font-display text-4xl">{value}</div>
    </div>
  );
}
