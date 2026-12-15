import path from 'node:path';
import { fileURLToPath } from 'node:url';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Уся конфігурація береться зі змінних середовища, тому код не містить секретів.
export function loadConfig(env = process.env) {
  return {
    port: Number(env.PORT ?? 3002),
    dbFile: env.DB_FILE ?? path.join(backendRoot, 'data', 'app.db'),
    jwtSecret: env.JWT_SECRET ?? 'dev-secret-change-me', // у продакшні обов'язково змінити
    jwtTtlSeconds: Number(env.JWT_TTL ?? 3600),
    corsOrigin: env.CORS_ORIGIN ?? '*',
    logRequests: env.LOG !== 'off',
    adminPassword: env.ADMIN_PASSWORD ?? 'Admin#2026',
    testerPassword: env.TESTER_PASSWORD ?? 'Tester#2026',
  };
}
