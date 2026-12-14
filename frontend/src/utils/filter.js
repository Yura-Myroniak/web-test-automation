export const DEFAULT_FILTERS = { query: '', suiteId: 'all', priority: 'all', onlyActive: false };

// Фільтрація виконується на клієнті, бо тест-кейсів небагато.
// Для великих обсягів ці умови передавалися б у запит до API.
export function filterTestCases(items, { query, suiteId, priority, onlyActive }) {
  const q = query.trim().toLowerCase();
  return items.filter(
    (tc) =>
      (!q || tc.code.toLowerCase().includes(q) || tc.title.toLowerCase().includes(q)) &&
      (suiteId === 'all' || String(tc.suiteId) === String(suiteId)) &&
      (priority === 'all' || tc.priority === priority) &&
      (!onlyActive || tc.active),
  );
}
