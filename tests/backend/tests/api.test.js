import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { startTestServer } from './helpers.js';

let api;
let adminToken;
let testerToken;

const validCase = { code: 'TC-AUTH-04', title: 'Вихід із системи', suiteId: 1, priority: 'low', active: true };

before(async () => {
  api = await startTestServer();
  adminToken = await api.login('admin', 'Admin#2026');
  testerToken = await api.login('tester', 'Tester#2026');
});
after(() => api.close());

describe('Службові маршрути та формат помилок', () => {
  it('GET /health → 200', async () => {
    const r = await api.call('GET', '/health');
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, { status: 'ok' });
  });

  it('невідомий маршрут → 404 у форматі {status, message}', async () => {
    const r = await api.call('GET', '/nothing');
    assert.equal(r.status, 404);
    assert.equal(r.body.status, 404);
    assert.ok(r.body.message);
  });

  it('невірний метод → 405', async () => {
    const r = await api.call('PUT', '/testcases');
    assert.equal(r.status, 405);
  });

  it('некоректний JSON → 400', async () => {
    const r = await api.call('POST', '/auth/login', { raw: '{ not json' });
    assert.equal(r.status, 400);
  });

  it('CORS preflight (OPTIONS) → 204 із заголовками', async () => {
    const r = await api.call('OPTIONS', '/testcases');
    assert.equal(r.status, 204);
    assert.ok(r.headers.get('access-control-allow-methods').includes('DELETE'));
  });
});

describe('Автентифікація', () => {
  it('реєстрація → 201 без пароля й хеша у відповіді', async () => {
    const r = await api.call('POST', '/auth/register', { body: { username: 'student1', password: 'Passw0rd123' } });
    assert.equal(r.status, 201);
    assert.equal(r.body.role, 'tester');
    assert.equal(r.body.passwordHash, undefined);
    assert.equal(r.body.password, undefined);
  });

  it('повторна реєстрація того ж логіна → 409', async () => {
    const r = await api.call('POST', '/auth/register', { body: { username: 'student1', password: 'Passw0rd123' } });
    assert.equal(r.status, 409);
  });

  it('слабкий пароль → 400 з details.password', async () => {
    const r = await api.call('POST', '/auth/register', { body: { username: 'student2', password: '123' } });
    assert.equal(r.status, 400);
    assert.ok(r.body.details.password);
  });

  it('логін нечутливий до регістру: повторна реєстрація STUDENT → 409 (DEF-002)', async () => {
    await api.call('POST', '/auth/register', { body: { username: 'student', password: 'Student123' } });
    const r = await api.call('POST', '/auth/register', { body: { username: 'STUDENT', password: 'Student123' } });
    assert.equal(r.status, 409);
  });

  it('вхід із правильними даними → токен', async () => {
    const r = await api.call('POST', '/auth/login', { body: { username: 'student1', password: 'Passw0rd123' } });
    assert.equal(r.status, 200);
    assert.equal(r.body.tokenType, 'Bearer');
    assert.ok(r.body.token.split('.').length === 3);
  });

  it('неправильний пароль → 401', async () => {
    const r = await api.call('POST', '/auth/login', { body: { username: 'student1', password: 'wrong' } });
    assert.equal(r.status, 401);
  });

  it('неіснуючий користувач → 401 з тим самим повідомленням', async () => {
    const a = await api.call('POST', '/auth/login', { body: { username: 'ghost', password: 'whatever1' } });
    const b = await api.call('POST', '/auth/login', { body: { username: 'student1', password: 'wrong' } });
    assert.equal(a.status, 401);
    assert.equal(a.body.message, b.body.message);
  });

  it('GET /auth/me з токеном → дані користувача', async () => {
    const r = await api.call('GET', '/auth/me', { token: testerToken });
    assert.equal(r.status, 200);
    assert.equal(r.body.username, 'tester');
  });

  it('GET /auth/me без токена → 401', async () => {
    assert.equal((await api.call('GET', '/auth/me')).status, 401);
  });

  it('підроблений токен → 401', async () => {
    const forged = adminToken.slice(0, -3) + 'abc';
    assert.equal((await api.call('GET', '/auth/me', { token: forged })).status, 401);
  });
});

describe('Набори тестів і прогони (читання)', () => {
  it('GET /suites → 3 набори', async () => {
    const r = await api.call('GET', '/suites');
    assert.equal(r.status, 200);
    assert.equal(r.body.length, 3);
  });

  it('GET /suites/99 → 404', async () => {
    assert.equal((await api.call('GET', '/suites/99')).status, 404);
  });

  it('GET /runs → 3 прогони з підсумками 8/6/1/1', async () => {
    const r = await api.call('GET', '/runs');
    assert.equal(r.body.length, 3);
    for (const run of r.body) {
      assert.deepEqual([run.total, run.passed, run.failed, run.skipped], [8, 6, 1, 1]);
    }
    assert.equal(r.body[0].startedAt, '2026-12-10T10:00:00');
    assert.equal(r.body[0].trigger, 'local');
  });

  it('GET /runs/1 → 8 результатів із JOIN на тест-кейси', async () => {
    const r = await api.call('GET', '/runs/1');
    assert.equal(r.body.results.length, 8);
    assert.ok(r.body.results.every((x) => x.code && x.status));
  });

  it('GET /runs/abc → 400, GET /runs/999 → 404', async () => {
    assert.equal((await api.call('GET', '/runs/abc')).status, 400);
    assert.equal((await api.call('GET', '/runs/999')).status, 404);
  });
});

