const crypto = require('crypto');

/**
 * Generate a unique 6-character booking reference prefixed with SKY-.
 * @returns {string}
 */
const generateBookingReference = () => {
  const token = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SKY-${token}`;
};

/**
 * Determine cabin class from seat row number (rows 1-2 first, 3-4 business, 5+ economy)
 * or fallback to explicit cabinClass if valid.
 * @param {string} seatNumber
 * @param {string} [explicitClass]
 * @returns {'economy'|'business'|'first'}
 */
const resolveCabinClass = (seatNumber, explicitClass) => {
  if (explicitClass && ['economy', 'business', 'first'].includes(explicitClass)) {
    return explicitClass;
  }
  const row = parseInt(String(seatNumber).replace(/[^0-9]/g, ''), 10);
  if (row >= 1 && row <= 2) return 'first';
  if (row >= 3 && row <= 4) return 'business';
  return 'economy';
};

/**
 * Calculate total booking price across all passengers based on flight fare tiers.
 * @param {Array<{seatNumber: string, cabinClass?: string}>} passengers
 * @param {{economy: number, business: number, first: number}} priceMap
 * @returns {number}
 */
const calculateBookingTotal = (passengers, priceMap) => {
  if (!Array.isArray(passengers) || passengers.length === 0) {
    throw new Error('Passengers list must be a non-empty array');
  }
  if (!priceMap || typeof priceMap.economy !== 'number') {
    throw new Error('Invalid flight price configuration');
  }

  return passengers.reduce((sum, passenger) => {
    const cabin = resolveCabinClass(passenger.seatNumber, passenger.cabinClass);
    const tierPrice = priceMap[cabin] ?? priceMap.economy;
    return sum + tierPrice;
  }, 0);
};

module.exports = {
  generateBookingReference,
  resolveCabinClass,
  calculateBookingTotal,
};
