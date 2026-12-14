# Backend: REST API для TestLab (лабораторна робота № 8-10)

Node.js ≥ 22.13, **без зовнішніх залежностей** (вбудовані `node:http`, `node:sqlite`, `node:crypto`, `node:test`).
База даних — SQLite зі скриптів `../db` (лаб. 5) + таблиця `users`.

## Запуск
```bash
cd backend
npm start          # API на http://localhost:3002/api
npm test           # 37 автотестів API
npm run smoke      # демонстраційний сценарій (сервер має працювати)
npm run db:reset   # видалити базу (створиться заново зі seed-даними)
```
Демо-акаунти: `admin / Admin#2026` (усі права), `tester / Tester#2026` (без видалення).
Змінні середовища: `PORT`, `DB_FILE`, `JWT_SECRET`, `JWT_TTL`, `CORS_ORIGIN`, `LOG=off`, `ADMIN_PASSWORD`, `TESTER_PASSWORD`.

## Архітектура
`routes.js` → `middleware` (auth, body, response, logger) → `controllers` → `services` → `repositories` → SQLite.

## Ендпоінти
| Метод | Адреса | Доступ | Успіх | Помилки |
|---|---|---|---|---|
| GET | /api/health | всі | 200 | |
| POST | /api/auth/register | всі | 201 | 400, 409 |
| POST | /api/auth/login | всі | 200 | 400, 401 |
| GET | /api/auth/me | токен | 200 | 401 |
| GET | /api/suites, /api/suites/:id | всі | 200 | 400, 404 |
| GET | /api/testcases?suiteId=&priority=&active=&q= | всі | 200 | 400 |
| GET | /api/testcases/:id | всі | 200 | 400, 404 |
| POST | /api/testcases | tester, admin | 201 | 400, 401, 403, 409 |
| PUT / PATCH | /api/testcases/:id | tester, admin | 200 | 400, 401, 403, 404, 409 |
| DELETE | /api/testcases/:id | admin | 204 | 401, 403, 404, 409 |
| GET | /api/runs, /api/runs/:id (`?rate=executed\|strict`, лаб. 12) | всі | 200 | 400, 404 |
| GET | /api/audit (журнал змін, лаб. 12) | admin | 200 | 401, 403 |

Формат помилки: `{ "status": 404, "message": "Тест-кейс не знайдено.", "error": "…", "details": {…} }`.

## Підключення фронтенду
```bash
cd ../frontend
$env:API_TARGET="http://localhost:3002"   # PowerShell
npm run dev
```
Читання працює одразу; для запису фронтенд має передавати токен (екран входу — наступний етап).
