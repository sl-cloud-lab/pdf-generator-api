import app from './src/app.js';
import { logger } from './src/logger.js';
import { closeBrowser, warmUp } from './src/services/pdf.js';

const PORT = process.env.PORT || 3891;
const HOST = process.env.HOST || '127.0.0.1';

await warmUp();
const server = app.listen(PORT, HOST, () => logger.info(`PDF API listening on ${HOST}:${PORT}`));

async function shutdown(signal) {
  logger.info({ signal }, 'shutting down');
  server.close();
  await closeBrowser();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

process.on('unhandledRejection', (err) => logger.error({ err }, 'unhandled rejection'));
process.on('uncaughtException', (err) => {
  logger.fatal({ err }, 'uncaught exception');
  process.exit(1);
});
