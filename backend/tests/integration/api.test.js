const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../../src/app');
const User = require('../../src/models/User');
const Flight = require('../../src/models/Flight');

let mongoServer;
let customerToken;
let adminToken;
let sampleFlightId;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  const admin = await User.create({
    name: 'Admin Tester',
    email: 'admin@test.com',
    password: 'Password123!',
    role: 'admin',
  });
  const loginAdmin = await request(app)
    .post('/api/auth/login')
    .send({ email: admin.email, password: 'Password123!' });
  adminToken = loginAdmin.body.token;
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('Air Travel Booking API Integration Tests', () => {
  test('GET /api/health returns service status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('POST /api/auth/register creates a customer and returns JWT', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Zara Khan',
      email: 'zara@test.com',
      password: 'Password123!',
      passportNumber: 'PK112233',
    });
    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('customer');
    customerToken = res.body.token;
  });

  test('POST /api/flights rejects customer role with 403', async () => {
    const res = await request(app)
      .post('/api/flights')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ flightNumber: 'SP-999' });
    expect(res.statusCode).toBe(403);
  });

  test('POST /api/flights allows admin to create a flight', async () => {
    const dep = new Date(Date.now() + 86400000).toISOString();
    const arr = new Date(Date.now() + 97200000).toISOString();

    const res = await request(app)
      .post('/api/flights')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        flightNumber: 'SP-888',
        airline: 'SkyPulse Airways',
        origin: { code: 'LHR', city: 'London' },
        destination: { code: 'DXB', city: 'Dubai' },
        departureTime: dep,
        arrivalTime: arr,
        price: { economy: 400, business: 1200, first: 2400 },
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.flight.flightNumber).toBe('SP-888');
    sampleFlightId = res.body.flight._id;
  });

  test('POST /api/bookings books seats and prevents double booking', async () => {
    const payload = {
      flightId: sampleFlightId,
      passengers: [
        { fullName: 'Zara Khan', passportNumber: 'PK112233', seatNumber: '5A' },
      ],
    };

    const firstRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send(payload);

    expect(firstRes.statusCode).toBe(201);
    expect(firstRes.body.booking.totalPrice).toBe(400);

    const duplicateRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${customerToken}`)
      .send(payload);

    expect(duplicateRes.statusCode).toBe(409);

    const updatedFlight = await Flight.findById(sampleFlightId);
    expect(updatedFlight.bookedSeats).toContain('5A');
  });

  test('DELETE /api/bookings/:id cancels booking and releases seat', async () => {
    const myRes = await request(app)
      .get('/api/bookings/my')
      .set('Authorization', `Bearer ${customerToken}`);

    const bookingId = myRes.body.bookings[0]._id;

    const cancelRes = await request(app)
      .delete(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${customerToken}`);

    expect(cancelRes.statusCode).toBe(200);
    expect(cancelRes.body.booking.status).toBe('Cancelled');
    expect(cancelRes.body.booking.paymentStatus).toBe('Refunded');

    const updatedFlight = await Flight.findById(sampleFlightId);
    expect(updatedFlight.bookedSeats).not.toContain('5A');
  });
});
