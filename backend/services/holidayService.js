const axios = require('axios');
const { Calendar, Event } = require('../models');

const CALENDARIFIC_URL = 'https://calendarific.com/api/v2/holidays';

// Получить праздники для страны и года
exports.getHolidays = async (country = 'UA', year = new Date().getFullYear()) => {
  try {
    const response = await axios.get(CALENDARIFIC_URL, {
      params: {
        api_key: process.env.CALENDARIFIC_API_KEY,
        country: country,
        year: year
      },
      timeout: 10000
    });

    if (response.data?.response?.holidays) {
      const holidays = response.data.response.holidays.map(holiday => ({
        name: holiday.name,
        description: holiday.description,
        date: new Date(holiday.date.iso),
        type: holiday.type?.[0] || 'national',
        country: holiday.country.name
      }));

      console.log(`✅ Загружено ${holidays.length} праздников`);
      return holidays;
    }

    return [];
    
  } catch (error) {
    console.error('❌ Ошибка API:', error.message);
    return [];
  }
};

// Создать события праздников в календаре пользователя
exports.createHolidayEvents = async (userId, country = 'UA', year = new Date().getFullYear(), calendarId = null) => {
  try {
    const holidays = await this.getHolidays(country, year);
    
    let targetCalendar;

    if (calendarId) {
      // Используем существующий календарь
      targetCalendar = await Calendar.findOne({
        _id: calendarId,
        owner: userId
      });

      if (!targetCalendar) {
        throw new Error('Calendar not found or no access');
      }
    } else {
      // Создаем новый календарь праздников
      targetCalendar = await Calendar.findOne({
        owner: userId,
        isHoliday: true
      });

      if (!targetCalendar) {
        targetCalendar = await Calendar.create({
          name: 'Праздники Украины',
          description: 'Национальные и государственные праздники',
          color: '#ff6b6b',
          owner: userId,
          isHoliday: true
        });
      }
    }

    const events = [];
    for (const holiday of holidays) {
      const existingEvent = await Event.findOne({
        calendar: targetCalendar._id,
        title: holiday.name,
        start: holiday.date
      });

      if (!existingEvent) {
        const event = await Event.create({
          title: holiday.name,
          description: holiday.description,
          start: holiday.date,
          end: new Date(holiday.date.getTime() + 24 * 60 * 60 * 1000),
          type: 'arrangement',
          calendar: targetCalendar._id,
          creator: userId,
          location: holiday.country
        });
        events.push(event);
      }
    }

    console.log(`✅ Создано ${events.length} событий праздников в календаре "${targetCalendar.name}"`);
    return { calendar: targetCalendar, events };
    
  } catch (error) {
    console.error('❌ Ошибка создания событий:', error);
    throw error;
  }
};