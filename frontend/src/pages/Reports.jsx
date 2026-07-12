import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import EmptyState from '../components/EmptyState';
import api from '../api/axios';

export default function Reports() {
  const [utilization, setUtilization] = useState([]);
  const [maintenanceFreq, setMaintenanceFreq] = useState([]);
  const [mostUsedIdle, setMostUsedIdle] = useState({ mostUsed: [], idle: [] });
  const [retirement, setRetirement] = useState({ nearingRetirement: [] });
  const [heatmap, setHeatmap] = useState([]);

  useEffect(() => {
    api.get('/reports/utilization-by-department').then(({ data }) => setUtilization(data));
    api.get('/reports/maintenance-frequency').then(({ data }) => setMaintenanceFreq(data));
    api.get('/reports/most-used-idle').then(({ data }) => setMostUsedIdle(data));
    api.get('/reports/due-for-maintenance-or-retirement').then(({ data }) => setRetirement(data));
    api.get('/reports/booking-heatmap').then(({ data }) => {
  console.log(JSON.stringify(data, null, 2));
  setHeatmap(data);
});
  }, []);

  const maxUtil = Math.max(1, ...utilization.map((u) => u.activeAllocations));
  const maxHeat = Math.max(1, ...heatmap.map((h) => h.count));

  function exportReport() {
    const payload = { utilization, maintenanceFreq, mostUsedIdle, retirement, generatedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'assetflow-report.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Layout
      title="Reports & Analytics"
      subtitle="Utilization, maintenance frequency, most-used / idle assets, and booking heatmap."
      actions={<button onClick={exportReport} className="brut-btn-danger">Export Report</button>}
    >
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="brut-card bg-white p-5">
          <h2 className="font-heading font-bold uppercase mb-4">Utilization by Department</h2>
          {utilization.length === 0 ? <EmptyState title="No data yet" /> : (
            <div className="flex items-end gap-4 h-40">
              {utilization.map((u) => (
                <div key={u.department} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full bg-violet border-3 border-ink" style={{ height: `${(u.activeAllocations / maxUtil) * 100}%`, minHeight: 4 }} />
                  <span className="text-[10px] font-heading font-bold uppercase text-center">{u.department}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="brut-card bg-white p-5">
          <h2 className="font-heading font-bold uppercase mb-4">Maintenance Frequency by Category</h2>
          {maintenanceFreq.length === 0 ? <EmptyState title="No data yet" /> : (
            <div className="space-y-3">
              {maintenanceFreq.map((m) => (
                <div key={m.category} className="flex items-center gap-3">
                  <span className="w-28 text-xs font-semibold">{m.category}</span>
                  <div className="flex-1 bg-coral-light border-2 border-ink h-5" style={{ width: `${Math.min(100, m.count * 15)}%` }} />
                  <span className="text-xs font-mono">{m.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="brut-card bg-white p-5">
          <h2 className="font-heading font-bold uppercase mb-4">Most Used Assets</h2>
          {mostUsedIdle.mostUsed.length === 0 ? <EmptyState title="No bookable assets tracked" /> : (
            <div className="space-y-2 text-sm">
              {mostUsedIdle.mostUsed.map((a) => (
                <div key={a.id} className="flex justify-between border-b border-ink/10 pb-2">
                  <span>{a.name} ({a.tag})</span>
                  <span className="font-mono">{a.bookingCount} uses</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="brut-card bg-white p-5">
          <h2 className="font-heading font-bold uppercase mb-4">Idle Assets</h2>
          {mostUsedIdle.idle.length === 0 ? <EmptyState title="Nothing idle right now" /> : (
            <div className="space-y-2 text-sm">
              {mostUsedIdle.idle.map((a) => (
                <div key={a.id} className="flex justify-between border-b border-ink/10 pb-2">
                  <span>{a.name} ({a.tag})</span>
                  <span className="text-coral-dark font-semibold">unused</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="brut-card bg-white p-5">
          <h2 className="font-heading font-bold uppercase mb-4">Nearing Retirement (4+ yrs)</h2>
          {retirement.nearingRetirement.length === 0 ? <EmptyState title="Nothing due yet" /> : (
            <div className="space-y-2 text-sm">
              {retirement.nearingRetirement.map((a) => (
                <div key={a.id} className="flex justify-between border-b border-ink/10 pb-2">
                  <span>{a.name} ({a.tag})</span>
                  <span className="text-ink/50">{new Date(a.acquisitionDate).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="brut-card bg-white p-5">
          <h2 className="font-heading font-bold uppercase mb-4">Booking Heatmap (by hour)</h2>
          <div className="flex items-end gap-1 h-32">
            {heatmap.map((h) => (
              <div key={h.hour} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full bg-teal border-2 border-ink" style={{ height: `${(h.count / maxHeat) * 100}%`, minHeight: 2 }} />
                {h.hour % 3 === 0 && <span className="text-[9px] font-mono text-ink/40">{h.hour}</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
