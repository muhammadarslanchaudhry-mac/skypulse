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
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold text-sm">
            {flight.flightNumber}
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">{flight.airline}</h3>
            <p className="text-xs text-slate-500">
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
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
            <Users className="w-3.5 h-3.5" />
            {available} seats left
          </span>
        </div>
      </div>

      <div className="py-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-8 flex items-center justify-between gap-4">
          <div>
            <div className="text-2xl font-bold text-slate-900">
              {formatTime(flight.departureTime)}
            </div>
            <div className="text-sm font-semibold text-brand-700">{flight.origin?.code}</div>
            <div className="text-xs text-slate-500">{flight.origin?.city}</div>
          </div>

          <div className="flex-1 flex flex-col items-center px-2">
            <div className="text-xs font-medium text-slate-500 flex items-center gap-1 mb-1">
              <Clock className="w-3.5 h-3.5" />
              {formatDuration(flight.departureTime, flight.arrivalTime)}
            </div>
            <div className="w-full flex items-center gap-2">
              <div className="h-[2px] flex-1 bg-slate-200 rounded" />
              <Plane className="w-4 h-4 text-brand-600 shrink-0" />
              <div className="h-[2px] flex-1 bg-slate-200 rounded" />
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              {formatDate(flight.departureTime)}
            </div>
          </div>

          <div className="text-right">
            <div className="text-2xl font-bold text-slate-900">
              {formatTime(flight.arrivalTime)}
            </div>
            <div className="text-sm font-semibold text-brand-700">
              {flight.destination?.code}
            </div>
            <div className="text-xs text-slate-500">{flight.destination?.city}</div>
          </div>
        </div>

        <div className="md:col-span-4 flex sm:flex-row md:flex-col items-center md:items-end justify-between gap-3 md:border-l md:border-slate-100 md:pl-6">
          <div className="text-left md:text-right">
            <div className="text-xs text-slate-500">Economy from</div>
            <div className="text-2xl font-bold text-slate-900">
              ${flight.price?.economy}
            </div>
            <div className="text-[11px] text-slate-400">
              Business ${flight.price?.business} • First ${flight.price?.first}
            </div>
          </div>

          <Link
            to={`/flights/${flight._id}`}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              isBookable
                ? 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm'
                : 'bg-slate-200 text-slate-500 pointer-events-none'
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
