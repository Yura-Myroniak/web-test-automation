"""Шар доступу до даних (Repository) для інтеграційних тестів лаб. 11.

Працює з тією самою схемою БД, що й бекенд (db/schema.sql, лаб. 5).
"""
import sqlite3


class TestCaseRepository:
    __test__ = False  # pytest не повинен сприймати клас як набір тестів

    def __init__(self, connection: sqlite3.Connection):
        self.db = connection

    def add(self, suite_id, code, title, priority="medium", active=True):
        cursor = self.db.execute(
            "INSERT INTO test_cases (suite_id, code, title, priority, is_active) "
            "VALUES (?, ?, ?, ?, ?)",
            (suite_id, code, title, priority, 1 if active else 0),
        )
        self.db.commit()
        return cursor.lastrowid

    def get(self, case_id):
        return self.db.execute(
            "SELECT case_id, suite_id, code, title, priority, is_active "
            "FROM test_cases WHERE case_id = ?",
            (case_id,),
        ).fetchone()

    def run_summary(self, run_id):
        """Підсумок прогону: кількість passed / failed / skipped (JOIN результатів)."""
        rows = self.db.execute(
            "SELECT status, COUNT(*) FROM test_results WHERE run_id = ? GROUP BY status",
            (run_id,),
        ).fetchall()
        summary = {"passed": 0, "failed": 0, "skipped": 0}
        summary.update(dict(rows))
        return summary
