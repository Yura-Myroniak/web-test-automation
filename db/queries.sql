-- Тестові запити до бази даних

-- Q1. Усі тест-кейси з назвами наборів
SELECT c.code, c.title, s.name AS suite, c.priority
FROM test_cases c
JOIN test_suites s ON s.suite_id = c.suite_id
ORDER BY c.case_id;

-- Q2. Зведення за кожним прогоном
SELECT r.run_id, r.browser, r.trigger_source,
       COUNT(*)                                            AS total,
       SUM(CASE WHEN t.status = 'passed'  THEN 1 ELSE 0 END) AS passed,
       SUM(CASE WHEN t.status = 'failed'  THEN 1 ELSE 0 END) AS failed,
       SUM(CASE WHEN t.status = 'skipped' THEN 1 ELSE 0 END) AS skipped
FROM test_runs r
JOIN test_results t ON t.run_id = r.run_id
GROUP BY r.run_id
ORDER BY r.run_id;

-- Q3. Усі провалені тести з текстом помилки
SELECT t.run_id, c.code, t.error_message
FROM test_results t
JOIN test_cases c ON c.case_id = t.case_id
WHERE t.status = 'failed'
ORDER BY t.run_id;

-- Q4. Відсоток пройдених тестів за наборами (без пропущених)
SELECT s.name AS suite,
       COUNT(*) AS executed,
       SUM(CASE WHEN t.status = 'passed' THEN 1 ELSE 0 END) AS passed,
       ROUND(100.0 * SUM(CASE WHEN t.status = 'passed' THEN 1 ELSE 0 END) / COUNT(*), 1) AS pass_rate_percent
FROM test_results t
JOIN test_cases  c ON c.case_id  = t.case_id
JOIN test_suites s ON s.suite_id = c.suite_id
WHERE t.status <> 'skipped'
GROUP BY s.suite_id
ORDER BY s.name;

-- Q5. Середня тривалість виконання тест-кейсів (мс)
SELECT c.code, ROUND(AVG(t.duration_ms)) AS avg_duration_ms
FROM test_results t
JOIN test_cases c ON c.case_id = t.case_id
WHERE t.status <> 'skipped'
GROUP BY c.case_id
ORDER BY avg_duration_ms DESC;

-- Q6. Провалені тести зі скриншотами
SELECT t.run_id, c.code, sh.file_path
FROM screenshots sh
JOIN test_results t ON t.result_id = sh.result_id
JOIN test_cases   c ON c.case_id   = t.case_id
ORDER BY t.run_id;

-- Q7. Результати параметризованого тесту з наборами даних
SELECT t.run_id, d.label, t.status
FROM test_results t
JOIN test_data_sets d ON d.dataset_id = t.dataset_id
WHERE t.run_id = 1
ORDER BY d.dataset_id;
