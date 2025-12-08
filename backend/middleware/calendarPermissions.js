const { Calendar } = require('../models');

const calendarPermissions = {
  hasAccess: async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = req.user._id;

      const calendar = await Calendar.findById(id);
      
      if (!calendar) {
        return res.status(404).json({
          success: false,
          message: 'Calendar not found'
        });
      }

      if (!calendar.hasAccess(userId)) {
        return res.status(403).json({
          success: false,
          message: 'No access to this calendar'
        });
      }

      req.calendar = calendar;
      next();

    } catch (error) {
      console.error('Calendar access middleware error:', error);
      res.status(500).json({
        success: false,
        message: 'Error checking calendar permissions',
        error: error.message
      });
    }
  },

  canEdit: async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = req.user._id;

      const calendar = await Calendar.findById(id);
      
      if (!calendar) {
        return res.status(404).json({
          success: false,
          message: 'Calendar not found'
        });
      }

      if (!calendar.canEdit(userId)) {
        return res.status(403).json({
          success: false,
          message: 'No permission to edit this calendar'
        });
      }

      req.calendar = calendar;
      next();

    } catch (error) {
      console.error('Calendar edit middleware error:', error);
      res.status(500).json({
        success: false,
        message: 'Error checking edit permissions',
        error: error.message
      });
    }
  },

  isOwner: async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = req.user._id;

      const calendar = await Calendar.findById(id);
      
      if (!calendar) {
        return res.status(404).json({
          success: false,
          message: 'Calendar not found'
        });
      }

      if (!calendar.owner.equals(userId)) {
        return res.status(403).json({
          success: false,
          message: 'Only calendar owner can perform this action'
        });
      }

      req.calendar = calendar;
      next();

    } catch (error) {
      console.error('Calendar owner middleware error:', error);
      res.status(500).json({
        success: false,
        message: 'Error checking ownership',
        error: error.message
      });
    }
  }
};

module.exports = calendarPermissions;