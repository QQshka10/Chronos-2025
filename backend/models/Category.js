const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    trim: true,
    maxlength: [50, 'Category name cannot exceed 50 characters'],
    minlength: [1, 'Category name is required']
  },
  color: {
    type: String,
    default: '#4f46e5',
    validate: {
      validator: function(v) {
        return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(v);
      },
      message: 'Color must be a valid hex color code'
    }
  },
  icon: {
    type: String,
    trim: true,
    maxlength: [5, 'Icon cannot exceed 5 characters']
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Category owner is required']
  },
  isCustom: {
    type: Boolean,
    default: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

categorySchema.index({ name: 1, user: 1 }, { unique: true });
categorySchema.index({ user: 1 });

categorySchema.virtual('events', {
  ref: 'Event',
  localField: '_id',
  foreignField: 'categories'
});

categorySchema.methods.hasAccess = function(userId) {
  return this.user.equals(userId);
};

categorySchema.methods.toJSON = function() {
  const category = this.toObject();
  category.id = category._id;
  delete category._id;
  delete category.__v;
  return category;
};

categorySchema.pre('deleteOne', { document: true }, async function(next) {
  next();
});

module.exports = mongoose.model('Category', categorySchema);