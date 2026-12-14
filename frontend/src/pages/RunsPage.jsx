import { api } from '../api/client.js';
import { useResource } from '../hooks/useResource.js';
import { passRate } from '../utils/format.js';
import RunCard from '../components/RunCard.jsx';
import StatusMessage from '../components/StatusMessage.jsx';

// Екран історії прогонів: загальна статистика + картки прогонів (лише читання).
export default function RunsPage() {
  const { data: runs, loading, error, reload } = useResource(api.listRuns);

  if (loading) return <StatusMessage kind="loading" />;
  if (error) return <StatusMessage kind="error" text={error} onRetry={reload} />;

  const passed = runs.reduce((s, r) => s + r.passed, 0);
  const failed = runs.reduce((s, r) => s + r.failed, 0);

  return (
    <section>
      <div className="page-head">
        <h1>Прогони</h1>
      </div>
      <div className="stats" data-testid="stats">
        <div className="stat">
          <b>{runs.length}</b>
          <span>прогонів</span>
        </div>
        <div className="stat">
          <b>{passRate(passed, failed)}%</b>
          <span>середня успішність</span>
        </div>
        <div className="stat">
          <b>{failed}</b>
          <span>провалених</span>
        </div>
      </div>
      <div className="grid">
        {runs.map((r) => (
          <RunCard key={r.id} run={r} />
        ))}
      </div>
    </section>
  );
}
