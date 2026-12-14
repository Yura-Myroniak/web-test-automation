const toModel = (row) => ({
  id: row.id,
  type: row.type,
  entityId: row.entityId,
  entityCode: row.entityCode,
  actor: row.actor,
  createdAt: row.createdAt.replace(' ', 'T'),
});

export function createAuditRepository(db) {
  return {
    add({ type, entityId, entityCode, actor }) {
      db.prepare('INSERT INTO audit_log (event_type, entity_id, entity_code, actor) VALUES (?, ?, ?, ?)').run(
        type,
        entityId,
        entityCode,
        actor,
      );
    },

    findAll: () =>
      db
        .prepare(
          `SELECT audit_id AS id, event_type AS type, entity_id AS entityId, entity_code AS entityCode,
                  actor, created_at AS createdAt
           FROM audit_log ORDER BY audit_id`,
        )
        .all()
        .map(toModel),
  };
}
