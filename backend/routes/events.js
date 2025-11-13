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

// Все роуты требуют аутентификации
router.use(authMiddleware);

// @route   GET /api/events
// @desc    Get events with filtering and pagination
// @access  Private
router.get('/', validateEventQuery, getEvents);

// @route   GET /api/events/:id
// @desc    Get single event
// @access  Private
router.get('/:id', validateId, getEvent);

// @route   POST /api/events
// @desc    Create new event
// @access  Private
router.post('/', validateEvent, createEvent);

// @route   POST /api/events/quick
// @desc    Create quick event (from calendar click)
// @access  Private
router.post('/quick', validateEvent, createQuickEvent);

// @route   PUT /api/events/:id
// @desc    Update event
// @access  Private
router.put('/:id', validateId, validateEvent, updateEvent);

// @route   DELETE /api/events/:id
// @desc    Delete event
// @access  Private
router.delete('/:id', validateId, deleteEvent);

// @route   PATCH /api/events/:id/toggle-completion
// @desc    Toggle task completion status
// @access  Private
router.patch('/:id/toggle-completion', validateId, toggleEventCompletion);

// @route   POST /api/events/:id/invite
// @desc    Send event invitations via email
// @access  Private
router.post('/:id/invite', validateId, validateInvitations, inviteToEvent);

module.exports = router;