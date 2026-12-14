"""Інтеграційні тести «репозиторій ↔ БД» (лаб. 11, завдання 3).

Тестова БД створюється в пам'яті зі схеми db/schema.sql та db/seed.sql (лаб. 5).
Запуск: pytest tests/lab11/test_integration_db.py -v
"""
import sqlite3
from pathlib import Path

import pytest

from repository import TestCaseRepository

DB_DIR = Path(__file__).resolve().parents[2] / "db"


@pytest.fixture
def repository():
    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys = ON")
    db.executescript((DB_DIR / "schema.sql").read_text(encoding="utf-8"))
    db.executescript((DB_DIR / "seed.sql").read_text(encoding="utf-8"))
    yield TestCaseRepository(db)
    db.close()


def test_it001_add_test_case_and_read_by_id(repository):
    """IT-001: тест-кейс зберігається в БД і читається за ідентифікатором."""
    case_id = repository.add(1, "TC-AUTH-10", "Вихід із системи", "high")
    assert repository.get(case_id) == (case_id, 1, "TC-AUTH-10", "Вихід із системи", "high", 1)


def test_it002_database_rejects_duplicate_code_and_unknown_suite(repository):
    """IT-002: цілісність БД — унікальний код і зовнішній ключ suite_id."""
    with pytest.raises(sqlite3.IntegrityError):
        repository.add(1, "TC-AUTH-01", "Дублікат коду")
    with pytest.raises(sqlite3.IntegrityError):
        repository.add(99, "TC-NEW-01", "Неіснуючий набір")


def test_it003_run_summary_matches_seed_data(repository):
    """IT-003: підсумок прогону 1, отриманий агрегуванням у БД, дорівнює 6 / 1 / 1."""
    assert repository.run_summary(1) == {"passed": 6, "failed": 1, "skipped": 1}
