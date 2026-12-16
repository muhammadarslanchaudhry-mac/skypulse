/**
 * Manages real-time WebSocket communication for live seat locking,
 * active flight viewers, and live flight status broadcasts.
 */
const flightSeatLocks = new Map(); // Map<flightId, Map<seatNumber, { socketId, userId }>>

const getLockedSeatsForFlight = (flightId) => {
  const locks = flightSeatLocks.get(flightId);
  if (!locks) return {};
  const result = {};
  for (const [seat, info] of locks.entries()) {
    result[seat] = info.socketId;
  }
  return result;
};

const releaseSocketLocks = (io, socketId, targetFlightId = null) => {
  for (const [flightId, locks] of flightSeatLocks.entries()) {
    if (targetFlightId && flightId !== targetFlightId) continue;
    let changed = false;
    for (const [seat, info] of locks.entries()) {
      if (info.socketId === socketId) {
        locks.delete(seat);
        changed = true;
      }
    }
    if (changed) {
      io.to(`flight:${flightId}`).emit('flight:locks', {
        flightId,
        lockedSeats: getLockedSeatsForFlight(flightId),
      });
    }
  }
};

const emitViewerCount = (io, flightId) => {
  const room = io.sockets.adapter.rooms.get(`flight:${flightId}`);
  const count = room ? room.size : 0;
  io.to(`flight:${flightId}`).emit('flight:viewers', { flightId, count });
};

const registerSocketHandlers = (io) => {
  io.on('connection', (socket) => {
    socket.on('flight:join', (flightId) => {
      if (!flightId) return;
      socket.join(`flight:${flightId}`);
      socket.emit('flight:locks', {
        flightId,
        lockedSeats: getLockedSeatsForFlight(flightId),
      });
      emitViewerCount(io, flightId);
    });

    socket.on('flight:leave', (flightId) => {
      if (!flightId) return;
      socket.leave(`flight:${flightId}`);
      releaseSocketLocks(io, socket.id, flightId);
      emitViewerCount(io, flightId);
    });

    socket.on('seat:lock', ({ flightId, seatNumber, userId }) => {
      if (!flightId || !seatNumber) return;
      if (!flightSeatLocks.has(flightId)) {
        flightSeatLocks.set(flightId, new Map());
      }
      const locks = flightSeatLocks.get(flightId);
      const existing = locks.get(seatNumber);

      if (existing && existing.socketId !== socket.id) {
        socket.emit('seat:lock_rejected', {
          flightId,
          seatNumber,
          reason: 'Seat is currently held by another traveler',
        });
        return;
      }

      locks.set(seatNumber, { socketId: socket.id, userId: userId || 'guest' });
      io.to(`flight:${flightId}`).emit('flight:locks', {
        flightId,
        lockedSeats: getLockedSeatsForFlight(flightId),
      });
    });

    socket.on('seat:unlock', ({ flightId, seatNumber }) => {
      if (!flightId || !seatNumber) return;
      const locks = flightSeatLocks.get(flightId);
      if (!locks) return;
      const existing = locks.get(seatNumber);
      if (existing && existing.socketId === socket.id) {
        locks.delete(seatNumber);
        io.to(`flight:${flightId}`).emit('flight:locks', {
          flightId,
          lockedSeats: getLockedSeatsForFlight(flightId),
        });
      }
    });

    socket.on('disconnecting', () => {
      for (const room of socket.rooms) {
        if (room.startsWith('flight:')) {
          const flightId = room.replace('flight:', '');
          setTimeout(() => emitViewerCount(io, flightId), 50);
        }
      }
      releaseSocketLocks(io, socket.id);
    });
  });
};

const emitFlightUpdated = (io, flight) => {
  if (!io || !flight) return;
  io.emit('flight:updated', flight);
};

const emitFlightCreated = (io, flight) => {
  if (!io || !flight) return;
  io.emit('flight:created', flight);
};

const emitFlightDeleted = (io, flightId) => {
  if (!io || !flightId) return;
  io.emit('flight:deleted', { flightId });
};

const emitSeatsChanged = (io, flight) => {
  if (!io || !flight) return;
  const flightId = flight._id.toString();
  // Remove any temporary locks for seats that are now permanently booked
  const locks = flightSeatLocks.get(flightId);
  if (locks && Array.isArray(flight.bookedSeats)) {
    for (const seat of flight.bookedSeats) {
      locks.delete(seat);
    }
  }
  io.to(`flight:${flightId}`).emit('flight:seats_updated', {
    flightId,
    bookedSeats: flight.bookedSeats,
    lockedSeats: getLockedSeatsForFlight(flightId),
  });
  io.emit('flight:updated', flight);
};

module.exports = {
  registerSocketHandlers,
  emitFlightUpdated,
  emitFlightCreated,
  emitFlightDeleted,
  emitSeatsChanged,
  getLockedSeatsForFlight,
  flightSeatLocks,
};
