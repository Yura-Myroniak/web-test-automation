"""Спільні фікстури PyTest: налаштування, драйвер, Page Object-и, скриншоти при падінні."""
import json
import re
import urllib.request
from datetime import datetime
from pathlib import Path

import pytest

from core.config import load_settings
from core.driver_factory import create_driver, supported_browsers
from pages.runs_page import RunsPage
from pages.test_cases_page import TestCasesPage

REPORTS = Path(__file__).parent / "reports"


def pytest_addoption(parser):
    g = parser.getgroup("web-test-automation")
    g.addoption("--base-url", default=None, help="Адреса застосунку (за замовчуванням http://localhost:5173)")
    g.addoption("--browser", default=None, choices=supported_browsers(), help="chrome | firefox | edge")
    g.addoption("--headed", action="store_true", help="Запускати браузер з вікном (за замовчуванням headless)")


@pytest.fixture(scope="session")
def settings(request):
    return load_settings(
        base_url=request.config.getoption("--base-url"),
        browser=request.config.getoption("--browser"),
        headless=False if request.config.getoption("--headed") else None,
    )


@pytest.fixture
def driver(settings):
    drv = create_driver(settings.browser, settings.headless)
    yield drv
    drv.quit()


@pytest.fixture
def cases_page(driver, settings) -> TestCasesPage:
    return TestCasesPage(driver, settings.base_url, settings.timeout)


@pytest.fixture
def runs_page(driver, settings) -> RunsPage:
    return RunsPage(driver, settings.base_url, settings.timeout)


@pytest.fixture
def cleanup_cases(settings):
    """Тест додає в список коди, які створив; після тесту вони видаляються через REST API,
    щоб тести не залишали сміття в базі та не залежали один від одного."""
    codes: list[str] = []
    yield codes
    api = f"{settings.base_url}/api/testcases"
    try:
        with urllib.request.urlopen(api, timeout=5) as resp:
            items = json.load(resp)
        items = items if isinstance(items, list) else items.get("items", [])
        for item in items:
            if item["code"] in codes:
                req = urllib.request.Request(f"{api}/{item['id']}", method="DELETE")
                urllib.request.urlopen(req, timeout=5).close()
    except Exception as exc:  # очищення не повинно ламати звіт
        print(f"[cleanup] не вдалося видалити {codes}: {exc}")


@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item, call):
    """При падінні тесту зберігає скриншот у reports/screenshots/."""
    outcome = yield
    report = outcome.get_result()
    if report.when == "call" and report.failed:
        drv = item.funcargs.get("driver")
        if drv is not None:
            REPORTS.joinpath("screenshots").mkdir(parents=True, exist_ok=True)
            name = re.sub(r"[^\w\-]+", "_", item.name)
            path = REPORTS / "screenshots" / f"{datetime.now():%Y%m%d_%H%M%S}_{name}.png"
            drv.save_screenshot(str(path))
            report.sections.append(("Скриншот", str(path)))
