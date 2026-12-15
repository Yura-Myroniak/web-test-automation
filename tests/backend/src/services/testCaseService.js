import { badRequest, conflict, notFound } from '../errors.js';
import { PRIORITIES, validateTestCase } from '../validators/testCaseValidator.js';

// Service: бізнес-логіка. Тут перевіряються правила предметної області
// (унікальність коду, існування набору тестів), але немає ні HTTP, ні SQL.

export function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw badRequest('Ідентифікатор має бути додатним цілим числом.');
  return id;
}

// Збирає помилки валідації в одну відповідь 400: message — перша помилка, details — усі
function failValidation(errors) {
  throw badRequest(Object.values(errors)[0], errors);
}

function parseFilters(query) {
  const filters = {};
  if (query.suiteId !== undefined) filters.suiteId = parseId(query.suiteId);
  if (query.priority !== undefined) {
    if (!PRIORITIES.includes(query.priority)) throw badRequest('Пріоритет має бути high, medium або low.');
    filters.priority = query.priority;
  }
  if (query.active !== undefined) {
    if (!['true', 'false'].includes(query.active)) throw badRequest('Параметр active має бути true або false.');
    filters.active = query.active === 'true';
  }
  if (query.q) filters.q = String(query.q).slice(0, 100);
  return filters;
}

// events — видавець подій (Observer): після успішної зміни повідомляє підписаних спостерігачів.
// Сервіс не знає, хто саме підписаний (аудит, журнал, у майбутньому — сповіщення).
export function createTestCaseService({ testCases, suites }, events) {
  const publish = (type, testCase, actor) =>
    events.publish({ type, entityId: testCase.id, entityCode: testCase.code, actor: actor?.username ?? 'system' });

  const requireExisting = (id) => {
    const found = testCases.findById(id);
    if (!found) throw notFound('Тест-кейс не знайдено.');
    return found;
  };

  const ensureSuiteExists = (suiteId) => {
    if (!suites.findById(suiteId)) failValidation({ suiteId: 'Обраний набір тестів не існує.' });
  };

  const ensureCodeFree = (code, exceptId) => {
    const same = testCases.findByCode(code);
    if (same && same.id !== exceptId) throw conflict(`Тест-кейс з кодом ${code} уже існує.`);
  };

  return {
    list: (query) => testCases.findAll(parseFilters(query)),

    get: (id) => requireExisting(parseId(id)),

    create(data, { actor } = {}) {
      const { errors, clean } = validateTestCase(data);
      if (Object.keys(errors).length) failValidation(errors);
      ensureSuiteExists(clean.suiteId);
      ensureCodeFree(clean.code);
      const created = testCases.create(clean);
      publish('testcase.created', created, actor);
      return created;
    },

    // PUT — повна заміна, PATCH — часткове оновлення (partial = true)
    update(rawId, data, { partial = false, actor } = {}) {
      const id = parseId(rawId);
      const current = requireExisting(id);
      const { errors, clean } = validateTestCase(data, { partial });
      if (Object.keys(errors).length) failValidation(errors);
      const next = { ...current, ...clean };
      if (clean.suiteId !== undefined) ensureSuiteExists(next.suiteId);
      if (clean.code !== undefined) ensureCodeFree(next.code, id);
      const updated = testCases.update(id, next);
      publish('testcase.updated', updated, actor);
      return updated;
    },

    remove(rawId, { actor } = {}) {
      const id = parseId(rawId);
      const existing = requireExisting(id);
      // Бізнес-правило: історію прогонів не можна втратити, тому такий тест-кейс видаляти заборонено
      if (testCases.countResults(id) > 0)
        throw conflict('Неможливо видалити тест-кейс, що має результати прогонів. Вимкніть його (active = false).');
      testCases.delete(id);
      publish('testcase.deleted', existing, actor);
    },
  };
}
