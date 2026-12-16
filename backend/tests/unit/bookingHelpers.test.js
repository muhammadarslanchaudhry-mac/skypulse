const {
  generateBookingReference,
  resolveCabinClass,
  calculateBookingTotal,
} = require('../../src/utils/bookingHelpers');

describe('Booking Helpers Unit Tests', () => {
  test('generateBookingReference returns SKY- prefixed 6-char hex string', () => {
    const ref = generateBookingReference();
    expect(ref).toMatch(/^SKY-[A-F0-9]{6}$/);
  });

  test('resolveCabinClass infers cabin class from seat row number', () => {
    expect(resolveCabinClass('1A')).toBe('first');
    expect(resolveCabinClass('2F')).toBe('first');
    expect(resolveCabinClass('3C')).toBe('business');
    expect(resolveCabinClass('4D')).toBe('business');
    expect(resolveCabinClass('5A')).toBe('economy');
    expect(resolveCabinClass('8F')).toBe('economy');
  });

  test('resolveCabinClass respects explicit valid cabinClass', () => {
    expect(resolveCabinClass('6A', 'business')).toBe('business');
  });

  test('calculateBookingTotal sums fares across mixed cabin classes', () => {
    const prices = { economy: 300, business: 900, first: 1800 };
    const passengers = [
      { seatNumber: '1A' }, // first: 1800
      { seatNumber: '3B' }, // business: 900
      { seatNumber: '6C' }, // economy: 300
    ];
    expect(calculateBookingTotal(passengers, prices)).toBe(3000);
  });

  test('calculateBookingTotal throws on empty passenger list', () => {
    expect(() => calculateBookingTotal([], { economy: 100 })).toThrow();
  });
});
