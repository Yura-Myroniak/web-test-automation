export const PRIORITIES = ['high', 'medium', 'low'];
const CODE_PATTERN = /^TC-[A-Z]{2,5}-\d{2}$/;

// Повертає { errors, clean }: errors — помилки по полях, clean — очищені значення.
// partial = true для PATCH: перевіряються лише передані поля.
export function validateTestCase(data, { partial = false } = {}) {
  const errors = {};
  const clean = {};
  const has = (key) => data[key] !== undefined;

  if (!partial || has('code')) {
    const code = typeof data.code === 'string' ? data.code.trim() : '';
    if (!code) errors.code = 'Введіть код тест-кейса.';
    else if (!CODE_PATTERN.test(code))
      errors.code = 'Код має вигляд TC-AUTH-01: TC, назва розділу великими літерами та двоцифровий номер.';
    else clean.code = code;
  }

  if (!partial || has('title')) {
    const title = typeof data.title === 'string' ? data.title.trim() : '';
    if (!title) errors.title = 'Введіть назву сценарію.';
    else if (title.length < 5) errors.title = 'Назва має містити щонайменше 5 символів.';
    else if (title.length > 120) errors.title = 'Назва не може перевищувати 120 символів.';
    else clean.title = title;
  }

  if (!partial || has('suiteId')) {
    if (Number.isInteger(data.suiteId) && data.suiteId > 0) clean.suiteId = data.suiteId;
    else errors.suiteId = 'Оберіть набір тестів (suiteId — додатне ціле число).';
  }

  if (has('priority')) {
    if (PRIORITIES.includes(data.priority)) clean.priority = data.priority;
    else errors.priority = 'Пріоритет має бути high, medium або low.';
  } else if (!partial) clean.priority = 'medium';

  if (has('active')) {
    if (typeof data.active === 'boolean') clean.active = data.active;
    else errors.active = 'Поле active має бути true або false.';
  } else if (!partial) clean.active = true;

  if (partial && Object.keys(errors).length === 0 && Object.keys(clean).length === 0)
    errors.body = 'Передайте хоча б одне поле для оновлення.';

  return { errors, clean };
}
