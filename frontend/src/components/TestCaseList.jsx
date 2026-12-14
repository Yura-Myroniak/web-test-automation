import TestCaseCard from './TestCaseCard.jsx';

// Адаптивна сітка карток (CSS Grid, див. .grid у main.css).
export default function TestCaseList({ items, suites, onEdit, onDelete }) {
  const suiteName = (id) => suites.find((s) => s.id === id)?.name ?? '—';

  return (
    <div className="grid" data-testid="case-list">
      {items.map((tc) => (
        <TestCaseCard key={tc.id} testCase={tc} suiteName={suiteName(tc.suiteId)} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </div>
  );
}
