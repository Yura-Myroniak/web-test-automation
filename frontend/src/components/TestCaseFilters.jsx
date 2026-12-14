import { PRIORITIES } from '../utils/validation.js';

// Панель пошуку й фільтрів. Стан фільтрів живе в батьківській сторінці,
// тут — лише відображення та виклик onChange.
export default function TestCaseFilters({ filters, suites, onChange }) {
  const set = (patch) => onChange({ ...filters, ...patch });

  return (
    <div className="filters" data-testid="filters">
      <input
        type="search"
        placeholder="Пошук за кодом або назвою"
        aria-label="Пошук"
        value={filters.query}
        onChange={(e) => set({ query: e.target.value })}
        data-testid="search"
      />
      <select
        aria-label="Набір тестів"
        value={filters.suiteId}
        onChange={(e) => set({ suiteId: e.target.value })}
        data-testid="filter-suite"
      >
        <option value="all">Усі набори</option>
        {suites.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
      <select
        aria-label="Пріоритет"
        value={filters.priority}
        onChange={(e) => set({ priority: e.target.value })}
        data-testid="filter-priority"
      >
        <option value="all">Будь-який пріоритет</option>
        {PRIORITIES.map((p) => (
          <option key={p.value} value={p.value}>
            {p.label}
          </option>
        ))}
      </select>
      <label className="check">
        <input
          type="checkbox"
          checked={filters.onlyActive}
          onChange={(e) => set({ onlyActive: e.target.checked })}
          data-testid="filter-active"
        />
        Лише активні
      </label>
    </div>
  );
}
