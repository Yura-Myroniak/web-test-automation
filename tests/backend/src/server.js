import http from 'node:http';
import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { createContainer } from './container.js';
import { openDatabase } from './db/connection.js';
import { createLogger } from './middleware/logger.js';

const config = loadConfig();
const logger = createLogger(config.logRequests);
const db = openDatabase(config.dbFile);
const container = createContainer(db, config, logger);

// Службові облікові записи для демонстрації (змініть паролі через змінні середовища)
await container.services.auth.ensureUser('admin', config.adminPassword, 'admin');
await container.services.auth.ensureUser('tester', config.testerPassword, 'tester');

const server = http.createServer(createApp(container, config, logger));
server.listen(config.port, () => {
  logger.info(`API запущено: http://localhost:${config.port}/api (БД: ${config.dbFile})`);
});

// Коректне завершення: закриваємо сервер і з'єднання з БД
const shutdown = () => server.close(() => (db.close(), process.exit(0)));
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
