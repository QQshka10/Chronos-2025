const express = require('express');
const {
  getUserCalendars,
  createCalendar,
  updateCalendar,
  deleteCalendar,
  shareCalendar,
  removeParticipant
} = require('../controllers/calendarController');
const authMiddleware = require('../middleware/auth');
const calendarPermissions = require('../middleware/calendarPermissions');
const { validateCalendar, validateId } = require('../middleware/validation');

const router = express.Router();

router.use(authMiddleware);

// @route   GET /api/calendars
// @desc    Get all user calendars (owned and shared)
// @access  Private
router.get('/', getUserCalendars);

// @route   POST /api/calendars
// @desc    Create new calendar
// @access  Private
router.post('/', validateCalendar, createCalendar);

// @route   PUT /api/calendars/:id
// @desc    Update calendar
// @access  Private
router.put('/:id', validateId, validateCalendar, calendarPermissions.canEdit, updateCalendar);

// @route   DELETE /api/calendars/:id
// @desc    Delete calendar
// @access  Private
router.delete('/:id', validateId, calendarPermissions.isOwner, deleteCalendar);

// @route   POST /api/calendars/:id/share
// @desc    Share calendar with user
// @access  Private
router.post('/:id/share', validateId, calendarPermissions.isOwner, shareCalendar);

// @route   DELETE /api/calendars/:id/participants/:userId
// @desc    Remove participant from calendar
// @access  Private
router.delete('/:id/participants/:userId', validateId, calendarPermissions.isOwner, removeParticipant);

module.exports = router;