describe('Тест-кейси: читання', () => {
  it('GET /testcases → 6 записів у форматі моделі', async () => {
    const r = await api.call('GET', '/testcases');
    assert.equal(r.body.length, 6);
    assert.deepEqual(Object.keys(r.body[0]).sort(), ['active', 'code', 'id', 'priority', 'suiteId', 'title']);
    assert.equal(typeof r.body[0].active, 'boolean');
  });

  it('фільтри: priority, suiteId, active, q', async () => {
    assert.equal((await api.call('GET', '/testcases?priority=low')).body.length, 1);
    assert.equal((await api.call('GET', '/testcases?suiteId=1')).body.length, 3);
    assert.equal((await api.call('GET', '/testcases?active=false')).body.length, 1);
    assert.equal((await api.call('GET', '/testcases?q=CART')).body.length, 2);
  });

  it('некоректний фільтр → 400', async () => {
    assert.equal((await api.call('GET', '/testcases?priority=urgent')).status, 400);
  });

  it('SQL-ін\'єкція в параметрі q не ламає запит', async () => {
    const r = await api.call('GET', "/testcases?q=' OR 1=1 --");
    assert.equal(r.status, 200);
    assert.equal(r.body.length, 0);
  });

  it('пошук «%» і «_» шукає символ, а не будь-які записи (DEF-001)', async () => {
    assert.equal((await api.call('GET', '/testcases?q=%25')).body.length, 0);
    assert.equal((await api.call('GET', '/testcases?q=_')).body.length, 0);
    assert.equal((await api.call('GET', '/testcases?q=tc-auth')).body.length, 3);
  });

  it('GET /testcases/1 → 200; /999 → 404; /abc → 400', async () => {
    assert.equal((await api.call('GET', '/testcases/1')).body.code, 'TC-AUTH-01');
    assert.equal((await api.call('GET', '/testcases/999')).status, 404);
    assert.equal((await api.call('GET', '/testcases/abc')).status, 400);
  });
});

describe('Тест-кейси: створення, зміна, видалення', () => {
  let createdId;

  it('POST без токена → 401', async () => {
    assert.equal((await api.call('POST', '/testcases', { body: validCase })).status, 401);
  });

  it('POST з коректними даними → 201', async () => {
    const r = await api.call('POST', '/testcases', { body: validCase, token: testerToken });
    assert.equal(r.status, 201);
    assert.equal(r.body.code, 'TC-AUTH-04');
    createdId = r.body.id;
    assert.equal((await api.call('GET', '/testcases')).body.length, 7);
  });

  it('POST дубліката коду → 409', async () => {
    const r = await api.call('POST', '/testcases', { body: validCase, token: testerToken });
    assert.equal(r.status, 409);
    assert.match(r.body.message, /уже існує/);
  });

  it('POST із некоректними даними → 400 і details по полях', async () => {
    const bad = { code: 'bad', title: 'x', suiteId: 'one', priority: 'urgent', active: 'yes' };
    const r = await api.call('POST', '/testcases', { body: bad, token: testerToken });
    assert.equal(r.status, 400);
    assert.deepEqual(Object.keys(r.body.details).sort(), ['active', 'code', 'priority', 'suiteId', 'title']);
  });

  it('POST із неіснуючим набором тестів → 400', async () => {
    const r = await api.call('POST', '/testcases', { body: { ...validCase, code: 'TC-AUTH-05', suiteId: 99 }, token: testerToken });
    assert.equal(r.status, 400);
    assert.ok(r.body.details.suiteId);
  });

  it('PUT оновлює запис → 200', async () => {
    const r = await api.call('PUT', `/testcases/${createdId}`, {
      body: { ...validCase, title: 'Вихід із облікового запису', priority: 'high' },
      token: testerToken,
    });
    assert.equal(r.status, 200);
    assert.equal(r.body.title, 'Вихід із облікового запису');
    assert.equal(r.body.priority, 'high');
  });

  it('PUT власним кодом не вважається дублікатом, чужим — 409', async () => {
    const own = await api.call('PUT', `/testcases/${createdId}`, { body: validCase, token: testerToken });
    assert.equal(own.status, 200);
    const foreign = await api.call('PUT', `/testcases/${createdId}`, { body: { ...validCase, code: 'TC-AUTH-01' }, token: testerToken });
    assert.equal(foreign.status, 409);
  });

  it('PATCH змінює лише передані поля', async () => {
    const r = await api.call('PATCH', `/testcases/${createdId}`, { body: { active: false }, token: testerToken });
    assert.equal(r.status, 200);
    assert.equal(r.body.active, false);
    assert.equal(r.body.code, 'TC-AUTH-04');
  });

  it('PATCH з порожнім тілом → 400', async () => {
    const r = await api.call('PATCH', `/testcases/${createdId}`, { body: {}, token: testerToken });
    assert.equal(r.status, 400);
  });

  it('PUT неіснуючого запису → 404', async () => {
    assert.equal((await api.call('PUT', '/testcases/999', { body: validCase, token: testerToken })).status, 404);
  });

  it('DELETE від tester → 403 (лише admin)', async () => {
    assert.equal((await api.call('DELETE', `/testcases/${createdId}`, { token: testerToken })).status, 403);
  });

  it('DELETE від admin → 204, далі GET → 404', async () => {
    assert.equal((await api.call('DELETE', `/testcases/${createdId}`, { token: adminToken })).status, 204);
    assert.equal((await api.call('GET', `/testcases/${createdId}`)).status, 404);
    assert.equal((await api.call('DELETE', `/testcases/${createdId}`, { token: adminToken })).status, 404);
  });

  it('видалення тест-кейса, що має результати прогонів → 409', async () => {
    const r = await api.call('DELETE', '/testcases/1', { token: adminToken });
    assert.equal(r.status, 409);
  });
});
