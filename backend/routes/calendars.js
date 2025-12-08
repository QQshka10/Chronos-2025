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

router.get('/', getUserCalendars);

router.post('/', validateCalendar, createCalendar);

router.put('/:id', validateId, validateCalendar, calendarPermissions.canEdit, updateCalendar);

router.delete('/:id', validateId, calendarPermissions.isOwner, deleteCalendar);

router.post('/:id/share', validateId, calendarPermissions.isOwner, shareCalendar);

router.delete('/:id/participants/:userId', validateId, calendarPermissions.isOwner, removeParticipant);

module.exports = router;