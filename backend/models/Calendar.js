// Calendar.js

const mongoose = require('mongoose');

const calendarSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Calendar name is required'],
    trim: true,
    maxlength: [50, 'Calendar name cannot exceed 50 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [200, 'Description cannot exceed 200 characters']
  },
  color: { 
    type: String, 
    default: '#3788d8',
    validate: {
      validator: function(v) {
        return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(v);
      },
      message: 'Color must be a valid hex color code'
    }
  },
  owner: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: [true, 'Calendar owner is required'] 
  },
  isDefault: { 
    type: Boolean, 
    default: false 
  },
  isHoliday: { 
    type: Boolean, 
    default: false 
  },
  participants: [{ 
    user: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User',
      required: true
    },
    role: { 
      type: String, 
      enum: ['viewer', 'editor'], 
      default: 'viewer' 
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true // Добавляет createdAt и updatedAt автоматически
});

// Индексы для оптимизации запросов
calendarSchema.index({ owner: 1 });
calendarSchema.index({ 'participants.user': 1 });

// Метод для проверки прав доступа
calendarSchema.methods.hasAccess = function(userId) {
  return this.owner.equals(userId) || 
         this.participants.some(p => p.user.equals(userId));
};

// Метод для проверки прав редактирования
calendarSchema.methods.canEdit = function(userId) {
  return this.owner.equals(userId) || 
         this.participants.some(p => p.user.equals(userId) && p.role === 'editor');
};


// models/Calendar.js (добавляем в конец файла)
const Event = require('./Event'); // Добавляем в начало файла

// Middleware для каскадного удаления событий при удалении календаря
calendarSchema.pre('deleteOne', { document: true }, async function(next) {
  try {
    // Удаляем все события этого календаря
    await Event.deleteMany({ calendar: this._id });
    next();
  } catch (error) {
    next(error);
  }
});

// Добавляем виртуальное поле для событий календаря
calendarSchema.virtual('events', {
  ref: 'Event',
  localField: '_id',
  foreignField: 'calendar'
});

// Убедимся что виртуальные поля включаются в JSON
calendarSchema.set('toJSON', { virtuals: true });
calendarSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Calendar', calendarSchema);