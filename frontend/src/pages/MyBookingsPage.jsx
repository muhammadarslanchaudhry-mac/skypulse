import { useEffect, useState } from 'react';
import { Ticket, CheckCircle, XCircle, Printer, Plane } from 'lucide-react';
import api from '../services/api';
import socket from '../services/socket';
import { formatDate, formatTime, getStatusBadgeClasses } from '../utils/formatters';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings/my');
      setBookings(res.data.bookings || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();

    const onFlightUpdated = (updatedFlight) => {
      setBookings((prev) =>
        prev.map((b) =>
          b.flight && b.flight._id === updatedFlight._id ? { ...b, flight: updatedFlight } : b
        )
      );
    };

    socket.on('flight:updated', onFlightUpdated);
    return () => socket.off('flight:updated', onFlightUpdated);
  }, []);

  const handleCheckIn = async (bookingId) => {
    try {
      const res = await api.put(`/bookings/${bookingId}`, { status: 'Checked-In' });
      setBookings((prev) => prev.map((b) => (b._id === bookingId ? res.data.booking : b)));
    } catch (err) {
      setError(err.response?.data?.message || 'Check-in failed');
    }
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Cancel this booking and release your seats?')) return;
    try {
      const res = await api.delete(`/bookings/${bookingId}`);
      setBookings((prev) => prev.map((b) => (b._id === bookingId ? res.data.booking : b)));
    } catch (err) {
      setError(err.response?.data?.message || 'Cancellation failed');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Bookings & Boarding Passes</h1>
          <p className="text-sm text-slate-500">
            Manage reservations, check in online, or print your e-ticket.
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-44 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Ticket className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="font-medium text-slate-600">You have no bookings yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking._id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-sm bg-slate-900 text-white px-3 py-1 rounded-lg">
                    {booking.bookingReference}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                      booking.status === 'Cancelled'
                        ? 'bg-rose-100 text-rose-800 border-rose-200'
                        : booking.status === 'Checked-In'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        : 'bg-blue-100 text-blue-800 border-blue-200'
                    }`}
                  >
                    {booking.status}
                  </span>
                  {booking.flight && (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusBadgeClasses(
                        booking.flight.status
                      )}`}
                    >
                      Flight: {booking.flight.status}
                    </span>
                  )}
                </div>

                <div className="text-right">
                  <span className="text-lg font-bold text-slate-900">${booking.totalPrice}</span>
                  <span className="ml-2 text-xs text-slate-500">({booking.paymentStatus})</span>
                </div>
              </div>

              {booking.flight && (
                <div className="py-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <Plane className="w-5 h-5 text-brand-600" />
                    <div>
                      <div className="font-bold text-slate-900">
                        {booking.flight.origin?.city} ({booking.flight.origin?.code}) →{' '}
                        {booking.flight.destination?.city} ({booking.flight.destination?.code})
                      </div>
                      <div className="text-xs text-slate-500">
                        {booking.flight.flightNumber} • {formatDate(booking.flight.departureTime)}{' '}
                        at {formatTime(booking.flight.departureTime)} • Gate{' '}
                        {booking.flight.gate}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {booking.passengers.map((p) => (
                      <div
                        key={p.seatNumber}
                        className="text-xs bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg"
                      >
                        <span className="font-semibold text-slate-800">{p.fullName}</span> • Seat{' '}
                        <span className="font-bold text-brand-700">{p.seatNumber}</span> (
                        {p.cabinClass})
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2">
                {booking.status === 'Confirmed' && (
                  <button
                    onClick={() => handleCheckIn(booking._id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Online Check-In
                  </button>
                )}
                {booking.status !== 'Cancelled' && (
                  <>
                    <button
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print E-Ticket
                    </button>
                    <button
                      onClick={() => handleCancel(booking._id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-700 text-xs font-semibold transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancel Booking
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
