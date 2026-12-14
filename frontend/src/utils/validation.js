export const PRIORITIES = [
  { value: 'high', label: 'Високий' },
  { value: 'medium', label: 'Середній' },
  { value: 'low', label: 'Низький' },
];

// Код має вигляд TC-AUTH-01: префікс TC, розділ (2–5 великих літер), двоцифровий номер
const CODE_PATTERN = /^TC-[A-Z]{2,5}-\d{2}$/;

// Чиста функція валідації: приймає значення форми та коди, що вже існують,
// і повертає об'єкт { поле: 'текст помилки' }. Порожній об'єкт — помилок немає.
export function validateTestCase(values, existingCodes = []) {
  const errors = {};

  const code = values.code.trim();
  if (!code) errors.code = 'Введіть код тест-кейса.';
  else if (!CODE_PATTERN.test(code))
    errors.code = 'Код має вигляд TC-AUTH-01: TC, назва розділу великими літерами та двоцифровий номер.';
  else if (existingCodes.includes(code)) errors.code = `Тест-кейс з кодом ${code} уже існує.`;

  const title = values.title.trim();
  if (!title) errors.title = 'Введіть назву сценарію.';
  else if (title.length < 5) errors.title = 'Назва має містити щонайменше 5 символів.';
  else if (title.length > 120) errors.title = 'Назва не може перевищувати 120 символів.';

  if (!values.suiteId) errors.suiteId = 'Оберіть набір тестів.';
  if (!PRIORITIES.some((p) => p.value === values.priority)) errors.priority = 'Оберіть пріоритет.';

  return errors;
}
