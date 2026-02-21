import app from './app.js';
import connectDB from './config/db.js';
import { config } from './config/env.js';
import logger from './utils/logger.js';

// Connect to database
connectDB();

const PORT = config.port;

const server = app.listen(PORT, () => {
  logger.success(`Server running in ${config.nodeEnv} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  logger.error(`Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error(`Uncaught Exception: ${err.message}`);
  process.exit(1);
});
