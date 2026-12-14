const toModel = (row) => (row ? { ...row } : null);

export function createUserRepository(db) {
  const SELECT = 'SELECT user_id AS id, username, password_hash AS passwordHash, role FROM users';
  return {
    // Логін нечутливий до регістру: Tester і tester — один користувач (виправлення дефекту DEF-002)
    findByUsername: (username) => toModel(db.prepare(`${SELECT} WHERE username = ? COLLATE NOCASE`).get(username)),
    findById: (id) => toModel(db.prepare(`${SELECT} WHERE user_id = ?`).get(id)),
    create({ username, passwordHash, role }) {
      const result = db
        .prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)')
        .run(username, passwordHash, role);
      return this.findById(Number(result.lastInsertRowid));
    },
  };
}
