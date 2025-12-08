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

router.get('/', getHolidays);

router.post('/calendar', validateHolidayCalendar, createHolidayCalendar);

router.get('/calendar', getHolidayCalendar);

module.exports = router;