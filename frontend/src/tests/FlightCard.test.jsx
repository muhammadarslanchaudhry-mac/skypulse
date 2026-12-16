import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import FlightCard from '../components/FlightCard';

describe('FlightCard Component', () => {
  const mockFlight = {
    _id: 'f1',
    flightNumber: 'SP-101',
    airline: 'SkyPulse Airways',
    aircraft: 'Boeing 787-9',
    terminal: 'T5',
    gate: 'A14',
    status: 'Scheduled',
    totalSeats: 48,
    bookedSeats: ['1A', '2B'],
    origin: { code: 'LHR', city: 'London' },
    destination: { code: 'DXB', city: 'Dubai' },
    departureTime: '2026-12-20T09:00:00.000Z',
    arrivalTime: '2026-12-20T16:00:00.000Z',
    price: { economy: 480, business: 1450, first: 2900 },
  };

  test('renders flight route, price, and available seat count', () => {
    render(
      <MemoryRouter>
        <FlightCard flight={mockFlight} />
      </MemoryRouter>
    );

    expect(screen.getByText('SP-101')).toBeInTheDocument();
    expect(screen.getByText('LHR')).toBeInTheDocument();
    expect(screen.getByText('DXB')).toBeInTheDocument();
    expect(screen.getByText('$480')).toBeInTheDocument();
    expect(screen.getByText('46 seats left')).toBeInTheDocument();
  });
});
