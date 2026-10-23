const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: {
    type: Number,
    required: true
  },
  customerName: {
    type: String,
    default: 'Student'
  },
  itemName: {
    type: String,
    required: true
  },
  qty: {
    type: Number,
    required: true,
    min: 1,
    max: 10
  },
  weightG: {
    type: Number,
    required: true,
    min: 1
  },
  kcal: {
    type: Number,
    required: true
  }
}, {
  timestamps: true
});

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
