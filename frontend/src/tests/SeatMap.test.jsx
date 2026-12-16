import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import SeatMap from '../components/SeatMap';

describe('SeatMap Component', () => {
  test('disables booked and externally locked seats and calls onToggleSeat for available seats', () => {
    const onToggleSeat = vi.fn();
    render(
      <SeatMap
        bookedSeats={['1A']}
        lockedSeats={{ '1B': 'other-socket-id' }}
        selectedSeats={['5A']}
        mySocketId="my-socket-id"
        onToggleSeat={onToggleSeat}
      />
    );

    expect(screen.getByText('1A')).toBeDisabled();
    fireEvent.click(screen.getByText('5B'));
    expect(onToggleSeat).toHaveBeenCalledWith('5B');
  });
});
