// Клієнт REST API. Усі мережеві виклики йдуть через одну функцію request(),
// яка однаково обробляє успішні відповіді та помилки.
// Базова адреса береться зі змінної VITE_API_URL, за замовчуванням — /api (проксі Vite).

const API_URL = import.meta.env?.VITE_API_URL ?? '/api';

// Окремий клас помилки: містить зрозуміле для користувача повідомлення та HTTP-статус
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    // fetch кидає виняток, коли немає зв'язку із сервером
    throw new ApiError('Не вдалося підключитися до сервера. Перевірте підключення і повторіть спробу.', 0);
  }

  if (!response.ok) {
    // Сервер повертає текст помилки у полі error (наприклад, 409 — дублікат коду)
    let detail = '';
    try {
      detail = (await response.json()).error;
    } catch {
      /* тіла відповіді може не бути */
    }
    throw new ApiError(detail || `Помилка сервера (${response.status}). Спробуйте пізніше.`, response.status);
  }

  return response.status === 204 ? null : response.json(); // 204 No Content — без тіла
}

export const api = {
  listTestCases: () => request('/testcases'),
  createTestCase: (data) => request('/testcases', { method: 'POST', body: JSON.stringify(data) }),
  updateTestCase: (id, data) => request(`/testcases/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTestCase: (id) => request(`/testcases/${id}`, { method: 'DELETE' }),
  listSuites: () => request('/suites'),
  listRuns: () => request('/runs'),
};
