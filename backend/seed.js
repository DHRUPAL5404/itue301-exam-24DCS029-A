const mongoose = require('mongoose');
const { MenuItem, formatValidationError } = require('./models/MenuItem');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campus_canteen';

async function seedDatabase() {
  try {
    console.log('Connecting to MongoDB at:', MONGO_URI);
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connected successfully.');

    // Save one valid item
    const validItem = new MenuItem({
      name: 'Samosa',
      price: 20.00,
      category: 'snack',
      available: true,
      caloriesPer100g: 260,
      weightG: 100
    });

    const savedItem = await validItem.save();
    console.log('\n--- Task 5: Valid Item Saved Successfully ---');
    console.log(JSON.stringify(savedItem, null, 2));

    // Try saving an invalid item to demonstrate validation failure
    // Example: category is 'drink' but weightG is 600 (exceeds max 500 for drinks), and name is missing
    console.log('\n--- Task 5: Testing Invalid Item Validation ---');
    const invalidItem = new MenuItem({
      name: '', // missing required name
      price: -10, // negative price
      category: 'drink',
      caloriesPer100g: 950, // exceeds 900
      weightG: 600 // exceeds 500 for drinks
    });

    try {
      await invalidItem.save();
      console.log('Unexpected: Invalid item saved without error');
    } catch (err) {
      const formatted = formatValidationError(err);
      console.log('Formatted Validation Error Output:');
      console.log(JSON.stringify(formatted, null, 2));
    }

  } catch (error) {
    console.error('Database connection or seeding error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\nMongoDB connection closed.');
  }
}

seedDatabase();
