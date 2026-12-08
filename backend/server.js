const path = require('path');
const dotenv = require('dotenv');
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const routes = require('./routes');
const { registerNotificationListeners } = require('./listeners/notificationListener');
const { seedIfEmpty } = require('./seed');

// Load .env from backend directory or project root
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Required middleware order:
// requestLogger -> express.json -> routes -> 404Handler -> errorHandler
app.use(requestLogger);
app.use(
  cors({
    origin: true,
    exposedHeaders: ['X-Cache'],
  })
);
app.use(express.json());

app.use('/api/v1', routes);

app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();
    await seedIfEmpty();
    registerNotificationListeners();

    app.listen(PORT, () => {
      console.log(`SwiftParcel API server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

startServer();
