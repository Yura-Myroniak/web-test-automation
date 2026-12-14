-- Лабораторна робота № 5. Схема бази даних системи автоматизованого тестування вебзастосунків
-- СУБД: SQLite 3

PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS screenshots;
DROP TABLE IF EXISTS test_results;
DROP TABLE IF EXISTS test_runs;
DROP TABLE IF EXISTS test_data_sets;
DROP TABLE IF EXISTS test_cases;
DROP TABLE IF EXISTS test_suites;

-- Набори тестів (модулі застосунку)
CREATE TABLE test_suites (
    suite_id    INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL UNIQUE,
    description TEXT
);

-- Тест-кейси
CREATE TABLE test_cases (
    case_id   INTEGER PRIMARY KEY AUTOINCREMENT,
    suite_id  INTEGER NOT NULL REFERENCES test_suites(suite_id) ON DELETE CASCADE,
    code      TEXT NOT NULL UNIQUE,
    title     TEXT NOT NULL,
    priority  TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))
);

-- Набори даних для параметризованих тестів
CREATE TABLE test_data_sets (
    dataset_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    case_id         INTEGER NOT NULL REFERENCES test_cases(case_id) ON DELETE CASCADE,
    label           TEXT NOT NULL,
    input_value     TEXT,
    expected_result TEXT NOT NULL
);

-- Прогони тестів
CREATE TABLE test_runs (
    run_id         INTEGER PRIMARY KEY AUTOINCREMENT,
    started_at     TEXT NOT NULL,
    finished_at    TEXT,
    browser        TEXT NOT NULL CHECK (browser IN ('chrome', 'firefox')),
    base_url       TEXT NOT NULL,
    headless       INTEGER NOT NULL DEFAULT 0 CHECK (headless IN (0, 1)),
    trigger_source TEXT NOT NULL DEFAULT 'local' CHECK (trigger_source IN ('local', 'ci'))
);

-- Результати виконання (зв'язуюча таблиця між прогонами та тест-кейсами)
CREATE TABLE test_results (
    result_id     INTEGER PRIMARY KEY AUTOINCREMENT,
    run_id        INTEGER NOT NULL REFERENCES test_runs(run_id) ON DELETE CASCADE,
    case_id       INTEGER NOT NULL REFERENCES test_cases(case_id),
    dataset_id    INTEGER REFERENCES test_data_sets(dataset_id),
    status        TEXT NOT NULL CHECK (status IN ('passed', 'failed', 'skipped')),
    duration_ms   INTEGER NOT NULL CHECK (duration_ms >= 0),
    error_message TEXT
);

-- Скриншоти помилок
CREATE TABLE screenshots (
    screenshot_id INTEGER PRIMARY KEY AUTOINCREMENT,
    result_id     INTEGER NOT NULL REFERENCES test_results(result_id) ON DELETE CASCADE,
    file_path     TEXT NOT NULL,
    created_at    TEXT NOT NULL
);

CREATE INDEX idx_cases_suite  ON test_cases(suite_id);
CREATE INDEX idx_results_run  ON test_results(run_id);
CREATE INDEX idx_results_case ON test_results(case_id);
