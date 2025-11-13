// Event.js

const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: [true, 'Event title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  start: { 
    type: Date, 
    required: [true, 'Start date is required'],
    validate: {
      validator: function(value) {
        return value > new Date();
      },
      message: 'Start date must be in the future'
    }
  },
  end: { 
    type: Date, 
    required: [true, 'End date is required'],
    validate: {
      validator: function(value) {
        return value > this.start;
      },
      message: 'End date must be after start date'
    }
  },
  type: { 
    type: String, 
    enum: ['arrangement', 'reminder', 'task'], 
    required: [true, 'Event type is required'] 
  },
  calendar: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Calendar', 
    required: [true, 'Calendar is required'] 
  },
  creator: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: [true, 'Event creator is required'] 
  },
  invitedEmails: [{
    type: String,
    validate: {
      validator: function(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      },
      message: 'Invalid email format'
    }
  }],
  // Дополнительные поля для разных типов
  reminderTime: {
    type: Date,
    validate: {
      validator: function(value) {
        if (this.type === 'reminder') {
          return value && value < this.start;
        }
        return true;
      },
      message: 'Reminder time must be set and before start time for reminders'
    }
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  location: {
    type: String,
    trim: true,
    maxlength: [200, 'Location cannot exceed 200 characters']
  },
  recurrence: {
    type: String,
    enum: ['none', 'daily', 'weekly', 'monthly', 'yearly'],
    default: 'none'
  }
}, {
  timestamps: true
});

// Индексы для оптимизации запросов
eventSchema.index({ calendar: 1 });
eventSchema.index({ start: 1, end: 1 });
eventSchema.index({ creator: 1 });
eventSchema.index({ type: 1 });

// Виртуальное поле для длительности события
eventSchema.virtual('duration').get(function() {
  return this.end - this.start;
});

// Метод для проверки, является ли событие активным
eventSchema.methods.isActive = function() {
  const now = new Date();
  return now >= this.start && now <= this.end;
};

// Middleware для установки дефолтной длительности
eventSchema.pre('save', function(next) {
  if (this.type === 'arrangement' && !this.end) {
    // Устанавливаем длительность 1 час по умолчанию для встреч
    this.end = new Date(this.start.getTime() + 60 * 60 * 1000);
  }
  
  if (this.type === 'reminder' && !this.reminderTime) {
    // Напоминание за 15 минут по умолчанию
    this.reminderTime = new Date(this.start.getTime() - 15 * 60 * 1000);
  }
  
  next();
});


// models/Event.js (добавляем в конец файла)

// Составные индексы для частых запросов
eventSchema.index({ calendar: 1, start: 1 }); // Для получения событий календаря по дате
eventSchema.index({ creator: 1, start: 1 }); // Для получения событий пользователя
eventSchema.index({ type: 1, start: 1 }); // Для фильтрации по типу и дате
eventSchema.index({ invitedEmails: 1 }); // Для поиска по приглашенным email

// Текстовый индекс для поиска по названию и описанию
eventSchema.index({ 
  title: 'text', 
  description: 'text' 
});

// Middleware для очистки при удалении пользователя
eventSchema.pre('deleteMany', async function(next) {
  // Этот middleware сработает при удалении многих событий
  next();
});

module.exports = mongoose.model('Event', eventSchema);