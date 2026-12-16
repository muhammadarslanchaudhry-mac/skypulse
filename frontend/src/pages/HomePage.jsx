import { useEffect, useState } from 'react';
import { Search, PlaneTakeoff, PlaneLanding, Calendar, ArrowUpDown } from 'lucide-react';
import api from '../services/api';
import socket from '../services/socket';
import FlightCard from '../components/FlightCard';

export default function HomePage() {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    origin: '',
    destination: '',
    date: '',
    sort: 'departure',
  });

  const fetchFlights = async (activeFilters = filters) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (activeFilters.origin.trim()) params.origin = activeFilters.origin.trim();
      if (activeFilters.destination.trim()) params.destination = activeFilters.destination.trim();
      if (activeFilters.date) params.date = activeFilters.date;
      if (activeFilters.sort) params.sort = activeFilters.sort;

      const res = await api.get('/flights', { params });
      setFlights(res.data.flights || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load flights. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlights();

    const onCreated = (newFlight) => {
      setFlights((prev) => [newFlight, ...prev]);
    };
    const onUpdated = (updatedFlight) => {
      setFlights((prev) =>
        prev.map((f) => (f._id === updatedFlight._id ? updatedFlight : f))
      );
    };
    const onDeleted = ({ flightId }) => {
      setFlights((prev) => prev.filter((f) => f._id !== flightId));
    };

    socket.on('flight:created', onCreated);
    socket.on('flight:updated', onUpdated);
    socket.on('flight:deleted', onDeleted);

    return () => {
      socket.off('flight:created', onCreated);
      socket.off('flight:updated', onUpdated);
      socket.off('flight:deleted', onDeleted);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchFlights(filters);
  };

  const handleReset = () => {
    const cleared = { origin: '', destination: '', date: '', sort: 'departure' };
    setFilters(cleared);
    fetchFlights(cleared);
  };

  return (
    <div className="pb-16">
      <section className="bg-gradient-to-br from-slate-900 via-brand-900 to-indigo-950 text-white py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-8">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-blue-200 mb-3">
              Real-Time Seat Sync • Instant E-Tickets
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Book your next flight with live seat availability
            </h1>
            <p className="mt-2 text-slate-300 text-sm sm:text-base">
              Search global routes, lock seats in real time across connected devices, and manage
              your boarding passes effortlessly.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white text-slate-900 rounded-2xl p-4 sm:p-5 shadow-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">From</label>
              <div className="relative">
                <PlaneTakeoff className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  list="airport-suggestions"
                  placeholder="City or code (e.g. Lahore, LHR)"
                  value={filters.origin}
                  onChange={(e) => setFilters({ ...filters, origin: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">To</label>
              <div className="relative">
                <PlaneLanding className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  list="airport-suggestions"
                  placeholder="City or code (e.g. Dubai, DXB)"
                  value={filters.destination}
                  onChange={(e) => setFilters({ ...filters, destination: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <datalist id="airport-suggestions">
                <option value="Lahore">LHE — Allama Iqbal International</option>
                <option value="Dubai">DXB — Dubai International</option>
                <option value="London">LHR — Heathrow Airport</option>
                <option value="Islamabad">ISB — Islamabad International</option>
                <option value="Karachi">KHI — Jinnah International</option>
                <option value="Jeddah">JED — King Abdulaziz International</option>
                <option value="New York">JFK — John F. Kennedy Intl</option>
                <option value="Manchester">MAN — Manchester Airport</option>
                <option value="Istanbul">IST — Istanbul Airport</option>
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Date</label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="date"
                  value={filters.date}
                  onChange={(e) => setFilters({ ...filters, date: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Sort By</label>
              <div className="relative">
                <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <select
                  value={filters.sort}
                  onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="departure">Earliest Departure</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors shadow-sm"
              >
                <Search className="w-4 h-4" />
                Search
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Reset
              </button>
            </div>
          </form>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-slate-900">
            Available Flights ({flights.length})
          </h2>
          <div className="flex gap-2">
            {['LHE', 'LHR', 'DXB', 'ISB', 'KHI'].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  const next = { ...filters, origin: code, destination: '' };
                  setFilters(next);
                  fetchFlights(next);
                }}
                className="text-xs font-medium px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600 hover:border-brand-500 hover:text-brand-600 transition-colors"
              >
                From {code}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm mb-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-44 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : flights.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-slate-600 font-medium">No flights match your search criteria.</p>
            <button
              onClick={handleReset}
              className="mt-3 text-sm font-semibold text-brand-600 hover:underline"
            >
              Show all available flights
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {flights.map((flight) => (
              <FlightCard key={flight._id} flight={flight} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
