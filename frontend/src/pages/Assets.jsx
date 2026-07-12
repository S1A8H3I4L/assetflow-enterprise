import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import Layout from '../components/Layout';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Assets() {
  const { user } = useAuth();
  const canRegister = ['ADMIN', 'ASSET_MANAGER'].includes(user?.role);

  const [assets, setAssets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const [form, setForm] = useState({
    name: '', categoryId: '', serialNumber: '', acquisitionDate: '', acquisitionCost: '',
    condition: 'Good', location: '', isBookable: false,
  });

  function load() {
    api.get('/assets', { params: { search, status, category } }).then(({ data }) => setAssets(data));
  }

  useEffect(load, [search, status, category]);
  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data));
  }, []);

  async function submit(e) {
    e.preventDefault();
    await api.post('/assets', form);
    setOpen(false);
    setForm({ name: '', categoryId: '', serialNumber: '', acquisitionDate: '', acquisitionCost: '', condition: 'Good', location: '', isBookable: false });
    load();
  }

  return (
    <Layout
      title="Assets"
      subtitle="Register and search the central asset directory."
      actions={canRegister && <button onClick={() => setOpen(true)} className="brut-btn-primary">+ Register Asset</button>}
    >
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[240px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by tag, name, or serial…"
            className="brut-input pl-9"
          />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="brut-input w-48">
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="brut-input w-48">
          <option value="">All Status</option>
          {['AVAILABLE', 'ALLOCATED', 'RESERVED', 'MAINTENANCE', 'LOST', 'RETIRED', 'DISPOSED'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {assets.length === 0 ? (
        <EmptyState title="No assets found" subtitle="Try adjusting filters, or register a new asset." />
      ) : (
        <div className="brut-card bg-white overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-3 border-ink text-left font-heading uppercase text-xs">
                <th className="p-3">Tag</th>
                <th className="p-3">Name</th>
                <th className="p-3">Category</th>
                <th className="p-3">Status</th>
                <th className="p-3">Location</th>
                <th className="p-3">Holder</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-ink/10">
              {assets.map((a) => (
                <tr key={a.id} className="hover:bg-bone/60 cursor-pointer" onClick={() => setSelected(a)}>
                  <td className="p-3 brut-tag">{a.tag}</td>
                  <td className="p-3 font-semibold">{a.name}</td>
                  <td className="p-3 text-ink/60">{a.category?.name}</td>
                  <td className="p-3"><Badge status={a.status} /></td>
                  <td className="p-3 text-ink/60">{a.location || '—'}</td>
                  <td className="p-3 text-ink/60">{a.allocations?.[0]?.employee?.name || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Register Asset">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">Name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="brut-input" />
          </div>
          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">Category</label>
            <select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="brut-input">
              <option value="">Select category…</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-heading font-bold uppercase mb-1.5">Serial Number</label>
              <input value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} className="brut-input" />
            </div>
            <div>
              <label className="block text-xs font-heading font-bold uppercase mb-1.5">Condition</label>
              <input value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} className="brut-input" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-heading font-bold uppercase mb-1.5">Acquisition Date</label>
              <input type="date" value={form.acquisitionDate} onChange={(e) => setForm({ ...form, acquisitionDate: e.target.value })} className="brut-input" />
            </div>
            <div>
              <label className="block text-xs font-heading font-bold uppercase mb-1.5">Acquisition Cost</label>
              <input type="number" value={form.acquisitionCost} onChange={(e) => setForm({ ...form, acquisitionCost: e.target.value })} className="brut-input" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-heading font-bold uppercase mb-1.5">Location</label>
            <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="brut-input" />
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.isBookable} onChange={(e) => setForm({ ...form, isBookable: e.target.checked })} className="w-4 h-4 border-2 border-ink" />
            Shared / bookable resource
          </label>
          <button type="submit" className="brut-btn-primary w-full">Register Asset</button>
        </form>
      </Modal>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.tag} width="max-w-2xl">
        {selected && <AssetDetail id={selected.id} />}
      </Modal>
    </Layout>
  );
}

function AssetDetail({ id }) {
  const [asset, setAsset] = useState(null);

  useEffect(() => {
    api.get(`/assets/${id}`).then(({ data }) => setAsset(data));
  }, [id]);

  if (!asset) return <div className="text-ink/50">Loading…</div>;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-display text-xl">{asset.name}</div>
          <div className="text-ink/50 text-sm">{asset.category?.name} · {asset.location || 'No location set'}</div>
        </div>
        <Badge status={asset.status} />
      </div>

      <div>
        <div className="font-heading font-bold uppercase text-xs mb-2">Allocation History</div>
        {asset.allocations?.length ? (
          <div className="space-y-1.5">
            {asset.allocations.map((a) => (
              <div key={a.id} className="border-2 border-ink px-3 py-2 text-sm flex justify-between">
                <span>{a.employee?.name}</span>
                <span className="text-ink/50">{new Date(a.allocatedDate).toLocaleDateString()} — {a.status}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-ink/40 text-sm">No allocation history.</p>
        )}
      </div>

      <div>
        <div className="font-heading font-bold uppercase text-xs mb-2">Maintenance History</div>
        {asset.maintenanceRequests?.length ? (
          <div className="space-y-1.5">
            {asset.maintenanceRequests.map((m) => (
              <div key={m.id} className="border-2 border-ink px-3 py-2 text-sm flex justify-between">
                <span>{m.issueDescription}</span>
                <Badge status={m.status} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-ink/40 text-sm">No maintenance history.</p>
        )}
      </div>
    </div>
  );
}
