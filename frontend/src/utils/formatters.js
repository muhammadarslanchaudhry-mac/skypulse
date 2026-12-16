export const formatTime = (isoDate) => {
  if (!isoDate) return '--:--';
  return new Date(isoDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export const formatDate = (isoDate) => {
  if (!isoDate) return '';
  return new Date(isoDate).toLocaleDateString([], {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDuration = (startIso, endIso) => {
  if (!startIso || !endIso) return '';
  const diffMs = new Date(endIso) - new Date(startIso);
  if (diffMs <= 0) return '--';
  const totalMins = Math.round(diffMs / 60000);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return `${hours}h ${mins}m`;
};

export const getSeatCabinClass = (seatNumber) => {
  const row = parseInt(String(seatNumber).replace(/[^0-9]/g, ''), 10);
  if (row >= 1 && row <= 2) return 'first';
  if (row >= 3 && row <= 4) return 'business';
  return 'economy';
};

export const getStatusBadgeClasses = (status) => {
  switch (status) {
    case 'Boarding':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Delayed':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Cancelled':
      return 'bg-rose-100 text-rose-800 border-rose-200';
    case 'Departed':
      return 'bg-slate-200 text-slate-700 border-slate-300';
    default:
      return 'bg-blue-100 text-blue-800 border-blue-200';
  }
};
