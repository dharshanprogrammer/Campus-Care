import app from './app.js';
import { connectDB } from './config/db.js';
import { ENV } from './config/env.js';
import { seedData } from './seed/seedData.js';

const startServer = async () => {
  // 1. Connect Database
  const conn = await connectDB();

  // 2. Optionally run idempotent first-boot seed for fresh online deployments
  if (conn && ENV.AUTO_SEED) {
    try {
      await seedData({ force: false });
    } catch (error) {
      console.error(`[Auto-Seed] Non-fatal error: ${error.message}`);
    }
  }

  // 3. Start HTTP server bound to 0.0.0.0 for container/cloud compatibility
  const server = app.listen(ENV.PORT, '0.0.0.0', () => {
    console.log(`[Express API] Server running in ${ENV.NODE_ENV} mode on port ${ENV.PORT}`);
    console.log(`[Express API] Allowed client origins: ${ENV.ALLOWED_ORIGINS.join(', ')}`);
    console.log(`[Express API] ML Service target: ${ENV.ML_SERVICE_URL}`);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (err) => {
    console.error(`[Unhandled Rejection]: ${err.message}`);
  });

  const shutdown = (signal) => {
    console.log(`[Express API] Received ${signal}. Shutting down gracefully...`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

startServer();
