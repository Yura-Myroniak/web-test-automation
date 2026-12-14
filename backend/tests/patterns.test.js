// Лабораторна робота № 12: тести патернів Observer і Strategy.
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { EventPublisher } from '../src/patterns/observer/eventPublisher.js';
import {
  DEFAULT_PASS_RATE,
  ExecutedOnlyStrategy,
  PassRateStrategy,
  StrictStrategy,
  getPassRateStrategy,
} from '../src/patterns/strategy/passRateStrategies.js';
import { startTestServer } from './helpers.js';

describe('Observer: EventPublisher (модульні тести)', () => {
  it('повідомляє всіх підписаних спостерігачів', () => {
    const received = [];
    const publisher = new EventPublisher();
    publisher.subscribe({ update: (e) => received.push(['a', e.type]) });
    publisher.subscribe({ update: (e) => received.push(['b', e.type]) });
    publisher.publish({ type: 'x' });
    assert.deepEqual(received, [['a', 'x'], ['b', 'x']]);
  });

  it('той самий спостерігач не підписується двічі, відписаний не отримує події', () => {
    const calls = [];
    const observer = { update: () => calls.push(1) };
    const publisher = new EventPublisher();
    publisher.subscribe(observer);
    publisher.subscribe(observer);
    assert.equal(publisher.size, 1);
    publisher.publish({});
    publisher.unsubscribe(observer);
    publisher.publish({});
    assert.equal(calls.length, 1);
  });

  it('помилка одного спостерігача не зупиняє інших і передається в onError', () => {
    const errors = [];
    const delivered = [];
    const publisher = new EventPublisher({ onError: (error) => errors.push(error.message) });
    publisher.subscribe({ update: () => { throw new Error('збій'); } });
    publisher.subscribe({ update: () => delivered.push(true) });
    publisher.publish({});
    assert.deepEqual(errors, ['збій']);
    assert.deepEqual(delivered, [true]);
  });

  it('об\'єкт без методу update не можна підписати', () => {
    assert.throws(() => new EventPublisher().subscribe({}), TypeError);
  });
});

describe('Strategy: алгоритми успішності (модульні тести)', () => {
  const counts = { passed: 6, failed: 1, skipped: 1 };

  it('ExecutedOnly не враховує пропущені: 6 / 7 = 85.7', () => {
    assert.equal(new ExecutedOnlyStrategy().calculate(counts), 85.7);
  });

  it('Strict враховує пропущені як непройдені: 6 / 8 = 75', () => {
    assert.equal(new StrictStrategy().calculate(counts), 75);
  });

  it('нуль виконаних тестів дає 0, а не ділення на нуль', () => {
    assert.equal(new ExecutedOnlyStrategy().calculate({ passed: 0, failed: 0, skipped: 3 }), 0);
    assert.equal(new StrictStrategy().calculate({ passed: 0, failed: 0, skipped: 0 }), 0);
  });

  it('реєстр: за замовчуванням executed, невідома стратегія → null', () => {
    assert.equal(getPassRateStrategy().name, DEFAULT_PASS_RATE);
    assert.equal(getPassRateStrategy('strict').name, 'strict');
    assert.equal(getPassRateStrategy('unknown'), null);
  });

  it('абстрактна стратегія не має реалізації', () => {
    assert.throws(() => new PassRateStrategy().calculate({}));
  });
});

describe('Observer і Strategy в API', () => {
  let api;
  let admin;
  let tester;
  before(async () => {
    api = await startTestServer();
    admin = await api.login('admin', 'Admin#2026');
    tester = await api.login('tester', 'Tester#2026');
  });
  after(() => api.close());

  it('GET /audit: без токена 401, для tester 403, для admin 200 і порожній журнал', async () => {
    assert.equal((await api.call('GET', '/audit')).status, 401);
    assert.equal((await api.call('GET', '/audit', { token: tester })).status, 403);
    const r = await api.call('GET', '/audit', { token: admin });
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, []);
  });

  it('створення, зміна й видалення тест-кейса потрапляють в журнал аудиту з автором', async () => {
    const created = await api.call('POST', '/testcases', {
      token: tester,
      body: { code: 'TC-OBS-01', title: 'Перевірка спостерігача', suiteId: 1 },
    });
    await api.call('PATCH', `/testcases/${created.body.id}`, { token: tester, body: { title: 'Нова назва сценарію' } });
    await api.call('DELETE', `/testcases/${created.body.id}`, { token: admin });

    const log = (await api.call('GET', '/audit', { token: admin })).body;
    assert.deepEqual(
      log.map((e) => [e.type, e.entityCode, e.actor]),
      [
        ['testcase.created', 'TC-OBS-01', 'tester'],
        ['testcase.updated', 'TC-OBS-01', 'tester'],
        ['testcase.deleted', 'TC-OBS-01', 'admin'],
      ],
    );
  });

  it('невдала операція (400, 409) не створює записів: подія лише після успішного збереження', async () => {
    const countBefore = (await api.call('GET', '/audit', { token: admin })).body.length;
    await api.call('POST', '/testcases', { token: tester, body: { code: 'bad', title: 'x', suiteId: 1 } });
    await api.call('POST', '/testcases', { token: tester, body: { code: 'TC-AUTH-01', title: 'Дублікат коду', suiteId: 1 } });
    const countAfter = (await api.call('GET', '/audit', { token: admin })).body.length;
    assert.equal(countAfter, countBefore);
  });

  it('GET /runs: passRate за замовчуванням (executed) і ?rate=strict', async () => {
    const byDefault = (await api.call('GET', '/runs')).body[0];
    assert.equal(byDefault.passRate, 85.7);
    assert.equal(byDefault.passRateStrategy, 'executed');
    const strict = (await api.call('GET', '/runs?rate=strict')).body[0];
    assert.equal(strict.passRate, 75);
    assert.equal(strict.passRateStrategy, 'strict');
  });

  it('GET /runs/1?rate=strict повертає passRate і результати; невідомий rate → 400', async () => {
    const r = await api.call('GET', '/runs/1?rate=strict');
    assert.equal(r.status, 200);
    assert.equal(r.body.passRate, 75);
    assert.equal(r.body.results.length, 8);
    assert.equal((await api.call('GET', '/runs?rate=average')).status, 400);
  });
});
