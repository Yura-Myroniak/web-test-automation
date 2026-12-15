// Демонстраційний сценарій: послідовно викликає API й друкує статус та відповідь.
// Запуск (сервер уже має працювати):  npm run smoke
const BASE = process.env.API_URL ?? 'http://localhost:3002/api';
let token = null;

async function step(title, method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  const preview = JSON.stringify(data) ?? '(без тіла)';
  console.log(`\n# ${title}\n${method} ${path}  →  ${response.status}\n${preview.length > 220 ? preview.slice(0, 220) + '…' : preview}`);
  return data;
}

await step('Перевірка стану сервера', 'GET', '/health');
await step('Список тест-кейсів (публічний)', 'GET', '/testcases');
await step('Фільтр: пріоритет high, набір 1', 'GET', '/testcases?priority=high&suiteId=1');
await step('Один тест-кейс', 'GET', '/testcases/1');
await step('Неіснуючий тест-кейс → 404', 'GET', '/testcases/999');
await step('Створення без токена → 401', 'POST', '/testcases', { code: 'TC-DEMO-01', title: 'Демонстраційний сценарій', suiteId: 1 });

const login = await step('Вхід користувача tester', 'POST', '/auth/login', { username: 'tester', password: 'Tester#2026' });
token = login.token;

const code = `TC-DEMO-${String(Date.now()).slice(-2)}`;
const created = await step('Створення тест-кейса з токеном → 201', 'POST', '/testcases', { code, title: 'Демонстраційний сценарій', suiteId: 1, priority: 'low' });
await step('Повторне створення (дублікат коду) → 409', 'POST', '/testcases', { code, title: 'Демонстраційний сценарій', suiteId: 1 });
await step('Некоректні дані → 400', 'POST', '/testcases', { code: 'bad', title: 'x', suiteId: 1 });
await step('Часткове оновлення (PATCH)', 'PATCH', `/testcases/${created.id}`, { active: false });
await step('Видалення від tester → 403', 'DELETE', `/testcases/${created.id}`);

const admin = await step('Вхід адміністратора', 'POST', '/auth/login', { username: 'admin', password: 'Admin#2026' });
token = admin.token;
await step('Видалення від admin → 204', 'DELETE', `/testcases/${created.id}`);
await step('Історія прогонів з підсумками', 'GET', '/runs');
console.log('\nГотово.');
