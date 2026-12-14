import { PRIORITIES } from '../utils/validation.js';

// Картка одного тест-кейса: код, назва, набір, пріоритет, статус і кнопки дій.
export default function TestCaseCard({ testCase, suiteName, onEdit, onDelete }) {
  const priority = PRIORITIES.find((p) => p.value === testCase.priority);

  return (
    <article className="card" data-testid="case-card" data-code={testCase.code}>
      <div className="card__top">
        <span className="card__code" data-testid="case-code">
          {testCase.code}
        </span>
        <span className={`badge badge--${testCase.priority}`}>{priority?.label}</span>
      </div>
      <h3 className="card__title" data-testid="case-title">
        {testCase.title}
      </h3>
      <p className="card__meta">
        {suiteName} · {testCase.active ? 'Активний' : 'Вимкнений'}
      </p>
      <div className="card__actions">
        <button className="btn btn--small" onClick={() => onEdit(testCase)} data-testid="edit-btn">
          Редагувати
        </button>
        <button className="btn btn--small btn--ghost-danger" onClick={() => onDelete(testCase)} data-testid="delete-btn">
          Видалити
        </button>
      </div>
    </article>
  );
}
