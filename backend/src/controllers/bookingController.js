const Booking = require('../models/Booking');
const Flight = require('../models/Flight');
const {
  generateBookingReference,
  resolveCabinClass,
  calculateBookingTotal,
} = require('../utils/bookingHelpers');
const { emitSeatsChanged } = require('../sockets/socketHandler');

exports.createBooking = async (req, res, next) => {
  try {
    const { flightId, passengers, contactEmail, specialRequests } = req.body;

    if (!flightId || !Array.isArray(passengers) || passengers.length === 0) {
      return res.status(400).json({ message: 'Flight ID and at least one passenger are required' });
    }

    const requestedSeats = passengers.map((p) => String(p.seatNumber).toUpperCase().trim());
    if (new Set(requestedSeats).size !== requestedSeats.length) {
      return res.status(400).json({ message: 'Duplicate seat numbers in request' });
    }

    const flight = await Flight.findById(flightId);
    if (!flight) {
      return res.status(404).json({ message: 'Flight not found' });
    }

    if (flight.status === 'Cancelled' || flight.status === 'Departed') {
      return res.status(400).json({ message: `Cannot book a ${flight.status.toLowerCase()} flight` });
    }

    // Atomic conditional update prevents double-booking under concurrency
    const updatedFlight = await Flight.findOneAndUpdate(
      {
        _id: flightId,
        bookedSeats: { $nin: requestedSeats },
      },
      {
        $addToSet: { bookedSeats: { $each: requestedSeats } },
      },
      { new: true }
    );

    if (!updatedFlight) {
      return res.status(409).json({ message: 'One or more selected seats are already booked' });
    }

    const normalizedPassengers = passengers.map((p) => ({
      fullName: p.fullName,
      passportNumber: p.passportNumber,
      seatNumber: String(p.seatNumber).toUpperCase().trim(),
      cabinClass: resolveCabinClass(p.seatNumber, p.cabinClass),
    }));

    const totalPrice = calculateBookingTotal(normalizedPassengers, updatedFlight.price);

    const booking = await Booking.create({
      bookingReference: generateBookingReference(),
      user: req.user._id,
      flight: updatedFlight._id,
      passengers: normalizedPassengers,
      totalPrice,
      contactEmail: contactEmail || req.user.email,
      specialRequests: specialRequests || '',
    });

    await booking.populate('flight');
    emitSeatsChanged(req.app.get('io'), updatedFlight);

    res.status(201).json({ booking });
  } catch (err) {
    next(err);
  }
};

exports.getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('flight')
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
};

exports.getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('flight')
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
};

exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('flight');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: cannot access another user booking' });
    }
    res.json({ booking });
  } catch (err) {
    next(err);
  }
};

exports.updateBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    if (booking.status === 'Cancelled') {
      return res.status(400).json({ message: 'Cannot modify a cancelled booking' });
    }

    const { status, specialRequests, passengers } = req.body;

    if (status && ['Confirmed', 'Checked-In'].includes(status)) {
      booking.status = status;
    }
    if (specialRequests !== undefined) {
      booking.specialRequests = specialRequests;
    }
    if (Array.isArray(passengers) && passengers.length === booking.passengers.length) {
      booking.passengers = booking.passengers.map((existing, idx) => ({
        fullName: passengers[idx].fullName || existing.fullName,
        passportNumber: passengers[idx].passportNumber || existing.passportNumber,
        seatNumber: existing.seatNumber,
        cabinClass: existing.cabinClass,
      }));
    }

    await booking.save();
    await booking.populate('flight');
    res.json({ booking });
  } catch (err) {
    next(err);
  }
};

exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    if (booking.status === 'Cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }

    booking.status = 'Cancelled';
    booking.paymentStatus = 'Refunded';
    await booking.save();

    const seatsToRelease = booking.passengers.map((p) => p.seatNumber);
    const updatedFlight = await Flight.findByIdAndUpdate(
      booking.flight,
      { $pull: { bookedSeats: { $in: seatsToRelease } } },
      { new: true }
    );

    if (updatedFlight) {
      emitSeatsChanged(req.app.get('io'), updatedFlight);
    }

    await booking.populate('flight');
    res.json({ booking });
  } catch (err) {
    next(err);
  }
};
