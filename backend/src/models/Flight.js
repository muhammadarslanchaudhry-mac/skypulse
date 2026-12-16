const mongoose = require('mongoose');

const airportSubSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, uppercase: true, trim: true, maxlength: 4 },
    city: { type: String, required: true, trim: true },
    airport: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const flightSchema = new mongoose.Schema(
  {
    flightNumber: {
      type: String,
      required: [true, 'Flight number is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    airline: {
      type: String,
      required: [true, 'Airline name is required'],
      trim: true,
      default: 'SkyPulse Airways',
    },
    origin: {
      type: airportSubSchema,
      required: true,
    },
    destination: {
      type: airportSubSchema,
      required: true,
    },
    departureTime: {
      type: Date,
      required: [true, 'Departure time is required'],
    },
    arrivalTime: {
      type: Date,
      required: [true, 'Arrival time is required'],
    },
    aircraft: {
      type: String,
      trim: true,
      default: 'Boeing 787-9 Dreamliner',
    },
    gate: {
      type: String,
      trim: true,
      default: 'A12',
    },
    terminal: {
      type: String,
      trim: true,
      default: 'T1',
    },
    totalSeats: {
      type: Number,
      required: true,
      default: 48,
      min: 6,
    },
    bookedSeats: {
      type: [String],
      default: [],
    },
    price: {
      economy: { type: Number, required: true, min: 1 },
      business: { type: Number, required: true, min: 1 },
      first: { type: Number, required: true, min: 1 },
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Boarding', 'Delayed', 'Departed', 'Cancelled'],
      default: 'Scheduled',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

flightSchema.virtual('availableSeats').get(function getAvailableSeats() {
  return Math.max(0, this.totalSeats - (this.bookedSeats ? this.bookedSeats.length : 0));
});

module.exports = mongoose.model('Flight', flightSchema);
