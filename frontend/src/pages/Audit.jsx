import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Audit() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [cycles, setCycles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [assets, setAssets] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(null);

  const [form, setForm] = useState({
    name: '', scopeDepartmentId: '', startDate: '', endDate: '', auditorIds: [], assetIds: [],
  });

  function load() {
    api.get('/audits').then(({ data }) => {
      setCycles(data);
      if (active) setActive(data.find((c) => c.id === active.id) || null);
    });
  }
  useEffect(load, []);
  useEffect(() => {
    api.get('/departments').then(({ data }) => setDepartments(data));
    api.get('/employees').then(({ data }) => setEmployees(data));
    api.get('/assets').then(({ data }) => setAssets(data));
  }, []);

  async function submit(e) {
    e.preventDefault();
    await api.post('/audits', form);
    setOpen(false);
    setForm({ name: '', scopeDepartmentId: '', startDate: '', endDate: '', auditorIds: [], assetIds: [] });
    load();
  }

  async function mark(itemId, verification) {
    await api.patch(`/audits/items/${itemId}`, { verification });
    load();
  }

  async function closeCycle(id) {
    await api.patch(`/audits/${id}/close`);
    load();
  }

  const flaggedCount = active?.items.filter((i) => i.verification === 'MISSING' || i.verification === 'DAMAGED').length || 0;

  return (
    <Layout
      title="Asset Audit"
      subtitle="Structured audit cycles with assigned auditors and auto-generated discrepancy reports."
      actions={isAdmin && <button onClick={() => setOpen(true)} className="brut-btn-primary">+ New Audit Cycle</button>}
    >
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="space-y-3">
          {cycles.length === 0 ? (
            <EmptyState title="No audit cycles yet" />
          ) : (
            cycles.map((c) => (
              <button
                key={c.id}
                onClick={() => setActive(c)}
                className={`brut-card w-full text-left p-4 ${active?.id === c.id ? 'bg-violet-light' : 'bg-white'}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-heading font-bold">{c.name}</span>
                  <Badge status={c.status} />
                </div>
                <div className="text-xs text-ink/50">
                  {c.scopeDepartment?.name || 'All departments'} · {new Date(c.startDate).toLocaleDateString()} – {new Date(c.endDate).toLocaleDateString()}
                </div>
                <div className="text-xs text-ink/50 mt-1">
                  Auditors: {c.assignments.map((a) => a.auditor.name).join(', ') || '—'}
                </div>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-2">
          {active ? (
            <div className="brut-card bg-white p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="font-display text-xl">{active.name}</div>
                  <div className="text-ink/50 text-sm">Auditors: {active.assignments.map((a) => a.auditor.name).join(', ')}</div>
                </div>
                {active.status === 'OPEN' && isAdmin && (
                  <button onClick={() => closeCycle(active.id)} className="brut-btn-danger">Close Audit Cycle</button>
                )}
              </div>

              <div className="brut-card bg-white overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-3 border-ink text-left font-heading uppercase text-xs">
                      <th className="p-3">Asset</th>
                      <th className="p-3">Expected Location</th>
                      <th className="p-3">Verification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-2 divide-ink/10">
                    {active.items.map((item) => (
                      <tr key={item.id}>
                        <td className="p-3">{item.asset.tag} {item.asset.name}</td>
                        <td className="p-3 text-ink/60">{item.asset.location || '—'}</td>
                        <td className="p-3">
                          {active.status === 'OPEN' ? (
                            <select
                              value={item.verification}
                              onChange={(e) => mark(item.id, e.target.value)}
                              className="brut-input !py-1 !text-xs w-40"
                            >
                              {['PENDING', 'VERIFIED', 'MISSING', 'DAMAGED'].map((v) => <option key={v} value={v}>{v}</option>)}
                            </select>
                          ) : (
                            <Badge status={item.verification} />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {flaggedCount > 0 && (
                <div className="brut-card bg-coral-light p-3 mt-4 text-sm font-semibold">
                  {flaggedCount} asset{flaggedCount > 1 ? 's' : ''} flagged — discrepancy report generated automatically
                </div>
              )}
            </div>
          ) : (
            <EmptyState title="Select an audit cycle" subtitle="Pick a cycle from the left to review the checklist." />
          )}
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="New Audit Cycle" width="max-w-2xl">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">Name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Q3 audit: Engineering dept" className="brut-input" />
          </div>
          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">Scope Department</label>
            <select value={form.scopeDepartmentId} onChange={(e) => setForm({ ...form, scopeDepartmentId: e.target.value })} className="brut-input">
              <option value="">All departments</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-heading font-bold uppercase mb-1.5">Start Date</label>
              <input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="brut-input" />
            </div>
            <div>
              <label className="block text-xs font-heading font-bold uppercase mb-1.5">End Date</label>
              <input type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="brut-input" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">Auditors</label>
            <select multiple value={form.auditorIds} onChange={(e) => setForm({ ...form, auditorIds: [...e.target.selectedOptions].map((o) => o.value) })} className="brut-input h-28">
              {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">Assets in scope</label>
            <select multiple value={form.assetIds} onChange={(e) => setForm({ ...form, assetIds: [...e.target.selectedOptions].map((o) => o.value) })} className="brut-input h-28">
              {assets.map((a) => <option key={a.id} value={a.id}>{a.tag} — {a.name}</option>)}
            </select>
          </div>
          <button type="submit" className="brut-btn-primary w-full">Create Audit Cycle</button>
        </form>
      </Modal>
    </Layout>
  );
}
