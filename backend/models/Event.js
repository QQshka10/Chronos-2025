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
    required: [true, 'Start date is required']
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
  },
  recurring: {
    days: [{
      type: Number,
      enum: [0, 1, 2, 3, 4, 5, 6],
      min: 0,
      max: 6
    }],
    endDate: {
      type: Date,
      validate: {
        validator: function(value) {
          if (this.recurring && this.recurring.days && this.recurring.days.length > 0 && value) {
            return value > this.start;
          }
          return true;
        },
        message: 'End date must be after start date for recurring events'
      }
    },
    generateUntil: {
      type: Date,
      default: function() {
        if (this.recurring && this.recurring.days && this.recurring.days.length > 0) {
          const oneMonthLater = new Date(this.start);
          oneMonthLater.setMonth(oneMonthLater.getMonth() + 1);
          return oneMonthLater;
        }
        return null;
      }
    },
    originalEvent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      default: null
    }
  }
}, {
  timestamps: true
});

eventSchema.index({ calendar: 1 });
eventSchema.index({ start: 1, end: 1 });
eventSchema.index({ creator: 1 });
eventSchema.index({ type: 1 });
eventSchema.index({ 'recurring.originalEvent': 1 });
eventSchema.index({ 'recurring.days': 1 });

eventSchema.virtual('duration').get(function() {
  return this.end - this.start;
});

eventSchema.methods.isActive = function() {
  const now = new Date();
  return now >= this.start && now <= this.end;
};

eventSchema.methods.isRecurring = function() {
  return this.recurring && 
         this.recurring.days && 
         this.recurring.days.length > 0;
};

eventSchema.pre('save', function(next) {
  if (this.type === 'arrangement' && !this.end) {
    this.end = new Date(this.start.getTime() + 60 * 60 * 1000);
  }
  
  if (this.type === 'reminder' && !this.reminderTime) {
    this.reminderTime = new Date(this.start.getTime() - 15 * 60 * 1000);
  }
  
  if (this.type === 'task' && !this.end) {
    this.end = new Date(this.start.getTime() + 30 * 60 * 1000);
  }
  
  next();
});

eventSchema.index({ calendar: 1, start: 1 });
eventSchema.index({ creator: 1, start: 1 });
eventSchema.index({ type: 1, start: 1 });
eventSchema.index({ invitedEmails: 1 });
eventSchema.index({ 
  title: 'text', 
  description: 'text' 
});

module.exports = mongoose.model('Event', eventSchema);