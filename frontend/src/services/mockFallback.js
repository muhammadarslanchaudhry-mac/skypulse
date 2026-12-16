const STORAGE_KEY = 'skypulse_cloud_demo_db_v2';

const addHours = (hours) => new Date(Date.now() + (24 + hours) * 3600 * 1000).toISOString();

const createInitialDb = () => ({
  users: [
    {
      id: 'u-admin-1',
      name: 'System Admin',
      email: 'admin@skypulse.com',
      password: 'Admin123!',
      role: 'admin',
      phone: '+44 20 7946 0921',
      passportNumber: 'ADM990122',
    },
    {
      id: 'u-cust-1',
      name: 'Ali Hassan',
      email: 'ali@skypulse.com',
      password: 'Customer123!',
      role: 'customer',
      phone: '+92 300 1234567',
      passportNumber: 'PK4829104',
    },
  ],
  flights: [
    {
      _id: 'f-sp-101',
      flightNumber: 'SP-101',
      airline: 'SkyPulse Airways',
      origin: { code: 'LHR', city: 'London', airport: 'Heathrow Airport' },
      destination: { code: 'DXB', city: 'Dubai', airport: 'Dubai International' },
      departureTime: addHours(9),
      arrivalTime: addHours(16),
      aircraft: 'Boeing 787-9 Dreamliner',
      gate: 'A14',
      terminal: 'T5',
      totalSeats: 48,
      bookedSeats: ['1A', '3C', '5B', '5C', '7D'],
      price: { economy: 480, business: 1450, first: 2900 },
      status: 'Scheduled',
    },
    {
      _id: 'f-sp-204',
      flightNumber: 'SP-204',
      airline: 'SkyPulse Airways',
      origin: { code: 'LHR', city: 'London', airport: 'Heathrow Airport' },
      destination: { code: 'JFK', city: 'New York', airport: 'John F. Kennedy Intl' },
      departureTime: addHours(11),
      arrivalTime: addHours(19),
      aircraft: 'Airbus A350-1000',
      gate: 'B08',
      terminal: 'T3',
      totalSeats: 48,
      bookedSeats: ['2B', '4A', '6E', '8F'],
      price: { economy: 540, business: 1680, first: 3250 },
      status: 'Boarding',
    },
    {
      _id: 'f-sp-308',
      flightNumber: 'SP-308',
      airline: 'SkyPulse Airways',
      origin: { code: 'DXB', city: 'Dubai', airport: 'Dubai International' },
      destination: { code: 'ISB', city: 'Islamabad', airport: 'Islamabad International' },
      departureTime: addHours(14),
      arrivalTime: addHours(17.5),
      aircraft: 'Boeing 777-300ER',
      gate: 'C22',
      terminal: 'T3',
      totalSeats: 48,
      bookedSeats: ['1D', '5A', '6B'],
      price: { economy: 290, business: 890, first: 1750 },
      status: 'Scheduled',
    },
    {
      _id: 'f-sp-412',
      flightNumber: 'SP-412',
      airline: 'SkyPulse Regional',
      origin: { code: 'MAN', city: 'Manchester', airport: 'Manchester Airport' },
      destination: { code: 'IST', city: 'Istanbul', airport: 'Istanbul Airport' },
      departureTime: addHours(16),
      arrivalTime: addHours(20),
      aircraft: 'Airbus A321neo',
      gate: 'D04',
      terminal: 'T2',
      totalSeats: 48,
      bookedSeats: ['3A', '7C'],
      price: { economy: 210, business: 620, first: 1180 },
      status: 'Delayed',
    },
    {
      _id: 'f-sp-519',
      flightNumber: 'SP-519',
      airline: 'SkyPulse Airways',
      origin: { code: 'JFK', city: 'New York', airport: 'John F. Kennedy Intl' },
      destination: { code: 'LHR', city: 'London', airport: 'Heathrow Airport' },
      departureTime: addHours(20),
      arrivalTime: addHours(27),
      aircraft: 'Boeing 787-9 Dreamliner',
      gate: 'A03',
      terminal: 'T4',
      totalSeats: 48,
      bookedSeats: ['2A', '4D', '8A', '8B'],
      price: { economy: 520, business: 1600, first: 3100 },
      status: 'Scheduled',
    },
    {
      _id: 'f-sp-625',
      flightNumber: 'SP-625',
      airline: 'SkyPulse Airways',
      origin: { code: 'ISB', city: 'Islamabad', airport: 'Islamabad International' },
      destination: { code: 'LHR', city: 'London', airport: 'Heathrow Airport' },
      departureTime: addHours(22),
      arrivalTime: addHours(30),
      aircraft: 'Boeing 777-300ER',
      gate: 'B11',
      terminal: 'T1',
      totalSeats: 48,
      bookedSeats: ['1B', '3D', '5E'],
      price: { economy: 610, business: 1790, first: 3400 },
      status: 'Scheduled',
    },
    {
      _id: 'f-sp-702',
      flightNumber: 'SP-702',
      airline: 'SkyPulse Airways',
      origin: { code: 'LHE', city: 'Lahore', airport: 'Allama Iqbal International' },
      destination: { code: 'DXB', city: 'Dubai', airport: 'Dubai International' },
      departureTime: addHours(10),
      arrivalTime: addHours(13.5),
      aircraft: 'Airbus A321neo',
      gate: 'A07',
      terminal: 'T1',
      totalSeats: 48,
      bookedSeats: ['1A', '5D', '6A'],
      price: { economy: 260, business: 780, first: 1520 },
      status: 'Scheduled',
    },
    {
      _id: 'f-sp-715',
      flightNumber: 'SP-715',
      airline: 'SkyPulse Airways',
      origin: { code: 'KHI', city: 'Karachi', airport: 'Jinnah International' },
      destination: { code: 'DXB', city: 'Dubai', airport: 'Dubai International' },
      departureTime: addHours(12),
      arrivalTime: addHours(14.5),
      aircraft: 'Boeing 737 MAX 8',
      gate: 'C05',
      terminal: 'T1',
      totalSeats: 48,
      bookedSeats: ['2C', '5F'],
      price: { economy: 230, business: 710, first: 1390 },
      status: 'Boarding',
    },
    {
      _id: 'f-sp-809',
      flightNumber: 'SP-809',
      airline: 'SkyPulse Airways',
      origin: { code: 'LHE', city: 'Lahore', airport: 'Allama Iqbal International' },
      destination: { code: 'JED', city: 'Jeddah', airport: 'King Abdulaziz International' },
      departureTime: addHours(18),
      arrivalTime: addHours(23),
      aircraft: 'Boeing 777-300ER',
      gate: 'B02',
      terminal: 'T1',
      totalSeats: 48,
      bookedSeats: ['3B', '4C', '7A'],
      price: { economy: 340, business: 980, first: 1890 },
      status: 'Scheduled',
    },
    {
      _id: 'f-sp-910',
      flightNumber: 'SP-910',
      airline: 'SkyPulse Airways',
      origin: { code: 'DXB', city: 'Dubai', airport: 'Dubai International' },
      destination: { code: 'LHE', city: 'Lahore', airport: 'Allama Iqbal International' },
      departureTime: addHours(21),
      arrivalTime: addHours(24),
      aircraft: 'Airbus A321neo',
      gate: 'D12',
      terminal: 'T3',
      totalSeats: 48,
      bookedSeats: ['1C', '6D'],
      price: { economy: 275, business: 810, first: 1580 },
      status: 'Scheduled',
    },
  ],
  bookings: [],
});

