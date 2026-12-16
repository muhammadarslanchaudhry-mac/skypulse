import { Lock } from 'lucide-react';
import { getSeatCabinClass } from '../utils/formatters';

const ROWS = [1, 2, 3, 4, 5, 6, 7, 8];
const LEFT_COLS = ['A', 'B', 'C'];
const RIGHT_COLS = ['D', 'E', 'F'];

export default function SeatMap({
  bookedSeats = [],
  lockedSeats = {},
  selectedSeats = [],
  mySocketId,
  onToggleSeat,
}) {
  const renderSeat = (seatId) => {
    const isBooked = bookedSeats.includes(seatId);
    const lockOwner = lockedSeats[seatId];
    const isHeldByOther = Boolean(lockOwner && lockOwner !== mySocketId);
    const isSelected = selectedSeats.includes(seatId);
    const cabin = getSeatCabinClass(seatId);

    let style =
      'bg-white border-slate-300 text-slate-700 hover:border-brand-500 hover:bg-brand-50';
    if (cabin === 'first') {
      style = 'bg-amber-50/70 border-amber-300 text-amber-900 hover:border-amber-500';
    } else if (cabin === 'business') {
      style = 'bg-indigo-50/70 border-indigo-300 text-indigo-900 hover:border-indigo-500';
    }

    if (isBooked) {
      style = 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed';
    } else if (isHeldByOther) {
      style =
        'bg-orange-100 border-orange-400 text-orange-800 cursor-not-allowed animate-pulse';
    } else if (isSelected) {
      style = 'bg-brand-600 border-brand-700 text-white shadow-sm ring-2 ring-brand-200';
    }

    return (
      <button
        key={seatId}
        type="button"
        disabled={isBooked || isHeldByOther}
        onClick={() => onToggleSeat(seatId)}
        title={
          isBooked
            ? `${seatId} — Booked`
            : isHeldByOther
            ? `${seatId} — Held by another traveler`
            : `${seatId} (${cabin.toUpperCase()})`
        }
        className={`w-10 h-10 rounded-lg border text-xs font-semibold flex items-center justify-center transition-all ${style}`}
      >
        {isHeldByOther ? <Lock className="w-3.5 h-3.5" /> : seatId}
      </button>
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
        <div>
          <h3 className="font-semibold text-slate-900">Interactive Cabin Seat Map</h3>
          <p className="text-xs text-slate-500">
            Seats you click are locked in real time across all connected browsers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-white border border-slate-300 inline-block" />
            Available
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-brand-600 inline-block" />
            Selected
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-orange-200 border border-orange-400 inline-block" />
            Live Held
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded bg-slate-200 border border-slate-300 inline-block" />
            Booked
          </span>
        </div>
      </div>

      <div className="flex flex-col items-center space-y-2.5 overflow-x-auto py-2">
        <div className="text-[11px] font-semibold uppercase tracking-widest text-amber-700 bg-amber-50 px-3 py-1 rounded-full">
          First Class (Rows 1–2)
        </div>
        {ROWS.map((row) => (
          <div key={row} className="w-full flex flex-col items-center">
            {row === 3 && (
              <div className="text-[11px] font-semibold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full my-2">
                Business Class (Rows 3–4)
              </div>
            )}
            {row === 5 && (
              <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-600 bg-slate-100 px-3 py-1 rounded-full my-2">
                Economy Class (Rows 5–8)
              </div>
            )}
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                {LEFT_COLS.map((col) => renderSeat(`${row}${col}`))}
              </div>
              <div className="w-8 text-center text-xs font-medium text-slate-400">
                {row}
              </div>
              <div className="flex gap-1.5">
                {RIGHT_COLS.map((col) => renderSeat(`${row}${col}`))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
