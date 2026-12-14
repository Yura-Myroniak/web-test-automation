const SELECT = 'SELECT suite_id AS id, name, description FROM test_suites';

export function createSuiteRepository(db) {
  return {
    findAll: () => db.prepare(`${SELECT} ORDER BY suite_id`).all().map((r) => ({ ...r })),
    findById: (id) => {
      const row = db.prepare(`${SELECT} WHERE suite_id = ?`).get(id);
      return row ? { ...row } : null;
    },
  };
}
