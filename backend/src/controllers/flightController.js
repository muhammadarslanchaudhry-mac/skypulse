const Flight = require('../models/Flight');
const Booking = require('../models/Booking');
const {
  emitFlightCreated,
  emitFlightUpdated,
  emitFlightDeleted,
} = require('../sockets/socketHandler');

exports.getFlights = async (req, res, next) => {
  try {
    const { origin, destination, date, status, sort } = req.query;
    const query = {};

    if (origin) {
      query.$or = [
        { 'origin.code': new RegExp(origin, 'i') },
        { 'origin.city': new RegExp(origin, 'i') },
      ];
    }

    if (destination) {
      const destFilter = [
        { 'destination.code': new RegExp(destination, 'i') },
        { 'destination.city': new RegExp(destination, 'i') },
      ];
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: destFilter }];
        delete query.$or;
      } else {
        query.$or = destFilter;
      }
    }

    if (date) {
      const start = new Date(date);
      start.setUTCHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setUTCHours(23, 59, 59, 999);
      query.departureTime = { $gte: start, $lte: end };
    }

    if (status) {
      query.status = status;
    }

    let sortOption = { departureTime: 1 };
    if (sort === 'price_asc') sortOption = { 'price.economy': 1 };
    if (sort === 'price_desc') sortOption = { 'price.economy': -1 };

    const flights = await Flight.find(query).sort(sortOption);
    res.json({ flights });
  } catch (err) {
    next(err);
  }
};

exports.getFlightById = async (req, res, next) => {
  try {
    const flight = await Flight.findById(req.params.id);
    if (!flight) {
      return res.status(404).json({ message: 'Flight not found' });
    }
    res.json({ flight });
  } catch (err) {
    next(err);
  }
};

exports.createFlight = async (req, res, next) => {
  try {
    const flight = await Flight.create(req.body);
    emitFlightCreated(req.app.get('io'), flight);
    res.status(201).json({ flight });
  } catch (err) {
    next(err);
  }
};

exports.updateFlight = async (req, res, next) => {
  try {
    const flight = await Flight.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!flight) {
      return res.status(404).json({ message: 'Flight not found' });
    }
    emitFlightUpdated(req.app.get('io'), flight);
    res.json({ flight });
  } catch (err) {
    next(err);
  }
};

exports.deleteFlight = async (req, res, next) => {
  try {
    const flight = await Flight.findById(req.params.id);
    if (!flight) {
      return res.status(404).json({ message: 'Flight not found' });
    }

    const activeBookings = await Booking.countDocuments({
      flight: flight._id,
      status: { $ne: 'Cancelled' },
    });
    if (activeBookings > 0) {
      return res.status(400).json({
        message: 'Cannot delete flight with active bookings. Cancel bookings or mark flight Cancelled instead.',
      });
    }

    await flight.deleteOne();
    emitFlightDeleted(req.app.get('io'), req.params.id);
    res.json({ message: 'Flight deleted successfully' });
  } catch (err) {
    next(err);
  }
};
