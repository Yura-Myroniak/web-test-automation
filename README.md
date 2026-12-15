# Програмний засіб автоматизованого тестування вебзастосунків

Курсова робота, дисципліна «Професійна практика програмної інженерії».
Автор: Мироняк Ю.Ю., ІПЗ-42, Карпатський національний університет імені Василя Стефаника, 2026.

## Структура репозиторію

| Папка | Вміст |
|---|---|
| `db/` | SQL-скрипти бази даних (лаб. 5): `schema.sql`, `seed.sql`, `queries.sql` |
| `frontend/` | Фронтенд на React + Vite та mock REST API (лаб. 6–7) |
| `backend/` | REST API на Node.js + SQLite, автентифікація, автотести API (лаб. 8–10) |
| `tests/` | `lab11/` — тести лаб. 11 (pytest); `selenium/` — UI-автотести Selenium + PyTest за патерном Page Object (курсова) |
| `docs/` | Звіти та документація |

## Запуск фронтенду

Потрібен Node.js 20+.

```bash
cd frontend
npm install
npm run api     # термінал 1: mock REST API на http://localhost:3001
npm run dev     # термінал 2: застосунок на http://localhost:5173
```

## Backend (лаб. 8–10)

```bash
cd backend
npm start      # http://localhost:3002/api
npm test       # автотести API
```
Докладніше — `backend/README.md`.

## REST API (mock, лаб. 6–7)

| Метод | Адреса | Опис |
|---|---|---|
| GET | /api/testcases | список тест-кейсів |
| POST | /api/testcases | створення (201, 400, 409) |
| PUT | /api/testcases/:id | оновлення |
| DELETE | /api/testcases/:id | видалення (204) |
| GET | /api/suites | набори тестів |
| GET | /api/runs | історія прогонів |

Ключові елементи інтерфейсу мають атрибути `data-testid` — на них спиратимуться автотести в `tests/`.

## База даних

```bash
sqlite3 test_automation.db < db/schema.sql
sqlite3 test_automation.db < db/seed.sql
```
