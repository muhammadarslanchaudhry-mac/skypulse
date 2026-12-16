import { Link } from 'react-router-dom';
import { Plane, Clock, Users, ArrowRight } from 'lucide-react';
import {
  formatTime,
  formatDate,
  formatDuration,
  getStatusBadgeClasses,
} from '../utils/formatters';

export default function FlightCard({ flight }) {
  const available =
    flight.availableSeats ??
    Math.max(0, (flight.totalSeats || 48) - (flight.bookedSeats?.length || 0));

  const isBookable =
    flight.status !== 'Cancelled' && flight.status !== 'Departed' && available > 0;

  return (
    <div className="card p-5 sm:p-6 hover:border-navy-200 transition-all">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-line">
        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg bg-navy-900 text-white font-semibold text-xs tracking-wide">
            {flight.flightNumber}
          </div>
          <div>
            <h3 className="font-semibold text-navy-900">{flight.airline}</h3>
            <p className="text-xs text-muted">
              {flight.aircraft} • Terminal {flight.terminal} • Gate {flight.gate}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeClasses(
              flight.status
            )}`}
          >
            {flight.status}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-skyBrand-700 bg-skyBrand-50 px-2.5 py-1 rounded-full">
            <Users className="w-3.5 h-3.5" />
            {available} seats left
          </span>
        </div>
      </div>

      <div className="py-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-8 flex items-center justify-between gap-4">
          <div>
            <div className="text-2xl font-semibold text-navy-900">
              {formatTime(flight.departureTime)}
            </div>
            <div className="text-sm font-semibold text-navy-700">{flight.origin?.code}</div>
            <div className="text-xs text-muted">{flight.origin?.city}</div>
          </div>

          <div className="flex-1 flex flex-col items-center px-2">
            <div className="text-xs font-medium text-muted flex items-center gap-1 mb-1.5">
              <Clock className="w-3.5 h-3.5" />
              {formatDuration(flight.departureTime, flight.arrivalTime)}
            </div>
            <div className="w-full flex items-center gap-2">
              <div className="border-t border-dashed border-navy-300 flex-1" />
              <Plane className="w-4 h-4 text-skyBrand-500 shrink-0" />
              <div className="border-t border-dashed border-navy-300 flex-1" />
            </div>
            <div className="text-[11px] text-muted mt-1.5">
              {formatDate(flight.departureTime)}
            </div>
          </div>

          <div className="text-right">
            <div className="text-2xl font-semibold text-navy-900">
              {formatTime(flight.arrivalTime)}
            </div>
            <div className="text-sm font-semibold text-navy-700">
              {flight.destination?.code}
            </div>
            <div className="text-xs text-muted">{flight.destination?.city}</div>
          </div>
        </div>

        <div className="md:col-span-4 flex sm:flex-row md:flex-col items-center md:items-end justify-between gap-3 md:border-l md:border-line md:pl-6">
          <div className="text-left md:text-right">
            <div className="text-xs text-muted">Economy from</div>
            <div className="text-2xl font-semibold text-navy-900">
              ${flight.price?.economy}
            </div>
            <div className="text-[11px] text-muted">
              Business ${flight.price?.business} • First ${flight.price?.first}
            </div>
          </div>

          <Link
            to={`/flights/${flight._id}`}
            className={`btn ${
              isBookable
                ? 'btn-primary'
                : 'bg-navy-100 text-navy-400 pointer-events-none'
            }`}
          >
            {isBookable ? 'Select Seats' : 'Unavailable'}
            {isBookable && <ArrowRight className="w-4 h-4" />}
          </Link>
        </div>
      </div>
    </div>
  );
}
