-- Тестові записи для перевірки структури бази даних
PRAGMA foreign_keys = ON;

INSERT INTO test_suites (suite_id, name, description) VALUES
 (1, 'Authorization', 'Вхід користувача в систему'),
 (2, 'Catalog',       'Перегляд і сортування товарів'),
 (3, 'Cart',          'Робота з кошиком');

INSERT INTO test_cases (case_id, suite_id, code, title, priority, is_active) VALUES
 (1, 1, 'TC-AUTH-01', 'Успішний вхід із коректними даними',        'high',   1),
 (2, 1, 'TC-AUTH-02', 'Вхід із некоректними даними (параметризований)', 'high', 1),
 (3, 1, 'TC-AUTH-03', 'Вхід заблокованого користувача',            'medium', 1),
 (4, 3, 'TC-CART-01', 'Додавання товару до кошика',                'high',   1),
 (5, 3, 'TC-CART-02', 'Видалення товару з кошика',                 'medium', 1),
 (6, 2, 'TC-CAT-01',  'Сортування товарів за ціною',               'low',    0);

INSERT INTO test_data_sets (dataset_id, case_id, label, input_value, expected_result) VALUES
 (1, 2, 'Порожній пароль',   'user=standard_user; password=',         'Повідомлення про обов''язковий пароль'),
 (2, 2, 'Неправильний пароль', 'user=standard_user; password=wrong',  'Повідомлення про невірні дані'),
 (3, 2, 'Невідомий користувач', 'user=unknown_user; password=secret', 'Повідомлення про невірні дані');

INSERT INTO test_runs (run_id, started_at, finished_at, browser, base_url, headless, trigger_source) VALUES
 (1, '2026-12-10 10:00:00', '2026-12-10 10:00:19', 'chrome',  'https://www.saucedemo.com', 0, 'local'),
 (2, '2026-12-11 09:30:00', '2026-12-11 09:30:21', 'firefox', 'https://www.saucedemo.com', 1, 'ci'),
 (3, '2026-12-12 18:15:00', '2026-12-12 18:15:17', 'chrome',  'https://www.saucedemo.com', 1, 'ci');

INSERT INTO test_results (result_id, run_id, case_id, dataset_id, status, duration_ms, error_message) VALUES
 -- прогін 1
 (1,  1, 1, NULL, 'passed',  1850, NULL),
 (2,  1, 2, 1,    'passed',  1420, NULL),
 (3,  1, 2, 2,    'passed',  1390, NULL),
 (4,  1, 2, 3,    'passed',  1405, NULL),
 (5,  1, 3, NULL, 'failed',  2210, 'Елемент повідомлення про блокування не знайдено'),
 (6,  1, 4, NULL, 'passed',  2650, NULL),
 (7,  1, 5, NULL, 'passed',  2540, NULL),
 (8,  1, 6, NULL, 'skipped', 0,    NULL),
 -- прогін 2
 (9,  2, 1, NULL, 'passed',  2100, NULL),
 (10, 2, 2, 1,    'passed',  1560, NULL),
 (11, 2, 2, 2,    'passed',  1510, NULL),
 (12, 2, 2, 3,    'passed',  1535, NULL),
 (13, 2, 3, NULL, 'passed',  2300, NULL),
 (14, 2, 4, NULL, 'passed',  2890, NULL),
 (15, 2, 5, NULL, 'failed',  3120, 'Товар залишився в кошику після видалення'),
 (16, 2, 6, NULL, 'skipped', 0,    NULL),
 -- прогін 3
 (17, 3, 1, NULL, 'passed',  1790, NULL),
 (18, 3, 2, 1,    'passed',  1380, NULL),
 (19, 3, 2, 2,    'passed',  1360, NULL),
 (20, 3, 2, 3,    'passed',  1375, NULL),
 (21, 3, 3, NULL, 'failed',  2190, 'Елемент повідомлення про блокування не знайдено'),
 (22, 3, 4, NULL, 'passed',  2580, NULL),
 (23, 3, 5, NULL, 'passed',  2490, NULL),
 (24, 3, 6, NULL, 'skipped', 0,    NULL);

INSERT INTO screenshots (screenshot_id, result_id, file_path, created_at) VALUES
 (1, 5,  'reports/screenshots/run1_TC-AUTH-03.png', '2026-12-10 10:00:09'),
 (2, 15, 'reports/screenshots/run2_TC-CART-02.png', '2026-12-11 09:30:15'),
 (3, 21, 'reports/screenshots/run3_TC-AUTH-03.png', '2026-12-12 18:15:09');
