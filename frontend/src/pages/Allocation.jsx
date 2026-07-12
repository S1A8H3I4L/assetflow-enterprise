import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Allocation() {
  const { user } = useAuth();
  const canApprove = ['ADMIN', 'ASSET_MANAGER', 'DEPARTMENT_HEAD'].includes(user?.role);

  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [assetId, setAssetId] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [expectedReturnDate, setExpectedReturnDate] = useState('');
  const [conflict, setConflict] = useState(null);
  const [transferTo, setTransferTo] = useState('');
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState('');
  const [transfers, setTransfers] = useState([]);
  const [assetDetail, setAssetDetail] = useState(null);

  function loadLists() {
    api.get('/assets').then(({ data }) => setAssets(data));
    api.get('/employees').then(({ data }) => setEmployees(data));
    api.get('/allocations/transfers').then(({ data }) => setTransfers(data));
  }
  useEffect(loadLists, []);

  useEffect(() => {
    setConflict(null);
    setMessage('');
    if (!assetId) return setAssetDetail(null);
    api.get(`/assets/${assetId}`).then(({ data }) => setAssetDetail(data));
  }, [assetId]);

  async function handleAllocate(e) {
    e.preventDefault();
    setMessage('');
    setConflict(null);
    try {
      await api.post('/allocations', { assetId, employeeId, expectedReturnDate: expectedReturnDate || null });
      setMessage('Asset allocated successfully.');
      setEmployeeId('');
      loadLists();
    } catch (err) {
      if (err.response?.status === 409) {
        setConflict(err.response.data.currentHolder || 'another employee');
      } else {
        setMessage(err.response?.data?.message || 'Could not allocate asset');
      }
    }
  }

  async function submitTransfer(e) {
    e.preventDefault();
    await api.post('/allocations/transfer', { assetId, toEmployeeId: transferTo, reason });
    setMessage('Transfer request submitted for approval.');
    setTransferTo('');
    setReason('');
    loadLists();
  }

  async function resolve(id, decision) {
    await api.patch(`/allocations/transfers/${id}`, { decision });
    loadLists();
  }

  return (
    <Layout title="Allocation & Transfer" subtitle="Assign assets to employees. Double-allocation is blocked automatically.">
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="brut-card bg-white p-5">
          <h2 className="font-heading font-bold uppercase mb-4">Allocate an Asset</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-heading font-bold uppercase mb-1.5">Asset</label>
              <select value={assetId} onChange={(e) => setAssetId(e.target.value)} className="brut-input">
                <option value="">Select asset…</option>
                {assets.map((a) => <option key={a.id} value={a.id}>{a.tag} — {a.name}</option>)}
              </select>
            </div>

            {conflict && (
              <div className="brut-card bg-coral-light p-4 text-sm">
                <div className="font-heading font-bold uppercase text-coral-dark mb-1">
                  Already Allocated to {conflict}
                </div>
                <p className="text-ink/70 mb-3">Direct re-allocation is blocked — submit a transfer request below.</p>
              </div>
            )}

            {message && !conflict && (
              <div className="brut-card bg-teal-light p-3 text-sm font-semibold">{message}</div>
            )}

            {!conflict && (
              <form onSubmit={handleAllocate} className="space-y-4">
                <div>
                  <label className="block text-xs font-heading font-bold uppercase mb-1.5">Employee</label>
                  <select required value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className="brut-input">
                    <option value="">Select employee…</option>
                    {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-heading font-bold uppercase mb-1.5">Expected Return Date (optional)</label>
                  <input type="date" value={expectedReturnDate} onChange={(e) => setExpectedReturnDate(e.target.value)} className="brut-input" />
                </div>
                <button type="submit" disabled={!assetId} className="brut-btn-primary w-full">Allocate Asset</button>
              </form>
            )}

            {conflict && (
              <form onSubmit={submitTransfer} className="space-y-4 border-t-3 border-ink pt-4">
                <div className="font-heading font-bold uppercase text-sm">Transfer Request</div>
                <div>
                  <label className="block text-xs font-heading font-bold uppercase mb-1.5">To</label>
                  <select required value={transferTo} onChange={(e) => setTransferTo(e.target.value)} className="brut-input">
                    <option value="">Select employee…</option>
                    {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-heading font-bold uppercase mb-1.5">Reason</label>
                  <textarea value={reason} onChange={(e) => setReason(e.target.value)} className="brut-input" rows={3} />
                </div>
                <button type="submit" className="brut-btn-primary w-full">Submit Request</button>
              </form>
            )}
          </div>

          {assetDetail && (
            <div className="mt-6 border-t-3 border-ink pt-4">
              <div className="font-heading font-bold uppercase text-xs mb-2">Allocation history</div>
              <div className="space-y-1.5 text-sm">
                {assetDetail.allocations?.length ? assetDetail.allocations.map((a) => (
                  <div key={a.id} className="flex justify-between text-ink/70">
                    <span>{a.employee?.name}</span>
                    <span>{new Date(a.allocatedDate).toLocaleDateString()} — {a.status}</span>
                  </div>
                )) : <p className="text-ink/40">No history yet.</p>}
              </div>
            </div>
          )}
        </div>

        <div>
          <h2 className="font-heading font-bold uppercase mb-4">Transfer Requests</h2>
          {transfers.length === 0 ? (
            <EmptyState title="No transfer requests" />
          ) : (
            <div className="space-y-3">
              {transfers.map((t) => (
                <div key={t.id} className="brut-card bg-white p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="brut-tag">{t.asset?.tag}</span>
                    <Badge status={t.status} />
                  </div>
                  <div className="text-sm mb-2">
                    {t.fromEmployee?.name} → {t.toEmployee?.name}
                  </div>
                  {t.reason && <p className="text-ink/50 text-xs mb-3">{t.reason}</p>}
                  {t.status === 'PENDING' && canApprove && (
                    <div className="flex gap-2">
                      <button onClick={() => resolve(t.id, 'APPROVED')} className="brut-btn-teal !py-1.5 !px-3 text-xs">Approve</button>
                      <button onClick={() => resolve(t.id, 'REJECTED')} className="brut-btn-danger !py-1.5 !px-3 text-xs">Reject</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
