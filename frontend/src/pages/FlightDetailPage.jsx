import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Users, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../services/api';
import socket from '../services/socket';
import { useAuth } from '../context/AuthContext';
import SeatMap from '../components/SeatMap';
import {
  formatDate,
  formatTime,
  formatDuration,
  getSeatCabinClass,
  getStatusBadgeClasses,
} from '../utils/formatters';

export default function FlightDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [flight, setFlight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lockedSeats, setLockedSeats] = useState({});
  const [viewerCount, setViewerCount] = useState(1);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [passengers, setPassengers] = useState([]);
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    const loadFlight = async () => {
      try {
        const res = await api.get(`/flights/${id}`);
        setFlight(res.data.flight);
      } catch (err) {
        setFeedback({
          type: 'error',
          message: err.response?.data?.message || 'Flight not found',
        });
      } finally {
        setLoading(false);
      }
    };
    loadFlight();
  }, [id]);

  useEffect(() => {
    if (!id) return;

    socket.emit('flight:join', id);

    const onLocks = ({ flightId, lockedSeats: nextLocks }) => {
      if (flightId === id) setLockedSeats(nextLocks || {});
    };
    const onViewers = ({ flightId, count }) => {
      if (flightId === id) setViewerCount(count || 1);
    };
    const onSeatsUpdated = ({ flightId, bookedSeats, lockedSeats: nextLocks }) => {
      if (flightId === id) {
        setFlight((prev) => (prev ? { ...prev, bookedSeats } : prev));
        setLockedSeats(nextLocks || {});
        setSelectedSeats((prev) => prev.filter((s) => !bookedSeats.includes(s)));
      }
    };
    const onLockRejected = ({ seatNumber, reason }) => {
      setFeedback({ type: 'error', message: `Seat ${seatNumber}: ${reason}` });
    };
    const onFlightUpdated = (updated) => {
      if (updated._id === id) setFlight(updated);
    };

    socket.on('flight:locks', onLocks);
    socket.on('flight:viewers', onViewers);
    socket.on('flight:seats_updated', onSeatsUpdated);
    socket.on('seat:lock_rejected', onLockRejected);
    socket.on('flight:updated', onFlightUpdated);

    return () => {
      socket.emit('flight:leave', id);
      socket.off('flight:locks', onLocks);
      socket.off('flight:viewers', onViewers);
      socket.off('flight:seats_updated', onSeatsUpdated);
      socket.off('seat:lock_rejected', onLockRejected);
      socket.off('flight:updated', onFlightUpdated);
    };
  }, [id]);

  const handleToggleSeat = (seatId) => {
    setFeedback({ type: '', message: '' });
    if (selectedSeats.includes(seatId)) {
      socket.emit('seat:unlock', { flightId: id, seatNumber: seatId });
      setSelectedSeats((prev) => prev.filter((s) => s !== seatId));
      setPassengers((prev) => prev.filter((p) => p.seatNumber !== seatId));
    } else {
      if (selectedSeats.length >= 6) {
        setFeedback({ type: 'error', message: 'Maximum 6 seats per booking' });
        return;
      }
      socket.emit('seat:lock', {
        flightId: id,
        seatNumber: seatId,
        userId: user?.id || 'guest',
      });
      setSelectedSeats((prev) => [...prev, seatId]);
      setPassengers((prev) => [
        ...prev,
        {
          seatNumber: seatId,
          cabinClass: getSeatCabinClass(seatId),
          fullName: prev.length === 0 && user ? user.name : '',
          passportNumber: prev.length === 0 && user?.passportNumber ? user.passportNumber : '',
        },
      ]);
    }
  };

  const updatePassengerField = (seatNumber, field, value) => {
    setPassengers((prev) =>
      prev.map((p) => (p.seatNumber === seatNumber ? { ...p, [field]: value } : p))
    );
  };

  const totalAmount = passengers.reduce((sum, p) => {
    const tierPrice = flight?.price?.[p.cabinClass] ?? flight?.price?.economy ?? 0;
    return sum + tierPrice;
  }, 0);

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (passengers.length === 0) {
      setFeedback({ type: 'error', message: 'Please select at least one seat.' });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: '', message: '' });
    try {
      await api.post('/bookings', {
        flightId: id,
        passengers,
        specialRequests,
      });
      setFeedback({ type: 'success', message: 'Booking confirmed! Redirecting to My Bookings...' });
      setTimeout(() => navigate('/my-bookings'), 1200);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Booking failed. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!flight) {
    return (
      <div className="max-w-4xl mx-auto p-8 text-center">
        <p className="text-slate-600">Flight not found.</p>
        <Link to="/" className="text-brand-600 font-semibold mt-2 inline-block">
          Back to Search
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-5"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Flights
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-bold text-lg text-slate-900">
                {flight.origin?.city} ({flight.origin?.code}) → {flight.destination?.city} (
                {flight.destination?.code})
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadgeClasses(
                  flight.status
                )}`}
              >
                {flight.status}
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              {flight.flightNumber} • {flight.airline} • {formatDate(flight.departureTime)} •{' '}
              {formatTime(flight.departureTime)} – {formatTime(flight.arrivalTime)} (
              {formatDuration(flight.departureTime, flight.arrivalTime)})
            </p>
          </div>

          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1.5 rounded-full text-xs font-semibold">
            <Users className="w-3.5 h-3.5" />
            {viewerCount} traveler{viewerCount === 1 ? '' : 's'} viewing live
          </div>
        </div>
      </div>

      {feedback.message && (
        <div
          className={`mb-6 px-4 py-3 rounded-xl text-sm flex items-center gap-2 border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          {feedback.message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <SeatMap
            bookedSeats={flight.bookedSeats || []}
            lockedSeats={lockedSeats}
            selectedSeats={selectedSeats}
            mySocketId={socket.id}
            onToggleSeat={handleToggleSeat}
          />
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-bold text-lg text-slate-900 mb-1">Passenger & Booking Summary</h3>
          <p className="text-xs text-slate-500 mb-5">
            Select seats from the cabin map to add passengers.
          </p>

          <form onSubmit={handleConfirmBooking} className="space-y-4">
            {passengers.length === 0 ? (
              <div className="text-sm text-slate-500 bg-slate-50 border border-dashed border-slate-200 rounded-xl p-6 text-center">
                No seats selected yet. Click any available seat on the map.
              </div>
            ) : (
              passengers.map((p, idx) => (
                <div key={p.seatNumber} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700">
                      Passenger {idx + 1} • Seat {p.seatNumber}
                    </span>
                    <span className="uppercase text-brand-700 bg-brand-50 px-2 py-0.5 rounded">
                      {p.cabinClass} (${flight.price?.[p.cabinClass]})
                    </span>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Full Name (as on passport)"
                    value={p.fullName}
                    onChange={(e) => updatePassengerField(p.seatNumber, 'fullName', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Passport / National ID Number"
                    value={p.passportNumber}
                    onChange={(e) =>
                      updatePassengerField(p.seatNumber, 'passportNumber', e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              ))
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Special Requests (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Vegetarian meal, wheelchair assistance"
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">Total Fare</span>
              <span className="text-2xl font-bold text-slate-900">${totalAmount}</span>
            </div>

            {user ? (
              <button
                type="submit"
                disabled={submitting || passengers.length === 0}
                className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 text-white font-semibold text-sm transition-colors shadow-sm"
              >
                {submitting ? 'Confirming Booking...' : 'Confirm & Pay Now'}
              </button>
            ) : (
              <Link
                to="/login"
                className="block w-full text-center py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors"
              >
                Sign In to Complete Booking
              </Link>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
