// SQLite зберігає дату як '2026-12-10 10:00:00'; для JSON віддаємо формат ISO 8601.
const iso = (value) => (value ? value.replace(' ', 'T') : null);

const toModel = (row) => ({
  id: row.id,
  startedAt: iso(row.started_at),
  finishedAt: iso(row.finished_at),
  browser: row.browser,
  trigger: row.trigger_source,
  headless: Boolean(row.headless),
  baseUrl: row.base_url,
  total: row.total,
  passed: row.passed,
  failed: row.failed,
  skipped: row.skipped,
});

// Підсумки по статусах рахуємо агрегатним запитом із таблиці результатів.
const SELECT = `
  SELECT r.run_id AS id, r.started_at, r.finished_at, r.browser, r.trigger_source, r.headless, r.base_url,
         COUNT(t.result_id) AS total,
         COALESCE(SUM(t.status = 'passed'), 0)  AS passed,
         COALESCE(SUM(t.status = 'failed'), 0)  AS failed,
         COALESCE(SUM(t.status = 'skipped'), 0) AS skipped
  FROM test_runs r LEFT JOIN test_results t ON t.run_id = r.run_id`;

export function createRunRepository(db) {
  return {
    findAll: () => db.prepare(`${SELECT} GROUP BY r.run_id ORDER BY r.run_id`).all().map(toModel),

    findById(id) {
      const row = db.prepare(`${SELECT} WHERE r.run_id = ? GROUP BY r.run_id`).get(id);
      return row ? toModel(row) : null;
    },

    findResults(runId) {
      return db
        .prepare(
          `SELECT t.result_id AS id, c.code, c.title, t.status, t.duration_ms AS durationMs, t.error_message AS errorMessage
           FROM test_results t JOIN test_cases c ON c.case_id = t.case_id
           WHERE t.run_id = ? ORDER BY t.result_id`,
        )
        .all(runId)
        .map((r) => ({ ...r }));
    },
  };
}
