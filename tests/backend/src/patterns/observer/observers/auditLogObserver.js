// Конкретний спостерігач: зберігає подію в таблиці audit_log.
export class AuditLogObserver {
  constructor(auditRepository) {
    this.audit = auditRepository;
  }

  update(event) {
    this.audit.add(event);
  }
}
