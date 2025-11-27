const { Event, Calendar } = require('../models');

// Получить события с фильтрацией
exports.getEvents = async (req, res) => {
  try {
    const userId = req.user._id;
    const { 
      calendar, 
      type, 
      startDate, 
      endDate, 
      search,
      page = 1,
      limit = 50
    } = req.query;

    // Базовый фильтр - события календарей доступных пользователю
    const userCalendars = await Calendar.find({
      $or: [
        { owner: userId },
        { 'participants.user': userId }
      ]
    }).select('_id');

    const calendarIds = userCalendars.map(c => c._id);

    // Строим фильтр
    let filter = { calendar: { $in: calendarIds } };

    // Фильтр по календарю
    if (calendar) {
      // Проверяем что пользователь имеет доступ к этому календарю
      const hasAccess = calendarIds.some(id => id.toString() === calendar);
      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: 'No access to this calendar'
        });
      }
      filter.calendar = calendar;
    }

    // Фильтр по типу
    if (type) {
      filter.type = type;
    }

    // Фильтр по дате
    if (startDate || endDate) {
      filter.start = {};
      if (startDate) filter.start.$gte = new Date(startDate);
      if (endDate) filter.start.$lte = new Date(endDate);
    }

    // Поиск по тексту
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Пагинация
    const skip = (page - 1) * limit;

    // Получаем события
    const events = await Event.find(filter)
      .populate('calendar', 'name color')
      .populate('creator', 'name email')
      .sort({ start: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Общее количество для пагинации
    const total = await Event.countDocuments(filter);

    res.json({
      success: true,
      count: events.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      events
    });

  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching events',
      error: error.message
    });
  }
};

// Получить одно событие по ID
exports.getEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const event = await Event.findById(id)
      .populate('calendar', 'name color')
      .populate('creator', 'name email');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Проверяем доступ к календарю события
    const calendar = await Calendar.findById(event.calendar);
    if (!calendar.hasAccess(userId)) {
      return res.status(403).json({
        success: false,
        message: 'No access to this event'
      });
    }

    res.json({
      success: true,
      data: event
    });

  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching event',
      error: error.message
    });
  }
};

// Создать событие
exports.createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      start,
      end,
      type,
      calendar,
      location,
      reminderTime,
      invitedEmails,
      recurrence
    } = req.body;

    const userId = req.user._id;

    // Проверка обязательных полей
    if (!title || !start || !type || !calendar) {
      return res.status(400).json({
        success: false,
        message: 'Title, start date, type and calendar are required'
      });
    }

    // Проверяем доступ к календарю
    const calendarDoc = await Calendar.findById(calendar);
    if (!calendarDoc) {
      return res.status(404).json({
        success: false,
        message: 'Calendar not found'
      });
    }

    if (!calendarDoc.canEdit(userId)) {
      return res.status(403).json({
        success: false,
        message: 'No permission to create events in this calendar'
      });
    }

    // Валидация дат
    const startDate = new Date(start);
    const endDate = end ? new Date(end) : null;

    if (startDate < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Start date must be in the future'
      });
    }

    if (endDate && endDate <= startDate) {
      return res.status(400).json({
        success: false,
        message: 'End date must be after start date'
      });
    }

    // Создаем событие
    const eventData = {
      title,
      description,
      start: startDate,
      end: endDate,
      type,
      calendar,
      creator: userId,
      location,
      reminderTime: reminderTime ? new Date(reminderTime) : undefined,
      invitedEmails,
      recurrence
    };

    const event = await Event.create(eventData);

    // Заполняем связанные данные
    await event.populate('calendar', 'name color');
    await event.populate('creator', 'name email');

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event
    });

  } catch (error) {
    console.error('Create event error:', error);
    
    // Обработка ошибок валидации Mongoose
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating event',
      error: error.message
    });
  }
};

// Создать быстрое событие (без перенаправления)
exports.createQuickEvent = async (req, res) => {
  try {
    const { title, start, end, calendar } = req.body;
    const userId = req.user._id;

    // Дефолтные значения для быстрого создания
    const eventData = {
      title: title || 'Новое событие',
      start: new Date(start),
      end: end ? new Date(end) : new Date(new Date(start).getTime() + 60 * 60 * 1000), // +1 час
      type: 'arrangement',
      calendar,
      creator: userId
    };

    // Проверяем доступ к календарю
    const calendarDoc = await Calendar.findById(calendar);
    if (!calendarDoc || !calendarDoc.canEdit(userId)) {
      return res.status(403).json({
        success: false,
        message: 'No permission to create events in this calendar'
      });
    }

    const event = await Event.create(eventData);
    await event.populate('calendar', 'name color');

    res.status(201).json({
      success: true,
      message: 'Quick event created successfully',
      event
    });

  } catch (error) {
    console.error('Create quick event error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating quick event',
      error: error.message
    });
  }
};

