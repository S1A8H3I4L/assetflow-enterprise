import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import EmptyState from '../components/EmptyState';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const FILTERS = ['All', 'Alerts', 'Approvals', 'Bookings'];

const typeGroup = {
  ASSET_ASSIGNED: 'Alerts',
  OVERDUE: 'Alerts',
  AUDIT_DISCREPANCY: 'Alerts',
  ROLE_CHANGED: 'Alerts',
  MAINTENANCE_APPROVED: 'Approvals',
  MAINTENANCE_REJECTED: 'Approvals',
  TRANSFER_APPROVED: 'Approvals',
  TRANSFER_REJECTED: 'Approvals',
  AUDIT_ASSIGNED: 'Approvals',
  BOOKING_CONFIRMED: 'Bookings',
};

export default function Notifications() {
  const { user } = useAuth();
  const canViewLog = ['ADMIN', 'ASSET_MANAGER'].includes(user?.role);
  const [filter, setFilter] = useState('All');
  const [notifications, setNotifications] = useState([]);
  const [log, setLog] = useState([]);
  const [showLog, setShowLog] = useState(false);

  useEffect(() => {
    api.get('/notifications').then(({ data }) => setNotifications(data));
  }, []);

  useEffect(() => {
    if (showLog && canViewLog) {
      api.get('/notifications/activity-log').then(({ data }) => setLog(data));
    }
  }, [showLog]);

  async function markRead(id) {
    await api.patch(`/notifications/${id}/read`);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  }

  const filtered = notifications.filter((n) => filter === 'All' || typeGroup[n.type] === filter);

  return (
    <Layout
      title="Activity Logs & Notifications"
      subtitle="Keep every role informed without digging for updates."
      actions={canViewLog && (
        <button onClick={() => setShowLog(!showLog)} className="brut-btn-secondary">
          {showLog ? 'Show My Notifications' : 'View Full Activity Log'}
        </button>
      )}
    >
      {!showLog && (
        <div className="flex gap-2 mb-6 flex-wrap">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`brut-btn ${filter === f ? 'bg-violet text-white' : 'bg-white text-ink'}`}>
              {f}
            </button>
          ))}
        </div>
      )}

      {showLog ? (
        log.length === 0 ? <EmptyState title="No activity recorded yet" /> : (
          <div className="brut-card bg-white divide-y-2 divide-ink/10">
            {log.map((l) => (
              <div key={l.id} className="px-4 py-3 flex items-center justify-between text-sm">
                <span><span className="font-semibold">{l.user?.name || 'System'}</span> — {l.details || l.action}</span>
                <span className="text-ink/40 text-xs font-mono">{new Date(l.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )
      ) : filtered.length === 0 ? (
        <EmptyState title="You're all caught up" subtitle="New notifications will appear here." />
      ) : (
        <div className="brut-card bg-white divide-y-2 divide-ink/10">
          {filtered.map((n) => (
            <div key={n.id} onClick={() => !n.isRead && markRead(n.id)} className={`px-4 py-3 flex items-center justify-between text-sm cursor-pointer ${!n.isRead ? 'bg-violet-light/40' : ''}`}>
              <span className="flex items-center gap-3">
                <span className={`w-2.5 h-2.5 border-2 border-ink ${n.isRead ? 'bg-white' : 'bg-coral'}`} />
                {n.message}
              </span>
              <span className="text-ink/40 text-xs font-mono">{new Date(n.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
