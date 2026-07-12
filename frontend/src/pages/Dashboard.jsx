import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Boxes, Users, Wrench, CalendarClock, ArrowLeftRight, Clock3 } from 'lucide-react';
import Layout from '../components/Layout';
import EmptyState from '../components/EmptyState';
import api from '../api/axios';

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard').then(({ data }) => setData(data)).finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Dashboard" subtitle="Today's operational snapshot across assets, bookings and requests.">
      {loading ? (
        <div className="text-ink/50 font-heading uppercase">Loading…</div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <KpiCard label="Available" value={data.kpis.available} accent="teal" icon={Boxes} />
            <KpiCard label="Allocated" value={data.kpis.allocated} accent="violet" icon={Users} />
            <KpiCard label="Maintenance" value={data.kpis.maintenanceToday} accent="coral" icon={Wrench} />
            <KpiCard label="Active Bookings" value={data.kpis.activeBookings} accent="violet" icon={CalendarClock} />
            <KpiCard label="Pending Transfers" value={data.kpis.pendingTransfers} accent="white" icon={ArrowLeftRight} />
            <KpiCard label="Upcoming Returns" value={data.kpis.upcomingReturns} accent="white" icon={Clock3} />
          </div>

          {data.overdue?.length > 0 && (
            <div className="brut-card bg-coral-light p-5">
              <div className="font-heading font-bold uppercase text-coral-dark mb-3">
                {data.overdue.length} asset{data.overdue.length > 1 ? 's' : ''} overdue for return — flagged for follow-up
              </div>
              <div className="space-y-2">
                {data.overdue.map((a) => (
                  <div key={a.id} className="flex items-center justify-between bg-white border-2 border-ink px-3 py-2 text-sm">
                    <span className="font-mono font-bold">{a.asset.tag}</span>
                    <span>{a.asset.name}</span>
                    <span className="text-ink/60">held by {a.employee.name}</span>
                    <span className="text-coral-dark font-semibold">
                      due {new Date(a.expectedReturnDate).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button onClick={() => navigate('/assets')} className="brut-btn-primary">+ Register Asset</button>
            <button onClick={() => navigate('/booking')} className="brut-btn-secondary">Book Resource</button>
            <button onClick={() => navigate('/maintenance')} className="brut-btn-secondary">Raise Request</button>
          </div>

          <div>
            <h2 className="font-heading font-bold uppercase text-lg mb-3">Recent Activity</h2>
            {data.recentActivity?.length ? (
              <div className="brut-card bg-white divide-y-2 divide-ink/10">
                {data.recentActivity.map((log) => (
                  <div key={log.id} className="px-4 py-3 flex items-center justify-between text-sm">
                    <span>
                      <span className="font-semibold">{log.user?.name || 'System'}</span> — {log.details || log.action}
                    </span>
                    <span className="text-ink/40 text-xs font-mono">{new Date(log.createdAt).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="No activity yet" subtitle="Actions across the platform will show up here." />
            )}
          </div>
        </div>
      )}
    </Layout>
  );
}

function KpiCard({ label, value, accent, icon: Icon }) {
  const accents = { violet: 'bg-violet-light', coral: 'bg-coral-light', teal: 'bg-teal-light', white: 'bg-white' };
  return (
    <div className={`brut-card p-4 ${accents[accent]}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-heading font-bold uppercase tracking-wide text-ink/60">{label}</span>
        <Icon size={16} strokeWidth={2.5} />
      </div>
      <div className="font-display text-3xl">{value}</div>
    </div>
  );
}
