import http from 'node:http';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { createContainer } from '../src/container.js';
import { openDatabase } from '../src/db/connection.js';
import { createLogger } from '../src/middleware/logger.js';

// Піднімає справжній HTTP-сервер на вільному порту з БД у пам'яті
// (кожен тестовий файл отримує чисту базу з seed-даними лаб. 5).
export async function startTestServer() {
  const config = loadConfig({ DB_FILE: ':memory:', LOG: 'off', JWT_SECRET: 'test-secret', JWT_TTL: '3600' });
  const db = openDatabase(':memory:');
  const container = createContainer(db, config);
  await container.services.auth.ensureUser('admin', 'Admin#2026', 'admin');
  await container.services.auth.ensureUser('tester', 'Tester#2026', 'tester');

  const server = http.createServer(createApp(container, config, createLogger(false)));
  await new Promise((resolve) => server.listen(0, resolve));
  const baseUrl = `http://localhost:${server.address().port}/api`;

  async function call(method, path, { body, token, raw } = {}) {
    const headers = {};
    if (body !== undefined || raw !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(baseUrl + path, {
      method,
      headers,
      body: raw !== undefined ? raw : body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await response.text();
    return { status: response.status, body: text ? JSON.parse(text) : null, headers: response.headers };
  }

  async function login(username, password) {
    const { body } = await call('POST', '/auth/login', { body: { username, password } });
    return body.token;
  }

  return {
    call,
    login,
    container,
    close: () => new Promise((resolve) => server.close(() => (db.close(), resolve()))),
  };
}
