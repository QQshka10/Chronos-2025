const express = require('express');
const {
  getHolidays,
  createHolidayCalendar,
  getHolidayCalendar
} = require('../controllers/holidayController');
const authMiddleware = require('../middleware/auth');
const { validateId, validateHolidayCalendar } = require('../middleware/validation');

const router = express.Router();

router.use(authMiddleware);

// @route   GET /api/holidays
// @desc    Get holidays for country and year
// @access  Private
router.get('/', getHolidays);

// @route   POST /api/holidays/calendar
// @desc    Create holiday events in user's calendar (new or existing)
// @access  Private
router.post('/calendar', validateHolidayCalendar, createHolidayCalendar);

// @route   GET /api/holidays/calendar
// @desc    Get user's holiday calendar
// @access  Private
router.get('/calendar', getHolidayCalendar);

module.exports = router;