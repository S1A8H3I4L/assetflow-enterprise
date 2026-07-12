const palettes = {
  AVAILABLE: 'bg-teal-light text-teal-dark',
  ACTIVE: 'bg-teal-light text-teal-dark',
  VERIFIED: 'bg-teal-light text-teal-dark',
  UPCOMING: 'bg-violet-light text-violet-dark',
  ONGOING: 'bg-violet-light text-violet-dark',
  APPROVED: 'bg-teal-light text-teal-dark',
  RESOLVED: 'bg-teal-light text-teal-dark',
  ALLOCATED: 'bg-violet-light text-violet-dark',
  RESERVED: 'bg-violet-light text-violet-dark',
  TECHNICIAN_ASSIGNED: 'bg-violet-light text-violet-dark',
  IN_PROGRESS: 'bg-violet-light text-violet-dark',
  PENDING: 'bg-coral-light text-coral-dark',
  MISSING: 'bg-coral-light text-coral-dark',
  DAMAGED: 'bg-coral-light text-coral-dark',
  REJECTED: 'bg-coral-light text-coral-dark',
  OVERDUE: 'bg-coral-light text-coral-dark',
  CANCELLED: 'bg-coral-light text-coral-dark',
  LOST: 'bg-coral-light text-coral-dark',
  MAINTENANCE: 'bg-coral-light text-coral-dark',
  INACTIVE: 'bg-ink/10 text-ink/60',
  RETURNED: 'bg-ink/10 text-ink/60',
  RETIRED: 'bg-ink/10 text-ink/60',
  DISPOSED: 'bg-ink/10 text-ink/60',
  COMPLETED: 'bg-ink/10 text-ink/60',
};

export default function Badge({ status, children }) {
  const cls = palettes[status] || 'bg-ink/10 text-ink/70';
  return <span className={`brut-badge border-ink ${cls}`}>{children || status?.replace(/_/g, ' ')}</span>;
}
