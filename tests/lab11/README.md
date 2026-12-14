# Лабораторна робота 11 — тестування

Потрібні: Python 3.10+, `pip install pytest`, Node.js >= 22.13 (для функціональних тестів).

```
pytest tests/lab11 -v                        # усі 33 перевірки
pytest tests/lab11/test_unit_validator.py -v # модульні (10 функцій, 14 перевірок)
pytest tests/lab11/test_integration_db.py -v # інтеграційні IT-001 … IT-003
pytest tests/lab11/test_functional_api.py -v # функціональні TC-001 … TC-016
```

Функціональні тести самі запускають бекенд на вільному порту з тимчасовою БД.
