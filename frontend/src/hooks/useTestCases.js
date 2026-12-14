import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';

// Хук інкапсулює стан списку тест-кейсів і всі CRUD-операції.
// Компонент-сторінка отримує готові дані й функції та не знає про fetch.
export function useTestCases() {
  const [items, setItems] = useState([]); // список тест-кейсів
  const [suites, setSuites] = useState([]); // набори тестів для фільтра й форми
  const [loading, setLoading] = useState(true); // true, поки йде початкове завантаження
  const [error, setError] = useState(null); // текст помилки завантаження

  // READ: два запити виконуються паралельно
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cases, suiteList] = await Promise.all([api.listTestCases(), api.listSuites()]);
      setItems(cases);
      setSuites(suiteList);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Операції зміни даних: локальний стан оновлюється ЛИШЕ після успішної відповіді
  // сервера, а помилки (наприклад, 409) прокидаються до форми через throw.

  // CREATE: POST /testcases
  const create = async (values) => {
    const created = await api.createTestCase(values);
    setItems((prev) => [...prev, created]);
    return created;
  };

  // UPDATE: PUT /testcases/:id
  const update = async (id, values) => {
    const updated = await api.updateTestCase(id, values);
    setItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
    return updated;
  };

  // DELETE: DELETE /testcases/:id
  const remove = async (id) => {
    await api.deleteTestCase(id);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return { items, suites, loading, error, reload: load, create, update, remove };
}
