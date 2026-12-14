import { formatDateTime, durationSeconds, passRate } from '../utils/format.js';

// Картка прогону: браузер, середовище, дата, смуга прогресу та підсумок.
export default function RunCard({ run }) {
  const rate = passRate(run.passed, run.failed);
  const pct = (n) => `${(n / run.total) * 100}%`;

  return (
    <article className="card" data-testid="run-card">
      <div className="card__top">
        <span className="card__code">Прогін #{run.id}</span>
        <span className="badge">{run.headless ? 'headless' : 'з вікном'}</span>
      </div>
      <h3 className="card__title">
        {run.browser} · {run.trigger === "ci" ? "CI" : "локально"}
      </h3>
      <p className="card__meta">
        {formatDateTime(run.startedAt)} · {durationSeconds(run.startedAt, run.finishedAt)} с
      </p>
      <div className="bar" role="img" aria-label={`Пройдено ${run.passed}, провалено ${run.failed}, пропущено ${run.skipped}`}>
        <span className="bar__pass" style={{ width: pct(run.passed) }} />
        <span className="bar__fail" style={{ width: pct(run.failed) }} />
        <span className="bar__skip" style={{ width: pct(run.skipped) }} />
      </div>
      <p className="card__meta">
        ✔ {run.passed} · ✖ {run.failed} · ⏭ {run.skipped} з {run.total} · успішність {rate}%
      </p>
    </article>
  );
}
