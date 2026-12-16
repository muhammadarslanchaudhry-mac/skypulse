const mongoose = require('mongoose');

const passengerSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Passenger full name is required'],
      trim: true,
    },
    passportNumber: {
      type: String,
      required: [true, 'Passport or ID number is required'],
      trim: true,
      uppercase: true,
    },
    seatNumber: {
      type: String,
      required: [true, 'Seat number is required'],
      trim: true,
      uppercase: true,
    },
    cabinClass: {
      type: String,
      enum: ['economy', 'business', 'first'],
      default: 'economy',
    },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingReference: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    flight: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Flight',
      required: true,
    },
    passengers: {
      type: [passengerSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one passenger is required',
      },
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['Confirmed', 'Checked-In', 'Cancelled'],
      default: 'Confirmed',
    },
    paymentStatus: {
      type: String,
      enum: ['Paid', 'Refunded'],
      default: 'Paid',
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
    specialRequests: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
