// Видаляє файл бази даних; під час наступного запуску сервера БД створиться заново
// зі schema.sql та seed.sql (лаб. 5).
import fs from 'node:fs';
import { loadConfig } from '../src/config.js';

const { dbFile } = loadConfig();
for (const suffix of ['', '-wal', '-shm', '-journal']) fs.rmSync(dbFile + suffix, { force: true });
console.log(`База даних ${dbFile} видалена. Запустіть npm start, щоб створити її знову.`);
