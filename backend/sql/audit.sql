-- Лабораторна робота № 12. Журнал аудиту подій над тест-кейсами (ведеться патерном Observer)
CREATE TABLE IF NOT EXISTS audit_log (
    audit_id   INTEGER PRIMARY KEY AUTOINCREMENT,
    event_type TEXT NOT NULL,
    entity_id  INTEGER NOT NULL,
    entity_code TEXT NOT NULL,
    actor      TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
