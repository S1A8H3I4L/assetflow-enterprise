import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const COLUMNS = [
  { key: 'PENDING', label: 'Pending' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'TECHNICIAN_ASSIGNED', label: 'Technician Assigned' },
  { key: 'IN_PROGRESS', label: 'In Progress' },
  { key: 'RESOLVED', label: 'Resolved' },
];

export default function Maintenance() {
  const { user } = useAuth();
  const canManage = ['ADMIN', 'ASSET_MANAGER'].includes(user?.role);

  const [requests, setRequests] = useState([]);
  const [assets, setAssets] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ assetId: '', issueDescription: '', priority: 'MEDIUM' });
  const [technicianModal, setTechnicianModal] = useState(null);
  const [technicianName, setTechnicianName] = useState('');

  function load() {
    api.get('/maintenance').then(({ data }) => setRequests(data));
  }
  useEffect(load, []);
  useEffect(() => { api.get('/assets').then(({ data }) => setAssets(data)); }, []);

  async function submit(e) {
    e.preventDefault();
    await api.post('/maintenance', form);
    setOpen(false);
    setForm({ assetId: '', issueDescription: '', priority: 'MEDIUM' });
    load();
  }

  async function decide(id, decision) {
    await api.patch(`/maintenance/${id}/decision`, { decision });
    load();
  }

  async function assignTech(e) {
    e.preventDefault();
    await api.patch(`/maintenance/${technicianModal.id}/assign-technician`, { technicianName });
    setTechnicianModal(null);
    setTechnicianName('');
    load();
  }

  async function progress(id) {
    await api.patch(`/maintenance/${id}/progress`);
    load();
  }

  async function resolve(id) {
    await api.patch(`/maintenance/${id}/resolve`);
    load();
  }

  return (
    <Layout
      title="Maintenance"
      subtitle="Approval workflow as a kanban board. Approving moves the asset to Under Maintenance; resolving returns it to Available."
      actions={<button onClick={() => setOpen(true)} className="brut-btn-primary">Raise Request</button>}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {COLUMNS.map((col) => (
          <div key={col.key}>
            <div className="font-heading font-bold uppercase text-xs mb-3 border-b-3 border-ink pb-2">{col.label}</div>
            <div className="space-y-3">
              {requests.filter((r) => r.status === col.key).map((r) => (
                <div key={r.id} className={`brut-card p-3 text-sm ${col.key === 'RESOLVED' ? 'bg-teal-light' : 'bg-white'}`}>
                  <div className="brut-tag mb-1">{r.asset?.tag}</div>
                  <div className="font-semibold mb-1">{r.issueDescription}</div>
                  <div className="text-[10px] text-ink/50 uppercase font-heading font-bold mb-2">{r.priority} priority</div>
                  {r.technicianName && <div className="text-xs text-ink/60 mb-2">tech: {r.technicianName}</div>}

                  {canManage && col.key === 'PENDING' && (
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => decide(r.id, 'APPROVED')} className="brut-btn-teal !py-1 !px-2 text-[10px]">Approve</button>
                      <button onClick={() => decide(r.id, 'REJECTED')} className="brut-btn-danger !py-1 !px-2 text-[10px]">Reject</button>
                    </div>
                  )}
                  {canManage && col.key === 'APPROVED' && (
                    <button onClick={() => setTechnicianModal(r)} className="brut-btn-secondary !py-1 !px-2 text-[10px] w-full">Assign Technician</button>
                  )}
                  {canManage && col.key === 'TECHNICIAN_ASSIGNED' && (
                    <button onClick={() => progress(r.id)} className="brut-btn-secondary !py-1 !px-2 text-[10px] w-full">Start Work</button>
                  )}
                  {canManage && col.key === 'IN_PROGRESS' && (
                    <button onClick={() => resolve(r.id)} className="brut-btn-teal !py-1 !px-2 text-[10px] w-full">Mark Resolved</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Raise Maintenance Request">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">Asset</label>
            <select required value={form.assetId} onChange={(e) => setForm({ ...form, assetId: e.target.value })} className="brut-input">
              <option value="">Select asset…</option>
              {assets.map((a) => <option key={a.id} value={a.id}>{a.tag} — {a.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">Issue Description</label>
            <textarea required value={form.issueDescription} onChange={(e) => setForm({ ...form, issueDescription: e.target.value })} className="brut-input" rows={3} />
          </div>
          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">Priority</label>
            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="brut-input">
              {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <button type="submit" className="brut-btn-primary w-full">Submit Request</button>
        </form>
      </Modal>

      <Modal open={!!technicianModal} onClose={() => setTechnicianModal(null)} title="Assign Technician">
        <form onSubmit={assignTech} className="space-y-4">
          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">Technician name</label>
            <input required value={technicianName} onChange={(e) => setTechnicianName(e.target.value)} className="brut-input" />
          </div>
          <button type="submit" className="brut-btn-primary w-full">Assign</button>
        </form>
      </Modal>
    </Layout>
  );
}