const loadDb = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  const initial = createInitialDb();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
};

const saveDb = (db) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
};

const getCabinClass = (seatNumber, explicit) => {
  if (explicit && ['economy', 'business', 'first'].includes(explicit)) return explicit;
  const row = parseInt(String(seatNumber).replace(/[^0-9]/g, ''), 10);
  if (row >= 1 && row <= 2) return 'first';
  if (row >= 3 && row <= 4) return 'business';
  return 'economy';
};

const currentUserFromToken = (db) => {
  const token = localStorage.getItem('skypulse_token');
  if (!token || !token.startsWith('demo-jwt-')) return null;
  const id = token.replace('demo-jwt-', '');
  return db.users.find((u) => u.id === id) || null;
};

const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone || '',
  passportNumber: u.passportNumber || '',
  role: u.role,
});

const makeError = (status, message) => {
  const err = new Error(message);
  err.response = { status, data: { message } };
  return err;
};

export const handleFallbackRequest = async (config) => {
  const db = loadDb();
  const method = (config.method || 'get').toLowerCase();
  const url = (config.url || '').replace(/^\/api/, '');
  const body = typeof config.data === 'string' ? JSON.parse(config.data || '{}') : config.data || {};
  const params = config.params || {};

  // AUTH
  if (url === '/auth/register' && method === 'post') {
    if (!body.name || !body.email || !body.password) {
      throw makeError(400, 'Name, email, and password are required');
    }
    const email = body.email.toLowerCase().trim();
    if (db.users.some((u) => u.email === email)) {
      throw makeError(409, 'An account with this email already exists');
    }
    const user = {
      id: `u-${Date.now()}`,
      name: body.name.trim(),
      email,
      password: body.password,
      phone: body.phone || '',
      passportNumber: body.passportNumber || '',
      role: 'customer',
    };
    db.users.push(user);
    saveDb(db);
    return { data: { token: `demo-jwt-${user.id}`, user: publicUser(user) } };
  }

  if (url === '/auth/login' && method === 'post') {
    const email = (body.email || '').toLowerCase().trim();
    const user = db.users.find((u) => u.email === email && u.password === body.password);
    if (!user) throw makeError(401, 'Invalid email or password');
    return { data: { token: `demo-jwt-${user.id}`, user: publicUser(user) } };
  }

  if (url === '/auth/me' && method === 'get') {
    const user = currentUserFromToken(db);
    if (!user) throw makeError(401, 'Not authorized');
    return { data: { user: publicUser(user) } };
  }

  // FLIGHTS
  if (url === '/flights' && method === 'get') {
    let list = [...db.flights];
    if (params.origin) {
      const q = params.origin.toLowerCase();
      list = list.filter(
        (f) => f.origin.code.toLowerCase().includes(q) || f.origin.city.toLowerCase().includes(q)
      );
    }
    if (params.destination) {
      const q = params.destination.toLowerCase();
      list = list.filter(
        (f) =>
          f.destination.code.toLowerCase().includes(q) ||
          f.destination.city.toLowerCase().includes(q)
      );
    }
    if (params.date) {
      const exactMatches = list.filter((f) => f.departureTime.slice(0, 10) === params.date);
      if (exactMatches.length > 0) {
        list = exactMatches;
      } else if (list.length > 0) {
        // Project recurring daily route schedule onto the user's selected date
        list = list.map((f) => {
          const origDep = new Date(f.departureTime);
          const durationMs = new Date(f.arrivalTime) - origDep;
          const timePart = f.departureTime.slice(10);
          const projectedDep = new Date(`${params.date}${timePart}`);
          const projectedArr = new Date(projectedDep.getTime() + durationMs);
          return {
            ...f,
            departureTime: projectedDep.toISOString(),
            arrivalTime: projectedArr.toISOString(),
          };
        });
      }
    }
    if (params.sort === 'price_asc') list.sort((a, b) => a.price.economy - b.price.economy);
    else if (params.sort === 'price_desc') list.sort((a, b) => b.price.economy - a.price.economy);
    else list.sort((a, b) => new Date(a.departureTime) - new Date(b.departureTime));

    return { data: { flights: list } };
  }

  if (url.startsWith('/flights/') && method === 'get') {
    const id = url.split('/')[2];
    const flight = db.flights.find((f) => f._id === id);
    if (!flight) throw makeError(404, 'Flight not found');
    return { data: { flight } };
  }

  if (url === '/flights' && method === 'post') {
    const user = currentUserFromToken(db);
    if (!user || user.role !== 'admin') throw makeError(403, 'Admin access required');
    const newFlight = {
      _id: `f-${Date.now()}`,
      flightNumber: (body.flightNumber || 'SP-900').toUpperCase(),
      airline: body.airline || 'SkyPulse Airways',
      origin: body.origin,
      destination: body.destination,
      departureTime: body.departureTime,
      arrivalTime: body.arrivalTime,
      aircraft: body.aircraft || 'Boeing 787-9 Dreamliner',
      gate: body.gate || 'A10',
      terminal: body.terminal || 'T1',
      totalSeats: 48,
      bookedSeats: [],
      price: body.price || { economy: 450, business: 1350, first: 2700 },
      status: 'Scheduled',
    };
    db.flights.unshift(newFlight);
    saveDb(db);
    return { data: { flight: newFlight } };
  }

  if (url.startsWith('/flights/') && method === 'put') {
    const user = currentUserFromToken(db);
    if (!user || user.role !== 'admin') throw makeError(403, 'Admin access required');
    const id = url.split('/')[2];
    const idx = db.flights.findIndex((f) => f._id === id);
    if (idx === -1) throw makeError(404, 'Flight not found');
    db.flights[idx] = { ...db.flights[idx], ...body };
    saveDb(db);
    return { data: { flight: db.flights[idx] } };
  }

  if (url.startsWith('/flights/') && method === 'delete') {
    const user = currentUserFromToken(db);
    if (!user || user.role !== 'admin') throw makeError(403, 'Admin access required');
    const id = url.split('/')[2];
    db.flights = db.flights.filter((f) => f._id !== id);
    saveDb(db);
    return { data: { message: 'Flight deleted successfully' } };
  }

  // BOOKINGS
  if (url === '/bookings' && method === 'post') {
    const user = currentUserFromToken(db);
    if (!user) throw makeError(401, 'Please sign in to book');
    const flight = db.flights.find((f) => f._id === body.flightId);
    if (!flight) throw makeError(404, 'Flight not found');

    const requestedSeats = (body.passengers || []).map((p) => p.seatNumber.toUpperCase());
    if (requestedSeats.some((s) => flight.bookedSeats.includes(s))) {
      throw makeError(409, 'One or more selected seats are already booked');
    }

    flight.bookedSeats.push(...requestedSeats);
    const passengers = body.passengers.map((p) => ({
      ...p,
      seatNumber: p.seatNumber.toUpperCase(),
      cabinClass: getCabinClass(p.seatNumber, p.cabinClass),
    }));
    const totalPrice = passengers.reduce(
      (sum, p) => sum + (flight.price[p.cabinClass] || flight.price.economy),
      0
    );

    const booking = {
      _id: `b-${Date.now()}`,
      bookingReference: `SKY-${Math.random().toString(16).slice(2, 8).toUpperCase()}`,
      user: user.id,
      flight: flight._id,
      passengers,
      totalPrice,
      status: 'Confirmed',
      paymentStatus: 'Paid',
      specialRequests: body.specialRequests || '',
      createdAt: new Date().toISOString(),
    };
    db.bookings.unshift(booking);
    saveDb(db);
    return { data: { booking: { ...booking, flight } } };
  }

  if (url === '/bookings/my' && method === 'get') {
    const user = currentUserFromToken(db);
    if (!user) throw makeError(401, 'Not authorized');
    const list = db.bookings
      .filter((b) => b.user === user.id)
      .map((b) => ({ ...b, flight: db.flights.find((f) => f._id === b.flight) || null }));
    return { data: { bookings: list } };
  }

  if (url === '/bookings' && method === 'get') {
    const user = currentUserFromToken(db);
    if (!user || user.role !== 'admin') throw makeError(403, 'Admin access required');
    const list = db.bookings.map((b) => ({
      ...b,
      flight: db.flights.find((f) => f._id === b.flight) || null,
    }));
    return { data: { bookings: list } };
  }

  if (url.startsWith('/bookings/') && method === 'put') {
    const id = url.split('/')[2];
    const booking = db.bookings.find((b) => b._id === id);
    if (!booking) throw makeError(404, 'Booking not found');
    if (body.status) booking.status = body.status;
    saveDb(db);
    return {
      data: {
        booking: { ...booking, flight: db.flights.find((f) => f._id === booking.flight) || null },
      },
    };
  }

  if (url.startsWith('/bookings/') && method === 'delete') {
    const id = url.split('/')[2];
    const booking = db.bookings.find((b) => b._id === id);
    if (!booking) throw makeError(404, 'Booking not found');
    booking.status = 'Cancelled';
    booking.paymentStatus = 'Refunded';
    const flight = db.flights.find((f) => f._id === booking.flight);
    if (flight) {
      const release = booking.passengers.map((p) => p.seatNumber);
      flight.bookedSeats = flight.bookedSeats.filter((s) => !release.includes(s));
    }
    saveDb(db);
    return { data: { booking: { ...booking, flight } } };
  }

  throw makeError(404, `Endpoint not found: ${url}`);
};