// Обновить событие
exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const updateData = req.body;

    // Находим событие
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Проверяем доступ к календарю события
    const calendar = await Calendar.findById(event.calendar);
    if (!calendar.canEdit(userId)) {
      return res.status(403).json({
        success: false,
        message: 'No permission to edit this event'
      });
    }

    // Валидация дат если они обновляются
    if (updateData.start) {
      const startDate = new Date(updateData.start);
      if (startDate < new Date()) {
        return res.status(400).json({
          success: false,
          message: 'Start date must be in the future'
        });
      }
    }

    if (updateData.end) {
      const endDate = new Date(updateData.end);
      const startDate = updateData.start ? new Date(updateData.start) : event.start;
      
      if (endDate <= startDate) {
        return res.status(400).json({
          success: false,
          message: 'End date must be after start date'
        });
      }
    }

    // Обновляем событие
    Object.keys(updateData).forEach(key => {
      if (key !== '_id' && key !== 'creator' && key !== 'calendar') {
        event[key] = updateData[key];
      }
    });

    await event.save();
    await event.populate('calendar', 'name color');
    await event.populate('creator', 'name email');

    res.json({
      success: true,
      message: 'Event updated successfully',
      event
    });

  } catch (error) {
    console.error('Update event error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error updating event',
      error: error.message
    });
  }
};

// Удалить событие
exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    // Находим событие
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Проверяем права на удаление
    const calendar = await Calendar.findById(event.calendar);
    
    // Может удалять: владелец события, владелец календаря или editor
    const canDelete = event.creator.equals(userId) || 
                     calendar.owner.equals(userId) || 
                     calendar.canEdit(userId);

    if (!canDelete) {
      return res.status(403).json({
        success: false,
        message: 'No permission to delete this event'
      });
    }

    // Удаляем событие
    await Event.deleteOne({ _id: id });

    res.json({
      success: true,
      message: 'Event deleted successfully'
    });

  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting event',
      error: error.message
    });
  }
};

// Отметить задачу как выполненную/невыполненную
exports.toggleEventCompletion = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Проверяем что это задача
    if (event.type !== 'task') {
      return res.status(400).json({
        success: false,
        message: 'Only tasks can be marked as completed'
      });
    }

    // Проверяем доступ
    const calendar = await Calendar.findById(event.calendar);
    if (!calendar.canEdit(userId)) {
      return res.status(403).json({
        success: false,
        message: 'No permission to edit this event'
      });
    }

    // Переключаем статус
    event.isCompleted = !event.isCompleted;
    await event.save();

    res.json({
      success: true,
      message: `Task marked as ${event.isCompleted ? 'completed' : 'incomplete'}`,
      event
    });

  } catch (error) {
    console.error('Toggle completion error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating task status',
      error: error.message
    });
  }
};



const { sendEventInvitation } = require('../services/emailService');

// Отправить приглашения на событие
exports.inviteToEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { emails } = req.body; // массив email адресов
    const userId = req.user._id;

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Emails array is required'
      });
    }

    // Находим событие
    const event = await Event.findById(id)
      .populate('calendar')
      .populate('creator', 'name email');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Проверяем права
    const calendar = await Calendar.findById(event.calendar);
    if (!calendar.canEdit(userId)) {
      return res.status(403).json({
        success: false,
        message: 'No permission to invite to this event'
      });
    }

    // Добавляем email в список приглашенных (если еще нет)
    const newEmails = emails.filter(email => 
      !event.invitedEmails.includes(email)
    );

    if (newEmails.length > 0) {
      event.invitedEmails.push(...newEmails);
      await event.save();
    }

    // Отправляем приглашения
    const invitationResults = [];
    
    for (const email of newEmails) {
      const result = await sendEventInvitation(
        event, 
        calendar, 
        event.creator, 
        email
      );
      
      invitationResults.push({
        email,
        success: result.success,
        messageId: result.messageId,
        previewUrl: result.previewUrl
      });
    }

    res.json({
      success: true,
      message: `Invitations sent to ${newEmails.length} email(s)`,
      event: await event.populate('calendar', 'name color'),
      invitationResults
    });

  } catch (error) {
    console.error('Invite to event error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending invitations',
      error: error.message
    });
  }
};

//mxeo ltoe xemx jlqq
//afkbot121212@gmail.com
