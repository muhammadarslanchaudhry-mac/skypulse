const express = require('express');
const {
  getFlights,
  getFlightById,
  createFlight,
  updateFlight,
  deleteFlight,
} = require('../controllers/flightController');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/', getFlights);
router.get('/:id', getFlightById);
router.post('/', protect, authorizeRoles('admin'), createFlight);
router.put('/:id', protect, authorizeRoles('admin'), updateFlight);
router.delete('/:id', protect, authorizeRoles('admin'), deleteFlight);

module.exports = router;
