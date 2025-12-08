const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.correctPassword = async function(candidatePassword, userPassword) {
  return await bcrypt.compare(candidatePassword, userPassword);
};

const Calendar = require('./Calendar');
const Event = require('./Event');

userSchema.pre('deleteOne', { document: true }, async function(next) {
  try {
    await Calendar.deleteMany({ owner: this._id });
    
    await Event.deleteMany({ creator: this._id });
    
    await Calendar.updateMany(
      { 'participants.user': this._id },
      { $pull: { participants: { user: this._id } } }
    );
    
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.virtual('calendars', {
  ref: 'Calendar',
  localField: '_id',
  foreignField: 'owner'
});

userSchema.virtual('events', {
  ref: 'Event',
  localField: '_id',
  foreignField: 'creator'
});

userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('User', userSchema);