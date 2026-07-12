export default function EmptyState({ title, subtitle }) {
  return (
    <div className="brut-card bg-white p-10 text-center">
      <div className="font-display text-xl uppercase mb-1">{title}</div>
      {subtitle && <p className="text-ink/50 text-sm">{subtitle}</p>}
    </div>
  );
}
