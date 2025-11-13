const { Calendar } = require('../models');

// Middleware для проверки доступа к календарю
const calendarPermissions = {
  // Проверяет что пользователь имеет доступ к календарю (владелец или участник)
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

      // Проверяем доступ
      if (!calendar.hasAccess(userId)) {
        return res.status(403).json({
          success: false,
          message: 'No access to this calendar'
        });
      }

      // Сохраняем календарь в запросе для последующего использования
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

  // Проверяет что пользователь может редактировать календарь (владелец или editor)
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

      // Проверяем права на редактирование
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

  // Проверяет что пользователь является владельцем календаря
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

      // Проверяем что пользователь владелец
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