import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoDbDir = path.resolve(here, '../../../db'); // скрипти БД з лабораторної роботи № 5
const usersSql = path.resolve(here, '../../sql/users.sql');

const read = (file) => fs.readFileSync(file, 'utf8');

// Відкриває базу SQLite. Якщо таблиць ще немає — створює їх зі schema.sql і seed.sql
// (лаб. 5), після чого додає таблицю користувачів.
export function openDatabase(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON;');

  const hasSchema = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'test_cases'").get();
  if (!hasSchema) {
    db.exec(read(path.join(repoDbDir, 'schema.sql')));
    db.exec(read(path.join(repoDbDir, 'seed.sql')));
  }
  db.exec(read(usersSql));
  return db;
}
