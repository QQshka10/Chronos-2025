const { getHolidays, createHolidayEvents } = require('../services/holidayService');
const { Calendar } = require('../models');

// Получить праздники для страны и года
exports.getHolidays = async (req, res) => {
  try {
    const { country = 'UA', year = new Date().getFullYear() } = req.query;
    const userId = req.user._id;

    // Валидация параметров
    if (year && (isNaN(year) || year < 2000 || year > 2100)) {
      return res.status(400).json({
        success: false,
        message: 'Year must be between 2000 and 2100'
      });
    }

    const holidays = await getHolidays(country, parseInt(year));

    res.json({
      success: true,
      count: holidays.length,
      country,
      year: parseInt(year),
      holidays
    });

  } catch (error) {
    console.error('Get holidays error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching holidays',
      error: error.message
    });
  }
};

// Создать события праздников в календаре пользователя
exports.createHolidayCalendar = async (req, res) => {
  try {
    const { country = 'UA', year = new Date().getFullYear(), calendarId } = req.body;
    const userId = req.user._id;

    const result = await createHolidayEvents(userId, country, parseInt(year), calendarId);

    res.json({
      success: true,
      message: `Created ${result.events.length} holiday events in calendar "${result.calendar.name}"`,
      eventsCount: result.events.length,
      calendar: result.calendar,
      country,
      year: parseInt(year)
    });

  } catch (error) {
    console.error('Create holiday calendar error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating holiday calendar',
      error: error.message
    });
  }
};

// Получить календарь праздников пользователя
exports.getHolidayCalendar = async (req, res) => {
  try {
    const userId = req.user._id;

    const holidayCalendar = await Calendar.findOne({
      owner: userId,
      isHoliday: true
    }).populate('events');

    if (!holidayCalendar) {
      return res.status(404).json({
        success: false,
        message: 'Holiday calendar not found'
      });
    }

    res.json({
      success: true,
      calendar: holidayCalendar
    });

  } catch (error) {
    console.error('Get holiday calendar error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching holiday calendar',
      error: error.message
    });
  }
};