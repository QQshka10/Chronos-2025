const { body, param, query, validationResult } = require('express-validator');
const { Types } = require('mongoose');

// Валидатор для обработки ошибок
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Валидация регистрации
exports.validateRegister = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  
  body('name')
    .notEmpty()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  
  handleValidationErrors
];

// Валидация логина
exports.validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  handleValidationErrors
];

// Валидация календаря
exports.validateCalendar = [
  body('name')
    .notEmpty()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Calendar name must be between 1 and 50 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Description cannot exceed 200 characters'),
  
  body('color')
    .optional()
    .matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
    .withMessage('Color must be a valid hex color'),
  
  handleValidationErrors
];

// Валидация события
exports.validateEvent = [
  body('title')
    .notEmpty()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  
  body('start')
    .isISO8601()
    .withMessage('Start date must be a valid ISO 8601 date')
    .custom((value) => {
      if (new Date(value) < new Date()) {
        throw new Error('Start date must be in the future');
      }
      return true;
    }),
  
  body('end')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid ISO 8601 date')
    .custom((value, { req }) => {
      if (value && new Date(value) <= new Date(req.body.start)) {
        throw new Error('End date must be after start date');
      }
      return true;
    }),
  
  body('type')
    .isIn(['arrangement', 'reminder', 'task'])
    .withMessage('Type must be one of: arrangement, reminder, task'),
  
  body('calendar')
    .notEmpty()
    .withMessage('Calendar is required')
    .custom((value) => {
      if (!Types.ObjectId.isValid(value)) {
        throw new Error('Invalid calendar ID');
      }
      return true;
    }),
  
  body('location')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Location cannot exceed 200 characters'),
  
  body('reminderTime')
    .optional()
    .isISO8601()
    .withMessage('Reminder time must be a valid ISO 8601 date'),
  
  body('invitedEmails')
    .optional()
    .isArray()
    .withMessage('Invited emails must be an array'),
  
  body('invitedEmails.*')
    .optional()
    .isEmail()
    .withMessage('Each invited email must be valid'),
  
  body('recurrence')
    .optional()
    .isIn(['none', 'daily', 'weekly', 'monthly', 'yearly'])
    .withMessage('Recurrence must be one of: none, daily, weekly, monthly, yearly'),
  
  handleValidationErrors
];

// Валидация ID параметров
exports.validateId = [
  param('id')
    .custom((value) => {
      if (!Types.ObjectId.isValid(value)) {
        throw new Error('Invalid ID format');
      }
      return true;
    }),
  
  handleValidationErrors
];

// Валидация email приглашений
exports.validateInvitations = [
  body('emails')
    .isArray({ min: 1 })
    .withMessage('Emails array is required with at least one email'),
  
  body('emails.*')
    .isEmail()
    .withMessage('Each email must be valid'),
  
  handleValidationErrors
];

// Валидация запросов с фильтрацией
exports.validateEventQuery = [
  query('calendar')
    .optional()
    .custom((value) => {
      if (!Types.ObjectId.isValid(value)) {
        throw new Error('Invalid calendar ID');
      }
      return true;
    }),
  
  query('type')
    .optional()
    .isIn(['arrangement', 'reminder', 'task'])
    .withMessage('Type must be one of: arrangement, reminder, task'),
  
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid ISO 8601 date'),
  
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid ISO 8601 date'),
  
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  handleValidationErrors
];

// Валидация создания календаря праздников
exports.validateHolidayCalendar = [
  body('country')
    .optional()
    .isLength({ min: 2, max: 2 })
    .withMessage('Country must be 2-letter code'),
  
  body('year')
    .optional()
    .isInt({ min: 2000, max: 2100 })
    .withMessage('Year must be between 2000 and 2100'),
  
  body('calendarId')
    .optional()
    .isMongoId()
    .withMessage('Invalid calendar ID'),
  
  handleValidationErrors
];