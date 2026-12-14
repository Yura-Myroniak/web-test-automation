"""Функціональне тестування (лаб. 11, завдання 1): тест-кейси TC-001 … TC-016.

Тести виконуються проти справжнього бекенду: фікстура server запускає
`node backend/src/server.js` на вільному порту з окремою тимчасовою БД.
Потрібні Node.js >= 22.13 та pytest. Запуск: pytest tests/lab11/test_functional_api.py -v
"""
import json
import os
import socket
import subprocess
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

import pytest

BACKEND = Path(__file__).resolve().parents[2] / "backend"


def _free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


@pytest.fixture(scope="module")
def base_url():
    port = _free_port()
    tmp = tempfile.mkdtemp()
    env = {**os.environ, "PORT": str(port), "DB_FILE": str(Path(tmp) / "test.db"), "LOG": "off"}
    proc = subprocess.Popen(["node", "src/server.js"], cwd=BACKEND, env=env,
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    url = f"http://127.0.0.1:{port}/api"
    for _ in range(50):
        try:
            urllib.request.urlopen(url + "/health", timeout=0.5)
            break
        except OSError:
            time.sleep(0.2)
    else:
        proc.kill()
        pytest.fail("Сервер не запустився")
    yield url
    proc.terminate()
    proc.wait(timeout=5)


def call(base_url, method, path, body=None, token=None):
    """Виконує HTTP-запит і повертає (код, розібране JSON-тіло)."""
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    data = json.dumps(body).encode() if body is not None else None
    request = urllib.request.Request(base_url + path, data=data, method=method, headers=headers)
    try:
        with urllib.request.urlopen(request) as response:
            raw = response.read()
            return response.status, json.loads(raw) if raw else None
    except urllib.error.HTTPError as error:
        raw = error.read()
        return error.code, json.loads(raw) if raw else None


def login(base_url, username, password):
    status, body = call(base_url, "POST", "/auth/login", {"username": username, "password": password})
    assert status == 200
    return body["token"]


# ---------------- Позитивні тест-кейси ----------------

def test_tc001_registration(base_url, actual):
    status, body = call(base_url, "POST", "/auth/register", {"username": "student1", "password": "Student123"})
    actual("TC-001", f"{status}, роль {body.get('role')}, пароль у відповіді: {'password' in body}")
    assert status == 201 and body["role"] == "tester" and "password" not in body


def test_tc002_login_valid(base_url, actual):
    status, body = call(base_url, "POST", "/auth/login", {"username": "student1", "password": "Student123"})
    actual("TC-002", f"{status}, токен отримано: {bool(body.get('token'))}")
    assert status == 200 and body["token"]


def test_tc003_list_test_cases(base_url, actual):
    status, body = call(base_url, "GET", "/testcases")
    actual("TC-003", f"{status}, записів: {len(body)}")
    assert status == 200 and len(body) == 6


def test_tc004_search(base_url, actual):
    status, body = call(base_url, "GET", "/testcases?q=cart")
    codes = [c["code"] for c in body]
    actual("TC-004", f"{status}, знайдено: {', '.join(codes)}")
    assert status == 200 and codes == ["TC-CART-01", "TC-CART-02"]


def test_tc005_filter(base_url, actual):
    status, body = call(base_url, "GET", "/testcases?priority=high&suiteId=1")
    codes = [c["code"] for c in body]
    actual("TC-005", f"{status}, знайдено: {', '.join(codes)}")
    assert status == 200 and codes == ["TC-AUTH-01", "TC-AUTH-02"]


def test_tc006_add_test_case(base_url, actual):
    token = login(base_url, "tester", "Tester#2026")
    status, body = call(base_url, "POST", "/testcases",
                        {"code": "TC-AUTH-10", "title": "Вихід із системи", "suiteId": 1}, token)
    actual("TC-006", f"{status}, id = {body.get('id')}, пріоритет за замовчуванням: {body.get('priority')}")
    assert status == 201 and body["priority"] == "medium"


def test_tc007_run_report(base_url, actual):
    status, runs = call(base_url, "GET", "/runs")
    status2, detail = call(base_url, "GET", "/runs/1")
    results = detail["results"]
    first = runs[0]
    actual("TC-007", f"{status}/{status2}, прогон 1: passed {first['passed']}, failed {first['failed']}, "
                     f"skipped {first['skipped']}, результатів у звіті: {len(results)}")
    assert (first["passed"], first["failed"], first["skipped"]) == (6, 1, 1) and len(results) == 8


def test_tc008_edit(base_url, actual):
    token = login(base_url, "tester", "Tester#2026")
    status, body = call(base_url, "PATCH", "/testcases/1", {"title": "Вхід із правильними даними"}, token)
    actual("TC-008", f"{status}, нова назва: {body.get('title')}")
    assert status == 200 and body["title"] == "Вхід із правильними даними"


def test_tc009_delete_by_admin(base_url, actual):
    token = login(base_url, "admin", "Admin#2026")
    created = call(base_url, "POST", "/testcases", {"code": "TC-DEL-01", "title": "Запис для видалення", "suiteId": 1}, token)[1]
    status, _ = call(base_url, "DELETE", f"/testcases/{created['id']}", token=token)
    after, _ = call(base_url, "GET", f"/testcases/{created['id']}")
    actual("TC-009", f"DELETE → {status}, повторний GET → {after}")
    assert status == 204 and after == 404


# ---------------- Негативні тест-кейси ----------------

def test_tc010_login_wrong_password(base_url, actual):
    status, body = call(base_url, "POST", "/auth/login", {"username": "student1", "password": "Wrong123"})
    actual("TC-010", f"{status}, повідомлення: «{body.get('message')}»")
    assert status == 401 and body["message"]


def test_tc011_login_empty_username(base_url, actual):
    status, body = call(base_url, "POST", "/auth/login", {"username": "", "password": "Student123"})
    actual("TC-011", f"{status}, повідомлення: «{body.get('message')}»")
    assert status == 400 and "username" in body["details"]


def test_tc012_add_without_token(base_url, actual):
    status, body = call(base_url, "POST", "/testcases", {"code": "TC-NEW-01", "title": "Без токена", "suiteId": 1})
    actual("TC-012", f"{status}, повідомлення: «{body.get('message')}»")
    assert status == 401


def test_tc013_add_invalid_code(base_url, actual):
    token = login(base_url, "tester", "Tester#2026")
    status, body = call(base_url, "POST", "/testcases", {"code": "abc", "title": "Некоректний код", "suiteId": 1}, token)
    actual("TC-013", f"{status}, помилка по полю: {', '.join(body.get('details', {}))}")
    assert status == 400 and "code" in body["details"]


def test_tc014_register_duplicate_username_other_case(base_url, actual):
    status, body = call(base_url, "POST", "/auth/register", {"username": "STUDENT1", "password": "Student123"})
    actual("TC-014", f"{status}, " + (body.get("message") or f"створено користувача {body.get('username')}"))
    assert status == 409


def test_tc015_search_special_character(base_url, actual):
    status, body = call(base_url, "GET", "/testcases?q=%25")
    actual("TC-015", f"{status}, повернуто записів: {len(body)}")
    assert status == 200 and body == []


def test_tc016_delete_by_tester_forbidden(base_url, actual):
    token = login(base_url, "tester", "Tester#2026")
    status, body = call(base_url, "DELETE", "/testcases/2", token=token)
    actual("TC-016", f"{status}, повідомлення: «{body.get('message')}»")
    assert status == 403
