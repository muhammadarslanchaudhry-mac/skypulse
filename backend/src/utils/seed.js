const User = require('../models/User');
const Flight = require('../models/Flight');
const connectDB = require('../config/db');
require('dotenv').config();

const addHours = (base, hours) => new Date(base.getTime() + hours * 3600 * 1000);

const seedIfEmpty = async () => {
  const flightCount = await Flight.countDocuments();
  const userCount = await User.countDocuments();

  if (userCount === 0) {
    await User.create([
      {
        name: 'System Admin',
        email: 'admin@skypulse.com',
        password: 'Admin123!',
        role: 'admin',
        phone: '+44 20 7946 0921',
        passportNumber: 'ADM990122',
      },
      {
        name: 'Ali Hassan',
        email: 'ali@skypulse.com',
        password: 'Customer123!',
        role: 'customer',
        phone: '+92 300 1234567',
        passportNumber: 'PK4829104',
      },
    ]);
    console.log('Seeded default admin and customer accounts.');
  }

  if (flightCount === 0) {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 3600 * 1000);

    const sampleFlights = [
      {
        flightNumber: 'SP-101',
        airline: 'SkyPulse Airways',
        origin: { code: 'LHR', city: 'London', airport: 'Heathrow Airport' },
        destination: { code: 'DXB', city: 'Dubai', airport: 'Dubai International' },
        departureTime: addHours(tomorrow, 9),
        arrivalTime: addHours(tomorrow, 16),
        aircraft: 'Boeing 787-9 Dreamliner',
        gate: 'A14',
        terminal: 'T5',
        totalSeats: 48,
        bookedSeats: ['1A', '3C', '5B', '5C', '7D'],
        price: { economy: 480, business: 1450, first: 2900 },
        status: 'Scheduled',
      },
      {
        flightNumber: 'SP-204',
        airline: 'SkyPulse Airways',
        origin: { code: 'LHR', city: 'London', airport: 'Heathrow Airport' },
        destination: { code: 'JFK', city: 'New York', airport: 'John F. Kennedy Intl' },
        departureTime: addHours(tomorrow, 11),
        arrivalTime: addHours(tomorrow, 19),
        aircraft: 'Airbus A350-1000',
        gate: 'B08',
        terminal: 'T3',
        totalSeats: 48,
        bookedSeats: ['2B', '4A', '6E', '8F'],
        price: { economy: 540, business: 1680, first: 3250 },
        status: 'Boarding',
      },
      {
        flightNumber: 'SP-308',
        airline: 'SkyPulse Airways',
        origin: { code: 'DXB', city: 'Dubai', airport: 'Dubai International' },
        destination: { code: 'ISB', city: 'Islamabad', airport: 'Islamabad International' },
        departureTime: addHours(tomorrow, 14),
        arrivalTime: addHours(tomorrow, 17.5),
        aircraft: 'Boeing 777-300ER',
        gate: 'C22',
        terminal: 'T3',
        totalSeats: 48,
        bookedSeats: ['1D', '5A', '6B'],
        price: { economy: 290, business: 890, first: 1750 },
        status: 'Scheduled',
      },
      {
        flightNumber: 'SP-412',
        airline: 'SkyPulse Regional',
        origin: { code: 'MAN', city: 'Manchester', airport: 'Manchester Airport' },
        destination: { code: 'IST', city: 'Istanbul', airport: 'Istanbul Airport' },
        departureTime: addHours(tomorrow, 16),
        arrivalTime: addHours(tomorrow, 20),
        aircraft: 'Airbus A321neo',
        gate: 'D04',
        terminal: 'T2',
        totalSeats: 48,
        bookedSeats: ['3A', '7C'],
        price: { economy: 210, business: 620, first: 1180 },
        status: 'Delayed',
      },
      {
        flightNumber: 'SP-519',
        airline: 'SkyPulse Airways',
        origin: { code: 'JFK', city: 'New York', airport: 'John F. Kennedy Intl' },
        destination: { code: 'LHR', city: 'London', airport: 'Heathrow Airport' },
        departureTime: addHours(tomorrow, 20),
        arrivalTime: addHours(tomorrow, 27),
        aircraft: 'Boeing 787-9 Dreamliner',
        gate: 'A03',
        terminal: 'T4',
        totalSeats: 48,
        bookedSeats: ['2A', '4D', '8A', '8B'],
        price: { economy: 520, business: 1600, first: 3100 },
        status: 'Scheduled',
      },
      {
        flightNumber: 'SP-625',
        airline: 'SkyPulse Airways',
        origin: { code: 'ISB', city: 'Islamabad', airport: 'Islamabad International' },
        destination: { code: 'LHR', city: 'London', airport: 'Heathrow Airport' },
        departureTime: addHours(tomorrow, 22),
        arrivalTime: addHours(tomorrow, 30),
        aircraft: 'Boeing 777-300ER',
        gate: 'B11',
        terminal: 'T1',
        totalSeats: 48,
        bookedSeats: ['1B', '3D', '5E'],
        price: { economy: 610, business: 1790, first: 3400 },
        status: 'Scheduled',
      },
      {
        flightNumber: 'SP-702',
        airline: 'SkyPulse Airways',
        origin: { code: 'LHE', city: 'Lahore', airport: 'Allama Iqbal International' },
        destination: { code: 'DXB', city: 'Dubai', airport: 'Dubai International' },
        departureTime: addHours(tomorrow, 10),
        arrivalTime: addHours(tomorrow, 13.5),
        aircraft: 'Airbus A321neo',
        gate: 'A07',
        terminal: 'T1',
        totalSeats: 48,
        bookedSeats: ['1A', '5D', '6A'],
        price: { economy: 260, business: 780, first: 1520 },
        status: 'Scheduled',
      },
      {
        flightNumber: 'SP-715',
        airline: 'SkyPulse Airways',
        origin: { code: 'KHI', city: 'Karachi', airport: 'Jinnah International' },
        destination: { code: 'DXB', city: 'Dubai', airport: 'Dubai International' },
        departureTime: addHours(tomorrow, 12),
        arrivalTime: addHours(tomorrow, 14.5),
        aircraft: 'Boeing 737 MAX 8',
        gate: 'C05',
        terminal: 'T1',
        totalSeats: 48,
        bookedSeats: ['2C', '5F'],
        price: { economy: 230, business: 710, first: 1390 },
        status: 'Boarding',
      },
      {
        flightNumber: 'SP-809',
        airline: 'SkyPulse Airways',
        origin: { code: 'LHE', city: 'Lahore', airport: 'Allama Iqbal International' },
        destination: { code: 'JED', city: 'Jeddah', airport: 'King Abdulaziz International' },
        departureTime: addHours(tomorrow, 18),
        arrivalTime: addHours(tomorrow, 23),
        aircraft: 'Boeing 777-300ER',
        gate: 'B02',
        terminal: 'T1',
        totalSeats: 48,
        bookedSeats: ['3B', '4C', '7A'],
        price: { economy: 340, business: 980, first: 1890 },
        status: 'Scheduled',
      },
      {
        flightNumber: 'SP-910',
        airline: 'SkyPulse Airways',
        origin: { code: 'DXB', city: 'Dubai', airport: 'Dubai International' },
        destination: { code: 'LHE', city: 'Lahore', airport: 'Allama Iqbal International' },
        departureTime: addHours(tomorrow, 21),
        arrivalTime: addHours(tomorrow, 24),
        aircraft: 'Airbus A321neo',
        gate: 'D12',
        terminal: 'T3',
        totalSeats: 48,
        bookedSeats: ['1C', '6D'],
        price: { economy: 275, business: 810, first: 1580 },
        status: 'Scheduled',
      },
    ];

    await Flight.insertMany(sampleFlights);
    console.log(`Seeded ${sampleFlights.length} sample flights.`);
  }
};

if (require.main === module) {
  connectDB()
    .then(seedIfEmpty)
    .then(() => {
      console.log('Database seeding complete.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seeding failed:', err);
      process.exit(1);
    });
}

module.exports = seedIfEmpty;
