// Repository: єдиний шар, що працює з SQL. Усі запити параметризовані (знак ?),
// тому значення від користувача не можуть змінити структуру запиту (захист від SQL-ін'єкцій).
const SELECT = `SELECT case_id AS id, code, title, suite_id AS suiteId, priority, is_active AS active FROM test_cases`;

const toModel = (row) => (row ? { ...row, active: Boolean(row.active) } : null);

export function createTestCaseRepository(db) {
  return {
    findAll({ suiteId, priority, active, q } = {}) {
      const where = [];
      const params = [];
      if (suiteId !== undefined) (where.push('suite_id = ?'), params.push(suiteId));
      if (priority !== undefined) (where.push('priority = ?'), params.push(priority));
      if (active !== undefined) (where.push('is_active = ?'), params.push(active ? 1 : 0));
      if (q) {
        // Спецсимволи LIKE (% _ \) екрануємо, щоб пошук «%» шукав саме символ, а не «все»
        const pattern = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
        where.push("(code LIKE ? ESCAPE '\\' OR title LIKE ? ESCAPE '\\')");
        params.push(pattern, pattern);
      }
      const sql = `${SELECT}${where.length ? ` WHERE ${where.join(' AND ')}` : ''} ORDER BY case_id`;
      return db.prepare(sql).all(...params).map(toModel);
    },

    findById(id) {
      return toModel(db.prepare(`${SELECT} WHERE case_id = ?`).get(id));
    },

    findByCode(code) {
      return toModel(db.prepare(`${SELECT} WHERE code = ?`).get(code));
    },

    create({ code, title, suiteId, priority, active }) {
      const result = db
        .prepare('INSERT INTO test_cases (suite_id, code, title, priority, is_active) VALUES (?, ?, ?, ?, ?)')
        .run(suiteId, code, title, priority, active ? 1 : 0);
      return this.findById(Number(result.lastInsertRowid));
    },

    update(id, { code, title, suiteId, priority, active }) {
      db.prepare('UPDATE test_cases SET suite_id = ?, code = ?, title = ?, priority = ?, is_active = ? WHERE case_id = ?').run(
        suiteId,
        code,
        title,
        priority,
        active ? 1 : 0,
        id,
      );
      return this.findById(id);
    },

    countResults(id) {
      return db.prepare('SELECT COUNT(*) AS n FROM test_results WHERE case_id = ?').get(id).n;
    },

    delete(id) {
      return db.prepare('DELETE FROM test_cases WHERE case_id = ?').run(id).changes > 0;
    },
  };
}
