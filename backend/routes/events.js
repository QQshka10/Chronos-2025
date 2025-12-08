const express = require('express');
const {
  getEvents,
  getEvent,
  createEvent,
  createQuickEvent,
  updateEvent,
  deleteEvent,
  toggleEventCompletion,
  inviteToEvent
} = require('../controllers/eventController');
const authMiddleware = require('../middleware/auth');
const { 
  validateEvent, 
  validateId, 
  validateInvitations,
  validateEventQuery 
} = require('../middleware/validation');

const router = express.Router();

router.use(authMiddleware);

router.get('/', validateEventQuery, getEvents);

router.get('/:id', validateId, getEvent);

router.post('/', validateEvent, createEvent);

router.post('/quick', validateEvent, createQuickEvent);

router.put('/:id', validateId, validateEvent, updateEvent);

router.delete('/:id', validateId, deleteEvent);

router.patch('/:id/toggle-completion', validateId, toggleEventCompletion);

router.post('/:id/invite', validateId, validateInvitations, inviteToEvent);

module.exports = router;