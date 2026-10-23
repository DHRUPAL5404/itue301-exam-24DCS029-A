const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Order = require('./models/Order');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campus_canteen';

// Connect to MongoDB
mongoose.connect(MONGO_URI)
  .then(() => console.log('Orders Service connected to MongoDB at:', MONGO_URI))
  .catch((err) => console.warn('Orders Service MongoDB connection warning:', err.message));

// Enable JSON body parsing and CORS
app.use(cors());
app.use(express.json());

// Logger Middleware - logs [METHOD] [PATH] [TIMESTAMP] for every request
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${req.method}] [${req.path}] [${timestamp}]`);
  next();
});

// Menu calories lookup per 100g
const MENU_RATES = {
  'Samosa': 260,
  'Masala Chai': 50,
  'Veg Thali': 150,
  'Cold Coffee': 70
};

// In-memory fallback and fast access
let orders = [];
let nextOrderId = 1;

// POST /api/v1/orders
app.post('/api/v1/orders', async (req, res) => {
  const body = req.body || {};
  const itemName = typeof body.itemName === 'string' ? body.itemName.trim() : '';

  // Validate itemName
  if (!itemName || !(itemName in MENU_RATES)) {
    return res.status(400).json({
      error: 'Invalid or missing itemName. Must be one of: Samosa, Masala Chai, Veg Thali, Cold Coffee'
    });
  }

  // Validate and default qty
  let qty = body.qty;
  if (qty === undefined || qty === null) {
    qty = 1;
  }
  if (typeof qty !== 'number' || !Number.isInteger(qty) || qty < 1 || qty > 10) {
    return res.status(400).json({
      error: 'qty must be a whole number from 1 to 10'
    });
  }

  // Validate and default weightG
  let weightG = body.weightG;
  if (weightG === undefined || weightG === null) {
    weightG = 100;
  }
  if (typeof weightG !== 'number' || isNaN(weightG) || weightG <= 0) {
    return res.status(400).json({
      error: 'weightG must be a number above 0'
    });
  }

  // Calculate kcal = round(kcal per 100 g * weightG / 100 * qty)
  const ratePer100g = MENU_RATES[itemName];
  const kcal = Math.round((ratePer100g * weightG / 100) * qty);

  const orderId = nextOrderId++;
  const newOrder = {
    id: orderId,
    itemName,
    qty,
    weightG,
    kcal
  };

  orders.push(newOrder);

  // Persist to MongoDB
  try {
    const customerName = typeof body.customerName === 'string' && body.customerName.trim()
      ? body.customerName.trim()
      : 'Student';

    await Order.create({
      orderId: newOrder.id,
      customerName,
      itemName,
      qty,
      weightG,
      kcal
    });
  } catch (dbErr) {
    console.error('Failed to save order to MongoDB:', dbErr.message);
  }

  return res.status(201).json(newOrder);
});

// GET /api/v1/orders
app.get('/api/v1/orders', (req, res) => {
  return res.status(200).json(orders);
});

// GET /api/v1/orders/:id
app.get('/api/v1/orders/:id', (req, res) => {
  const orderId = parseInt(req.params.id, 10);
  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  return res.status(200).json(order);
});

// DELETE /api/v1/orders/:id
app.delete('/api/v1/orders/:id', async (req, res) => {
  const orderId = parseInt(req.params.id, 10);
  const index = orders.findIndex((o) => o.id === orderId);

  if (index === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const deletedOrder = orders.splice(index, 1)[0];

  try {
    await Order.deleteOne({ orderId });
  } catch (dbErr) {
    console.error('Failed to delete order from MongoDB:', dbErr.message);
  }

  return res.status(200).json({
    message: 'Order deleted successfully',
    order: deletedOrder
  });
});

// Deliberate error route for testing unhandled error handling
app.get('/api/v1/boom', (req, res, next) => {
  throw new Error('Boom! Deliberate server crash test');
});

// Error handling middleware - responds 500 with { error: "Something went wrong" } and NO stack trace
app.use((err, req, res, next) => {
  console.error('Unhandled server error caught by middleware:', err.message);
  res.status(500).json({ error: 'Something went wrong' });
});

// Start server if run directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Orders Service running on http://localhost:${PORT}`);
  });
}

module.exports = app;
