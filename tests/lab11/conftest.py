import json
import os
import sys
from pathlib import Path

import pytest

# дозволяє імпортувати validator.py та repository.py з цієї папки
sys.path.insert(0, str(Path(__file__).parent))

_ACTUAL = {}  # id тест-кейса -> фактичний результат (текст для таблиці звіту)
_STATUS = {}  # id тест-кейса -> PASS / FAIL


@pytest.fixture
def actual():
    """Функція actual('TC-001', 'текст') запам'ятовує фактичний результат для звіту."""
    return lambda tc_id, text: _ACTUAL.__setitem__(tc_id, text)


@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item, call):
    outcome = yield
    report = outcome.get_result()
    if report.when == "call":
        tc_id = item.name.split("_")[1].upper().replace("TC", "TC-") if item.name.startswith("test_tc") else None
        if tc_id:
            _STATUS[tc_id] = "PASS" if report.passed else "FAIL"


def pytest_sessionfinish(session, exitstatus):
    path = os.environ.get("FUNCTIONAL_RESULTS")
    if path and _STATUS:
        rows = {k: {"status": _STATUS[k], "actual": _ACTUAL.get(k, "")} for k in sorted(_STATUS)}
        Path(path).write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
