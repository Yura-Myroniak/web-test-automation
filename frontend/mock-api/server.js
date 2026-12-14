// Mock REST API без зовнішніх залежностей (тільки вбудовані модулі Node.js).
// Імітує серверну частину: ресурси /api/testcases, /api/suites, /api/runs.
// Вихідні дані беруться з db.json, а зміни зберігаються в db.runtime.json,
// тому початковий файл db.json не змінюється під час роботи.
//
// Запуск: npm run api  (порт 3001). Змінні середовища: PORT, MOCK_DELAY (мс).

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const SEED_FILE = path.join(dir, 'db.json');
const RUNTIME_FILE = path.join(dir, 'db.runtime.json');
const PORT = Number(process.env.PORT ?? 3001);
const DELAY = Number(process.env.MOCK_DELAY ?? 300); // імітація затримки мережі

const db = JSON.parse(fs.readFileSync(fs.existsSync(RUNTIME_FILE) ? RUNTIME_FILE : SEED_FILE, 'utf8'));
const save = () => fs.writeFileSync(RUNTIME_FILE, JSON.stringify(db, null, 2));

const PRIORITIES = ['high', 'medium', 'low'];
const CODE_PATTERN = /^TC-[A-Z]{2,5}-\d{2}$/;

function send(res, status, data) {
  const body = data === undefined ? '' : JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) reject(new Error('Запит завеликий.'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Некоректний JSON у тілі запиту.'));
      }
    });
  });
}

// Серверна валідація тест-кейса: повертає текст помилки або null
function validateTestCase(body, selfId) {
  const code = String(body.code ?? '').trim();
  const title = String(body.title ?? '').trim();
  if (!CODE_PATTERN.test(code)) return { status: 400, error: 'Код має вигляд TC-AUTH-01.' };
  if (title.length < 5 || title.length > 120) return { status: 400, error: 'Назва має містити від 5 до 120 символів.' };
  if (!db.suites.some((s) => s.id === Number(body.suiteId))) return { status: 400, error: 'Вказаний набір тестів не існує.' };
  if (!PRIORITIES.includes(body.priority)) return { status: 400, error: 'Недопустиме значення пріоритету.' };
  const duplicate = db.testcases.some((t) => t.code.toLowerCase() === code.toLowerCase() && t.id !== selfId);
  if (duplicate) return { status: 409, error: `Тест-кейс з кодом ${code} уже існує.` };
  return null;
}

const normalize = (body) => ({
  code: String(body.code).trim(),
  title: String(body.title).trim(),
  suiteId: Number(body.suiteId),
  priority: body.priority,
  active: body.active !== false,
});

async function handle(req, res) {
  if (req.method === 'OPTIONS') return send(res, 204);

  const url = new URL(req.url, `http://${req.headers.host}`);
  const [collection, idPart] = url.pathname.replace(/^\/api/, '').split('/').filter(Boolean);
  const id = idPart === undefined ? undefined : Number(idPart);

  if (!['testcases', 'suites', 'runs'].includes(collection)) {
    return send(res, 404, { error: 'Ресурс не знайдено.' });
  }
  const list = db[collection];

  try {
    // ---- Читання ----
    if (req.method === 'GET') {
      if (id === undefined) return send(res, 200, list);
      const item = list.find((x) => x.id === id);
      return item ? send(res, 200, item) : send(res, 404, { error: 'Запис не знайдено.' });
    }

    // Змінювати можна лише тест-кейси
    if (collection !== 'testcases') return send(res, 405, { error: 'Метод не дозволено для цього ресурсу.' });

    // ---- Створення ----
    if (req.method === 'POST' && id === undefined) {
      const body = await readBody(req);
      const problem = validateTestCase(body);
      if (problem) return send(res, problem.status, { error: problem.error });
      const created = { id: Math.max(0, ...list.map((x) => x.id)) + 1, ...normalize(body) };
      list.push(created);
      save();
      return send(res, 201, created);
    }

    // ---- Оновлення (PUT — повна заміна, PATCH — часткове) ----
    if ((req.method === 'PUT' || req.method === 'PATCH') && id !== undefined) {
      const index = list.findIndex((x) => x.id === id);
      if (index === -1) return send(res, 404, { error: 'Запис не знайдено.' });
      const body = await readBody(req);
      const merged = req.method === 'PATCH' ? { ...list[index], ...body } : body;
      const problem = validateTestCase(merged, id);
      if (problem) return send(res, problem.status, { error: problem.error });
      list[index] = { id, ...normalize(merged) };
      save();
      return send(res, 200, list[index]);
    }

    // ---- Видалення ----
    if (req.method === 'DELETE' && id !== undefined) {
      const index = list.findIndex((x) => x.id === id);
      if (index === -1) return send(res, 404, { error: 'Запис не знайдено.' });
      list.splice(index, 1);
      save();
      return send(res, 204);
    }

    return send(res, 405, { error: 'Метод не підтримується.' });
  } catch (error) {
    return send(res, 400, { error: error.message });
  }
}

http
  .createServer((req, res) => setTimeout(() => handle(req, res), DELAY))
  .listen(PORT, () => console.log(`Mock API: http://localhost:${PORT}/api  (затримка ${DELAY} мс)`));
