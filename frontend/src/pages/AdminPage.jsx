import { useEffect, useState } from 'react';
import { Plus, Trash2, Plane, DollarSign, Ticket } from 'lucide-react';
import api from '../services/api';
import { formatDate, formatTime } from '../utils/formatters';

const INITIAL_FORM = {
  flightNumber: '',
  airline: 'SkyPulse Airways',
  originCode: 'LHR',
  originCity: 'London',
  destinationCode: 'DXB',
  destinationCity: 'Dubai',
  departureTime: '',
  arrivalTime: '',
  gate: 'A10',
  terminal: 'T1',
  economyPrice: 450,
  businessPrice: 1350,
  firstPrice: 2700,
};

export default function AdminPage() {
  const [flights, setFlights] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [fRes, bRes] = await Promise.all([api.get('/flights'), api.get('/bookings')]);
      setFlights(fRes.data.flights || []);
      setBookings(bRes.data.bookings || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin data');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateFlight = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const payload = {
        flightNumber: form.flightNumber,
        airline: form.airline,
        origin: { code: form.originCode, city: form.originCity },
        destination: { code: form.destinationCode, city: form.destinationCity },
        departureTime: new Date(form.departureTime).toISOString(),
        arrivalTime: new Date(form.arrivalTime).toISOString(),
        gate: form.gate,
        terminal: form.terminal,
        price: {
          economy: Number(form.economyPrice),
          business: Number(form.businessPrice),
          first: Number(form.firstPrice),
        },
      };
      const res = await api.post('/flights', payload);
      setFlights((prev) => [res.data.flight, ...prev]);
      setForm(INITIAL_FORM);
      setMessage(`Flight ${res.data.flight.flightNumber} created & broadcast live!`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create flight');
    }
  };

  const handleUpdateStatus = async (flightId, status, gate) => {
    try {
      const res = await api.put(`/flights/${flightId}`, { status, gate });
      setFlights((prev) => prev.map((f) => (f._id === flightId ? res.data.flight : f)));
      setMessage(`Updated ${res.data.flight.flightNumber} live via WebSockets.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDeleteFlight = async (flightId) => {
    if (!window.confirm('Delete this flight?')) return;
    setError('');
    try {
      await api.delete(`/flights/${flightId}`);
      setFlights((prev) => prev.filter((f) => f._id !== flightId));
      setMessage('Flight deleted.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete flight');
    }
  };

  const totalRevenue = bookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Operations Dashboard</h1>
        <p className="text-sm text-slate-500">
          Manage flights, broadcast live status/gate updates, and monitor bookings.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
            <Plane className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">Active Flights</div>
            <div className="text-2xl font-bold text-slate-900">{flights.length}</div>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Ticket className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">Total Bookings</div>
            <div className="text-2xl font-bold text-slate-900">{bookings.length}</div>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">Net Revenue</div>
            <div className="text-2xl font-bold text-slate-900">${totalRevenue}</div>
          </div>
        </div>
      </div>

      {message && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm">
          {message}
        </div>
      )}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreateFlight}
        className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm"
      >
        <h2 className="font-bold text-lg text-slate-900 flex items-center gap-2">
          <Plus className="w-5 h-5 text-brand-600" />
          Schedule New Flight
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            required
            placeholder="Flight # (e.g. SP-707)"
            value={form.flightNumber}
            onChange={(e) => setForm({ ...form, flightNumber: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            required
            placeholder="Origin Code (LHR)"
            value={form.originCode}
            onChange={(e) => setForm({ ...form, originCode: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            required
            placeholder="Origin City (London)"
            value={form.originCity}
            onChange={(e) => setForm({ ...form, originCity: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            required
            placeholder="Destination Code (DXB)"
            value={form.destinationCode}
            onChange={(e) => setForm({ ...form, destinationCode: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            required
            placeholder="Destination City (Dubai)"
            value={form.destinationCity}
            onChange={(e) => setForm({ ...form, destinationCity: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            required
            type="datetime-local"
            value={form.departureTime}
            onChange={(e) => setForm({ ...form, departureTime: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            required
            type="datetime-local"
            value={form.arrivalTime}
            onChange={(e) => setForm({ ...form, arrivalTime: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <input
            required
            type="number"
            placeholder="Economy Price ($)"
            value={form.economyPrice}
            onChange={(e) => setForm({ ...form, economyPrice: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition-colors"
        >
          Create & Publish Flight
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100 font-bold text-slate-900">
          Manage Flights (Live WebSocket Broadcast on Status Change)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Flight</th>
                <th className="px-5 py-3">Route</th>
                <th className="px-5 py-3">Departure</th>
                <th className="px-5 py-3">Gate</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {flights.map((f) => (
                <tr key={f._id}>
                  <td className="px-5 py-3 font-semibold">{f.flightNumber}</td>
                  <td className="px-5 py-3">
                    {f.origin?.code} → {f.destination?.code}
                  </td>
                  <td className="px-5 py-3 text-slate-500">
                    {formatDate(f.departureTime)} {formatTime(f.departureTime)}
                  </td>
                  <td className="px-5 py-3">
                    <input
                      type="text"
                      defaultValue={f.gate}
                      onBlur={(e) => {
                        if (e.target.value !== f.gate) {
                          handleUpdateStatus(f._id, f.status, e.target.value);
                        }
                      }}
                      className="w-16 px-2 py-1 rounded border border-slate-200 text-xs"
                    />
                  </td>
                  <td className="px-5 py-3">
                    <select
                      value={f.status}
                      onChange={(e) => handleUpdateStatus(f._id, e.target.value, f.gate)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white"
                    >
                      {['Scheduled', 'Boarding', 'Delayed', 'Departed', 'Cancelled'].map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleDeleteFlight(f._id)}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                      title="Delete Flight"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
