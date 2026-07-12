import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import EmptyState from '../components/EmptyState';
import api from '../api/axios';

export default function Booking() {
  const [resources, setResources] = useState([]);
  const [resourceId, setResourceId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [bookings, setBookings] = useState([]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [purpose, setPurpose] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.get('/assets', { params: { search: '' } }).then(({ data }) => {
      const bookable = data.filter((a) => a.isBookable);
      setResources(bookable);
      if (bookable.length) setResourceId(bookable[0].id);
    });
  }, []);

  function loadBookings() {
    if (!resourceId) return;
    api.get('/bookings', { params: { resourceId, date } }).then(({ data }) => setBookings(data));
  }
  useEffect(loadBookings, [resourceId, date]);

  async function handleBook(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/bookings', {
        resourceId,
        startTime: `${date}T${startTime}:00`,
        endTime: `${date}T${endTime}:00`,
        purpose,
      });
      setSuccess('Slot booked successfully.');
      setPurpose('');
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not book slot');
    }
  }

  async function cancelBooking(id) {
    await api.patch(`/bookings/${id}/cancel`);
    loadBookings();
  }

  const hours = Array.from({ length: 10 }, (_, i) => 9 + i);

  return (
    <Layout title="Resource Booking" subtitle="Time-slot booking with automatic overlap validation.">
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 brut-card bg-white p-5">
          <div className="flex flex-wrap gap-3 mb-5">
            <select value={resourceId} onChange={(e) => setResourceId(e.target.value)} className="brut-input flex-1 min-w-[220px]">
              {resources.map((r) => <option key={r.id} value={r.id}>{r.tag} — {r.name}</option>)}
            </select>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="brut-input w-48" />
          </div>

          {resources.length === 0 ? (
            <EmptyState title="No bookable resources yet" subtitle="Mark an asset as shared/bookable to see it here." />
          ) : (
            <div className="space-y-2">
              {hours.map((h) => {
                const slotBookings = bookings.filter((b) => new Date(b.startTime).getHours() <= h && new Date(b.endTime).getHours() > h && b.status !== 'CANCELLED');
                return (
                  <div key={h} className="flex items-start gap-3">
                    <div className="w-16 text-xs font-mono font-bold text-ink/50 pt-2">{String(h).padStart(2, '0')}:00</div>
                    <div className="flex-1 min-h-[2.5rem]">
                      {slotBookings.map((b) => (
                        <div key={b.id} className="brut-card bg-violet-light p-2 text-xs flex items-center justify-between mb-1">
                          <span>
                            <span className="font-semibold">{b.bookedBy?.name}</span> · {new Date(b.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}–{new Date(b.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            {b.purpose && ` · ${b.purpose}`}
                          </span>
                          <button onClick={() => cancelBooking(b.id)} className="text-coral-dark font-bold uppercase text-[10px]">Cancel</button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="brut-card bg-white p-5 h-fit">
          <h2 className="font-heading font-bold uppercase mb-4">Book a Slot</h2>
          {error && <div className="brut-card bg-coral-light p-3 text-sm mb-3">{error}</div>}
          {success && <div className="brut-card bg-teal-light p-3 text-sm mb-3">{success}</div>}
          <form onSubmit={handleBook} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-heading font-bold uppercase mb-1.5">Start</label>
                <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="brut-input" />
              </div>
              <div>
                <label className="block text-xs font-heading font-bold uppercase mb-1.5">End</label>
                <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="brut-input" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-heading font-bold uppercase mb-1.5">Purpose</label>
              <input value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g. Procurement review" className="brut-input" />
            </div>
            <button type="submit" disabled={!resourceId} className="brut-btn-primary w-full">Book a slot</button>
          </form>
        </div>
      </div>
    </Layout>
  );
}
