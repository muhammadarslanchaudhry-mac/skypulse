import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  PlaneTakeoff,
  PlaneLanding,
  CalendarDays,
  ArrowLeftRight,
  ArrowRight,
  Plane,
  BadgePercent,
  RefreshCcw,
  UserRound,
  Headphones,
  ArrowUpDown,
} from 'lucide-react';
import api from '../services/api';
import socket from '../services/socket';
import FlightCard from '../components/FlightCard';

const POPULAR_DESTINATIONS = [
  {
    city: 'Dubai',
    code: 'DXB',
    country: 'United Arab Emirates',
    tag: 'City break',
    price: 290,
    description: 'Iconic skyline, desert safaris, and seamless global hub connections.',
    image:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80',
  },
  {
    city: 'London',
    code: 'LHR',
    country: 'United Kingdom',
    tag: 'Culture',
    price: 480,
    description: 'Historic landmarks, West End theatres, and direct Heathrow arrivals.',
    image:
      'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=900&q=80',
  },
  {
    city: 'New York',
    code: 'JFK',
    country: 'United States',
    tag: 'Business',
    price: 520,
    description: 'Non-stop transatlantic flights to Manhattan and JFK Terminal 4.',
    image:
      'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=900&q=80',
  },
  {
    city: 'Istanbul',
    code: 'IST',
    country: 'Turkey',
    tag: 'Food & Heritage',
    price: 210,
    description: 'Where Europe meets Asia across the Bosphorus with vibrant bazaars.',
    image:
      'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=900&q=80',
  },
  {
    city: 'Islamabad',
    code: 'ISB',
    country: 'Pakistan',
    tag: 'Family',
    price: 290,
    description: 'Scenic Margalla Hills gateway with direct regional and UK links.',
    image:
      'https://images.unsplash.com/photo-1567496898669-ee935f5f647a?auto=format&fit=crop&w=900&q=80',
  },
  {
    city: 'Manchester',
    code: 'MAN',
    country: 'United Kingdom',
    tag: 'City break',
    price: 210,
    description: 'Northern England hub with fast connections across Europe and beyond.',
    image:
      'https://images.unsplash.com/photo-1515586838455-8f8f940d6853?auto=format&fit=crop&w=900&q=80',
  },
];

const FEATURED_OFFERS = [
  {
    cabin: 'Economy',
    stops: 'Non-stop',
    fromCode: 'LHR',
    fromCity: 'London',
    toCode: 'DXB',
    toCity: 'Dubai',
    dates: 'Flexible dates • Daily',
    price: 480,
  },
  {
    cabin: 'Business',
    stops: 'Non-stop',
    fromCode: 'LHR',
    fromCity: 'London',
    toCode: 'JFK',
    toCity: 'New York',
    dates: 'Flexible dates • Morning',
    price: 1680,
  },
  {
    cabin: 'Economy',
    stops: 'Non-stop',
    fromCode: 'DXB',
    fromCity: 'Dubai',
    toCode: 'ISB',
    toCity: 'Islamabad',
    dates: 'Flexible dates • Afternoon',
    price: 290,
  },
  {
    cabin: 'Economy',
    stops: 'Non-stop',
    fromCode: 'MAN',
    fromCity: 'Manchester',
    toCode: 'IST',
    toCity: 'Istanbul',
    dates: 'Flexible dates • Evening',
    price: 210,
  },
];

const WHY_FEATURES = [
  {
    icon: RefreshCcw,
    title: 'Real-Time Seat Locking',
    description:
      'WebSocket-powered cabin maps lock your chosen seat instantly across all connected browsers.',
  },
  {
    icon: BadgePercent,
    title: 'Transparent Cabin Fares',
    description:
      'Clear Economy, Business, and First Class pricing with zero hidden checkout surprises.',
  },
  {
    icon: UserRound,
    title: 'Instant Online Check-In',
    description:
      'Manage passengers, check in online, and print your boarding pass directly from My Bookings.',
  },
  {
    icon: Headphones,
    title: 'Live Flight Status Board',
    description:
      'Track gate assignments and boarding updates in real time without refreshing the page.',
  },
];

