// В начале файла controllers/calendarController.js
const { Calendar, Event, User } = require('../models'); // ← ДОБАВЬ User
const { ObjectId } = require('mongoose').Types;

// Получить все календари пользователя (включая shared)
// calendarController.js

exports.getUserCalendars = async (req, res) => {
  try {
    // 1. Явно перетворюємо ID користувача на рядок для пошуку
    const userIdString = req.user._id.toString(); 

    // Находим календари где пользователь владелец или участник
    const calendars = await Calendar.find({
      $or: [
        { owner: userIdString }, // 👈 ВИКОРИСТОВУЄМО РЯДОК ДЛЯ OWNER
        { 'participants.user': userIdString } // 👈 ВИКОРИСТОВУЄМО РЯДОК ДЛЯ PARTICIPANTS
      ]
    })
    .populate('owner', 'name email')
    .populate('participants.user', 'name email')
    .sort({ isDefault: -1, createdAt: -1 });

    res.json({
      success: true,
      count: calendars.length,
      data: calendars // ✅ ПЕРЕКОНАЙТЕСЯ, ЩО ВИКОРИСТОВУЄТЕ КЛЮЧ 'data'
    });

  } catch (error) {
    console.error('Get calendars error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching calendars',
      error: error.message
    });
  }
};

// Создать новый календарь
exports.createCalendar = async (req, res) => {
  try {
    const { name, description, color } = req.body;
    const userId = req.user._id;

    // Проверяем обязательные поля
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Calendar name is required'
      });
    }

    // Создаем календарь
    let calendar = new Calendar({
      name,
      description,
      color: color || '#3788d8',
      owner: userId,
      participants: []
    });

    calendar = await calendar.save();

    // Заполняем данные владельца
    await calendar.populate('owner', 'name email');
    await calendar.populate('participants.user', 'name email'); 

    res.status(201).json({
      success: true,
      message: 'Calendar created successfully',
      data: calendar
    });

  } catch (error) {
    console.error('Create calendar error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating calendar',
      error: error.message
    });
  }
};

// Обновить календарь
exports.updateCalendar = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, color } = req.body;
    const userId = req.user._id;

    // Находим календарь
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

    // Обновляем поля
    if (name !== undefined) calendar.name = name;
    if (description !== undefined) calendar.description = description;
    if (color !== undefined) calendar.color = color;

    await calendar.save();
    await calendar.populate('owner', 'name email');
    await calendar.populate('participants.user', 'name email');

    res.json({
      success: true,
      message: 'Calendar updated successfully',
      calendar
    });

  } catch (error) {
    console.error('Update calendar error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating calendar',
      error: error.message
    });
  }
};

// Удалить календарь
exports.deleteCalendar = async (req, res) => {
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
        message: 'Only calendar owner can delete calendar'
      });
    }

    // Удаляем календарь (каскадное удаление событий сработает автоматически)
    await Calendar.deleteOne({ _id: id });

    res.json({
      success: true,
      message: 'Calendar deleted successfully'
    });

  } catch (error) {
    console.error('Delete calendar error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting calendar',
      error: error.message
    });
  }
};


// controllers/calendarController.js (добавляем в конец файла)

// Поделиться календарем с пользователем
exports.shareCalendar = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, role = 'viewer' } = req.body;
    const userId = req.user._id;

    // Находим календарь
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
        message: 'Only calendar owner can share calendar'
      });
    }

    // Находим пользователя по email
    const userToShare = await User.findOne({ email });
    
    if (!userToShare) {
      return res.status(404).json({
        success: false,
        message: 'User with this email not found'
      });
    }

    // Проверяем что не делимся с самим собой
    if (userToShare._id.equals(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot share calendar with yourself'
      });
    }

    // Проверяем что пользователь еще не добавлен
    const alreadyParticipant = calendar.participants.find(
      p => p.user.equals(userToShare._id)
    );
    
    if (alreadyParticipant) {
      return res.status(400).json({
        success: false,
        message: 'User is already a participant'
      });
    }

    // Добавляем пользователя в участники
    calendar.participants.push({
      user: userToShare._id,
      role
    });

    await calendar.save();
    await calendar.populate('participants.user', 'name email');

    res.json({
      success: true,
      message: `Calendar shared with ${email} successfully`,
      calendar
    });

  } catch (error) {
    console.error('Share calendar error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sharing calendar',
      error: error.message
    });
  }
};

// Удалить участника из календаря
exports.removeParticipant = async (req, res) => {
  try {
    const { id, userId } = req.params;
    const currentUserId = req.user._id;

    // Находим календарь
    const calendar = await Calendar.findById(id);
    
    if (!calendar) {
      return res.status(404).json({
        success: false,
        message: 'Calendar not found'
      });
    }

    // Проверяем что пользователь владелец
    if (!calendar.owner.equals(currentUserId)) {
      return res.status(403).json({
        success: false,
        message: 'Only calendar owner can remove participants'
      });
    }

    // Находим участника для удаления
    const participantIndex = calendar.participants.findIndex(
      p => p.user.toString() === userId
    );

    if (participantIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Participant not found in this calendar'
      });
    }

    // Удаляем участника
    calendar.participants.splice(participantIndex, 1);
    await calendar.save();
    await calendar.populate('participants.user', 'name email');

    res.json({
      success: true,
      message: 'Participant removed successfully',
      calendar
    });

  } catch (error) {
    console.error('Remove participant error:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing participant',
      error: error.message
    });
  }
};