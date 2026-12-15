# Автотести Selenium + PyTest (курсова робота)

UI-тести застосунку TestLab (React) за патерном **Page Object Model**.

```
tests/selenium/
├── core/            config.py (налаштування), driver_factory.py (фабрика WebDriver — Factory Method)
├── pages/           base_page.py, components.py, case_form.py, test_cases_page.py, runs_page.py  (Page Object-и)
├── tests/           test_cases_list.py, test_create_edit_delete.py, test_runs_and_navigation.py  (TC-UI-01…17)
├── examples/        test_without_pom.py — той самий сценарій без Page Object (для порівняння)
├── conftest.py      фікстури, опції командного рядка, скриншот при падінні
└── pytest.ini
```

## Запуск (Windows, PowerShell)

Потрібні: Python 3.10+, Node.js 20+, браузер Chrome (Selenium Manager сам завантажить драйвер; потрібен інтернет).

```powershell
# термінал 1 — mock API
cd frontend ; npm install ; npm run api
# термінал 2 — застосунок
cd frontend ; npm run dev
# термінал 3 — тести
cd tests\selenium
py -m venv .venv ; .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
pytest -v --headed            # з вікном браузера
```

Звичайні варіанти:

```powershell
pytest -v                       # headless Chrome
pytest -v --headed              # з вікном
pytest -v --browser firefox     # інший браузер
pytest -v -m smoke              # лише швидка перевірка
pytest -v --junitxml=reports\junit.xml
pytest examples -v              # сценарій без Page Object
```

Змінні середовища: `BASE_URL`, `BROWSER`, `HEADLESS=0`, `TIMEOUT`.
Скриншоти впалих тестів зберігаються у `reports/screenshots/`.
Якщо виконується `ExecutionPolicy`-помилка при активації venv: `Set-ExecutionPolicy -Scope Process Bypass`.