export default function HomePage() {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tripType, setTripType] = useState('round');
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
      setError(
        err.response?.data?.message ||
          'Live flight API is offline. Start the backend server to search real-time flights.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlights();

    const onCreated = (newFlight) => setFlights((prev) => [newFlight, ...prev]);
    const onUpdated = (updatedFlight) =>
      setFlights((prev) => prev.map((f) => (f._id === updatedFlight._id ? updatedFlight : f)));
    const onDeleted = ({ flightId }) =>
      setFlights((prev) => prev.filter((f) => f._id !== flightId));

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
    document.getElementById('live-flights')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSwap = () => {
    setFilters((prev) => ({
      ...prev,
      origin: prev.destination,
      destination: prev.origin,
    }));
  };

  const handleReset = () => {
    const cleared = { origin: '', destination: '', date: '', sort: 'departure' };
    setFilters(cleared);
    fetchFlights(cleared);
  };

  const filterByRoute = (originCode, destinationCode = '') => {
    const next = { ...filters, origin: originCode, destination: destinationCode };
    setFilters(next);
    fetchFlights(next);
    document.getElementById('live-flights')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative isolate overflow-hidden bg-navy-900 pt-16 pb-44 md:pt-24 md:pb-52 lg:pb-40">
        <img
          src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1800&q=80"
          alt="SkyPulse commercial aircraft above clouds"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950/90 via-navy-900/70 to-navy-900/30" />

        <div className="container-page">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-skyBrand-200">
              Real-Time Seat Sync • Global Routes
            </p>
            <h1 className="mt-3 text-4xl md:text-5xl font-semibold text-white leading-tight">
              Your Journey Begins Here.
            </h1>
            <p className="mt-4 text-base md:text-lg text-navy-100 leading-relaxed">
              Book international flights with live WebSocket seat locking, transparent cabin fares,
              and instant boarding passes.
            </p>
          </div>
        </div>
      </section>

      {/* Overlapping Search Widget */}
      <section id="search" className="container-page -mt-36 md:-mt-40 lg:-mt-28 relative z-10">
        <form onSubmit={handleSubmit} className="rounded-card border border-line bg-white p-5 md:p-7 shadow-raised">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex bg-navy-50 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setTripType('round')}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  tripType === 'round'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-navy-600 hover:text-navy-900'
                }`}
              >
                Round trip
              </button>
              <button
                type="button"
                onClick={() => setTripType('oneway')}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  tripType === 'oneway'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-navy-600 hover:text-navy-900'
                }`}
              >
                One way
              </button>
            </div>

            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-4 h-4 text-navy-400" />
              <select
                value={filters.sort}
                onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
                className="h-10 rounded-lg border border-navy-200 bg-white px-3 text-xs font-semibold text-navy-700 focus:border-skyBrand-500 focus:outline-none"
              >
                <option value="departure">Sort: Earliest Departure</option>
                <option value="price_asc">Sort: Price Low to High</option>
                <option value="price_desc">Sort: Price High to Low</option>
              </select>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto] items-start">
            <div className="relative grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label">From</label>
                <div className="relative">
                  <PlaneTakeoff className="w-4 h-4 text-navy-400 absolute left-3.5 top-4" />
                  <input
                    type="text"
                    placeholder="City or IATA (e.g. LHR)"
                    value={filters.origin}
                    onChange={(e) => setFilters({ ...filters, origin: e.target.value })}
                    className="field-control pl-10"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleSwap}
                title="Swap origin and destination"
                className="hidden sm:flex items-center justify-center h-9 w-9 rounded-full border border-navy-200 bg-white shadow-sm hover:bg-navy-50 text-navy-700 absolute left-1/2 -translate-x-1/2 top-[30px] z-10"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>

              <div>
                <label className="field-label">To</label>
                <div className="relative">
                  <PlaneLanding className="w-4 h-4 text-navy-400 absolute left-3.5 top-4" />
                  <input
                    type="text"
                    placeholder="City or IATA (e.g. DXB)"
                    value={filters.destination}
                    onChange={(e) => setFilters({ ...filters, destination: e.target.value })}
                    className="field-control pl-10"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="field-label">Departure</label>
              <div className="relative">
                <CalendarDays className="w-4 h-4 text-navy-400 absolute left-3.5 top-4" />
                <input
                  type="date"
                  value={filters.date}
                  onChange={(e) => setFilters({ ...filters, date: e.target.value })}
                  className="field-control pl-10"
                />
              </div>
            </div>

            <div className="xl:pt-[22px] flex gap-2">
              <button type="submit" className="btn btn-accent h-12 px-6 text-base flex-1">
                <Search className="w-4 h-4" />
                Search Flights
              </button>
              {(filters.origin || filters.destination || filters.date) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="btn btn-outline h-12 px-4"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </form>
        <p className="mt-3 text-center text-xs text-muted">
          Live seat inventory synchronized via WebSockets • Sign in with demo accounts on the Login page
        </p>
      </section>

      {/* Live Available Flights */}
      <section id="live-flights" className="section">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Live Inventory</p>
              <h2 className="section-title">Available Flights ({flights.length})</h2>
              <p className="section-lead">
                Select any flight to open the interactive cabin seat map and book in real time.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {['LHR', 'DXB', 'JFK', 'ISB'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => filterByRoute(code)}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold border border-navy-200 bg-white text-navy-700 hover:bg-navy-50 transition-colors"
                >
                  From {code}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="mt-6 rounded-lg border border-navy-200 bg-surface px-4 py-3 text-sm text-navy-700">
              {error}
            </div>
          )}

          <div className="mt-8 space-y-4">
            {loading ? (
              [1, 2, 3].map((n) => (
                <div key={n} className="h-44 rounded-card bg-navy-50 animate-pulse" />
              ))
            ) : flights.length === 0 ? (
              <div className="card p-10 text-center">
                <p className="text-navy-700 font-medium">
                  No flights match your current search filter.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-3 btn btn-outline"
                >
                  Show all flights
                </button>
              </div>
            ) : (
              flights.map((flight) => <FlightCard key={flight._id} flight={flight} />)
            )}
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section id="destinations" className="section pt-4">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Explore Network</p>
              <h2 className="section-title">Popular Destinations</h2>
              <p className="section-lead">
                Discover our most booked international hubs with daily departures.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="btn btn-outline"
            >
              All destinations
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {POPULAR_DESTINATIONS.map((dest) => (
              <div key={dest.code} className="group card flex flex-col overflow-hidden">
                <div className="relative aspect-[4/3] overflow-hidden bg-navy-100">
                  <img
                    src={dest.image}
                    alt={dest.city}
                    className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-navy-800 shadow-sm">
                    {dest.tag}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-lg font-semibold text-navy-900">{dest.city}</h3>
                    <span className="text-xs font-semibold uppercase text-navy-500">
                      {dest.code}
                    </span>
                  </div>
                  <p className="text-xs text-muted">{dest.country}</p>
                  <p className="mt-2.5 text-sm text-ink line-clamp-2 flex-1">
                    {dest.description}
                  </p>

                  <div className="mt-5 pt-4 border-t border-line flex items-end justify-between">
                    <div>
                      <span className="block text-xs text-muted">One-way from</span>
                      <span className="text-xl font-semibold text-navy-900">${dest.price}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => filterByRoute('', dest.code)}
                      className="btn btn-outline px-4 py-2 text-xs"
                    >
                      Find flights
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Offers */}
      <section id="offers" className="section bg-surface">
        <div className="container-page">
          <div>
            <p className="eyebrow">Limited-Time Fares</p>
            <h2 className="section-title">Featured Offers</h2>
            <p className="section-lead">
              Hand-picked routes with instant seat confirmation and flexible check-in.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {FEATURED_OFFERS.map((offer) => (
              <div key={`${offer.fromCode}-${offer.toCode}`} className="card flex flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-skyBrand-50 px-2.5 py-1 text-xs font-semibold text-skyBrand-700">
                    {offer.cabin}
                  </span>
                  <span className="text-xs text-muted">{offer.stops}</span>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-2xl font-semibold text-navy-900">{offer.fromCode}</div>
                    <div className="text-xs text-muted">{offer.fromCity}</div>
                  </div>
                  <div className="flex-1 flex items-center gap-1.5">
                    <div className="border-t border-dashed border-navy-300 flex-1" />
                    <Plane className="w-4 h-4 text-skyBrand-500 shrink-0" />
                    <div className="border-t border-dashed border-navy-300 flex-1" />
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-semibold text-navy-900">{offer.toCode}</div>
                    <div className="text-xs text-muted">{offer.toCity}</div>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 text-xs text-muted">
                  <CalendarDays className="w-3.5 h-3.5 text-navy-400" />
                  {offer.dates}
                </div>

                <div className="mt-5 pt-4 border-t border-line flex items-end justify-between">
                  <div>
                    <span className="block text-xs text-muted">From</span>
                    <span className="text-2xl font-semibold text-navy-900">${offer.price}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => filterByRoute(offer.fromCode, offer.toCode)}
                    className="btn btn-primary px-4 py-2 text-xs"
                  >
                    View deal
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose SkyPulse */}
      <section id="why-skypulse" className="section">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="rounded-card overflow-hidden aspect-[4/3] bg-navy-100 shadow-card">
            <img
              src="https://images.unsplash.com/photo-1540339832862-474599807836?auto=format&fit=crop&w=1000&q=80"
              alt="Modern airport departure lounge"
              className="h-full w-full object-cover"
            />
          </div>

          <div>
            <p className="eyebrow">Built for Reliability</p>
            <h2 className="section-title">Why Choose SkyPulse</h2>
            <p className="section-lead">
              Engineered with a distributed Node.js, MongoDB, and WebSocket architecture for
              zero double-bookings and real-time flight updates.
            </p>

            <div className="mt-8 grid sm:grid-cols-2 gap-6">
              {WHY_FEATURES.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title}>
                    <div className="h-11 w-11 rounded-lg bg-navy-900 text-skyBrand-200 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-navy-900">{item.title}</h3>
                    <p className="mt-1 text-sm text-muted leading-relaxed">{item.description}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-9 flex flex-wrap gap-3">
              <a href="/#search" className="btn btn-primary">
                Search flights
              </a>
              <Link to="/register" className="btn btn-outline">
                Create a free account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
