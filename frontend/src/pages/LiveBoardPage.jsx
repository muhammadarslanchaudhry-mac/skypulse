import { useEffect, useState } from 'react';
import { Radio } from 'lucide-react';
import api from '../services/api';
import socket from '../services/socket';
import { formatTime, getStatusBadgeClasses } from '../utils/formatters';

export default function LiveBoardPage() {
  const [flights, setFlights] = useState([]);
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    api.get('/flights').then((res) => setFlights(res.data.flights || []));

    const onCreated = (flight) => {
      setFlights((prev) => [flight, ...prev]);
      setLastUpdate(`New flight ${flight.flightNumber} added`);
    };
    const onUpdated = (flight) => {
      setFlights((prev) => prev.map((f) => (f._id === flight._id ? flight : f)));
      setLastUpdate(`Flight ${flight.flightNumber} updated (${flight.status} • Gate ${flight.gate})`);
    };
    const onDeleted = ({ flightId }) => {
      setFlights((prev) => prev.filter((f) => f._id !== flightId));
      setLastUpdate('A flight was removed from schedule');
    };

    socket.on('flight:created', onCreated);
    socket.on('flight:updated', onUpdated);
    socket.on('flight:deleted', onDeleted);

    return () => {
      socket.off('flight:created', onCreated);
      socket.off('flight:updated', onUpdated);
      socket.off('flight:deleted', onDeleted);
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Live Flight Status Board</h1>
            <p className="text-sm text-slate-500">
              Real-time departures, gates, and seat availability pushed via WebSockets.
            </p>
          </div>
        </div>

        {lastUpdate && (
          <div className="text-xs font-medium bg-brand-50 text-brand-700 border border-brand-200 px-3 py-1.5 rounded-full">
            Live Update: {lastUpdate}
          </div>
        )}
      </div>

      <div className="bg-slate-900 text-slate-100 rounded-2xl overflow-hidden shadow-lg border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-800/80 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-4">Flight</th>
                <th className="px-5 py-4">Route</th>
                <th className="px-5 py-4">Departure</th>
                <th className="px-5 py-4">Terminal / Gate</th>
                <th className="px-5 py-4">Seats Left</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {flights.map((f) => {
                const avail = Math.max(0, (f.totalSeats || 48) - (f.bookedSeats?.length || 0));
                return (
                  <tr key={f._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-5 py-4 font-mono font-bold text-amber-400">
                      {f.flightNumber}
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-semibold text-white">{f.origin?.code}</span>{' '}
                      <span className="text-slate-400">({f.origin?.city})</span> →{' '}
                      <span className="font-semibold text-white">{f.destination?.code}</span>{' '}
                      <span className="text-slate-400">({f.destination?.city})</span>
                    </td>
                    <td className="px-5 py-4 font-mono">{formatTime(f.departureTime)}</td>
                    <td className="px-5 py-4">
                      {f.terminal} / <span className="font-semibold text-white">{f.gate}</span>
                    </td>
                    <td className="px-5 py-4 font-semibold">{avail}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeClasses(
                          f.status
                        )}`}
                      >
                        {f.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
