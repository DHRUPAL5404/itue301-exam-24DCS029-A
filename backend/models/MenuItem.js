const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true,
    maxlength: [50, 'Item name cannot exceed 50 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price must be 0 or more']
  },
  category: {
    type: String,
    enum: {
      values: ['snack', 'meal', 'drink'],
      message: 'Category must be snack, meal or drink'
    },
    default: 'snack'
  },
  available: {
    type: Boolean,
    default: true
  },
  caloriesPer100g: {
    type: Number,
    required: [true, 'Calories per 100g is required'],
    min: [0, 'Calories per 100g must be at least 0'],
    max: [900, 'Calories per 100g cannot exceed 900']
  },
  weightG: {
    type: Number,
    default: 100,
    min: [1, 'Portion weight must be at least 1 g'],
    max: [2000, 'Portion weight cannot exceed 2000 g'],
    validate: {
      validator: function (val) {
        if (this.category === 'drink' && val > 500) {
          return false;
        }
        return true;
      },
      message: 'The weightG of a drink may not exceed 500 g'
    }
  }
}, {
  timestamps: true
});

function formatValidationError(err) {
  if (!err || !err.errors) {
    return {
      error: 'Validation failed',
      details: [{ field: 'unknown', message: err ? err.message : 'Unknown validation error' }]
    };
  }

  const details = Object.keys(err.errors).map((field) => ({
    field: field,
    message: err.errors[field].message
  }));

  return {
    error: 'Validation failed',
    details: details
  };
}

const MenuItem = mongoose.model('MenuItem', menuItemSchema);

module.exports = {
  MenuItem,
  formatValidationError
};
