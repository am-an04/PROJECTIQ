import app from './app';
import { env } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/database';
import { logger } from './utils/logger';

const startServer = async () => {
  await connectDatabase();

  const server = app.listen(env.PORT, () => {
    logger.info(`[Server] ProjectIQ Node.js Gateway listening on port ${env.PORT} in ${env.NODE_ENV} mode`);
  });

  const handleShutdown = async (signal: string) => {
    logger.info(`[Server] ${signal} signal received. Closing HTTP server gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      logger.info('[Server] Graceful shutdown completed');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => handleShutdown('SIGTERM'));
  process.on('SIGINT', () => handleShutdown('SIGINT'));
};

startServer().catch(err => {
  logger.error('[Server] Fatal server startup error:', err);
  process.exit(1);
});
