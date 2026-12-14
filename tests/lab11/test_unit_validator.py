"""Модульні тести (лаб. 11, завдання 2). Запуск: pytest tests/lab11/test_unit_validator.py -v"""
import pytest

from validator import (
    calculate_pass_rate,
    is_valid_code,
    is_valid_priority,
    is_valid_title,
    run_status,
)


def test_valid_code():
    assert is_valid_code("TC-AUTH-01") is True
    assert is_valid_code("TC-CAT-12") is True


@pytest.mark.parametrize("code", ["tc-auth-01", "TC-A-01", "TC-AUTH-1", "AUTH-01", ""])
def test_invalid_code(code):
    assert is_valid_code(code) is False


def test_code_type_error():
    with pytest.raises(TypeError):
        is_valid_code(123)


def test_title_boundaries():
    assert is_valid_title("abcde") is True
    assert is_valid_title("a" * 120) is True
    assert is_valid_title("abcd") is False
    assert is_valid_title("a" * 121) is False


def test_title_whitespace_is_trimmed():
    assert is_valid_title("   ab   ") is False


def test_priority_values():
    assert is_valid_priority("high") is True
    assert is_valid_priority("critical") is False


def test_pass_rate_ignores_skipped():
    assert calculate_pass_rate(6, 1, 1) == 85.7


def test_pass_rate_no_executed_tests():
    with pytest.raises(ValueError):
        calculate_pass_rate(0, 0, 5)


def test_pass_rate_negative_values():
    with pytest.raises(ValueError):
        calculate_pass_rate(-1, 2)


def test_run_status():
    assert run_status(5, 1) == "failed"
    assert run_status(5, 0, 2) == "passed"
    assert run_status(0, 0, 3) == "empty"
