"""Модуль перевірки даних системи автоматизованого тестування (лаб. 11).

Правила дзеркалять серверну валідацію бекенду (backend/src/validators),
тому модуль використовується в модульних тестах і далі — у курсовій роботі.
"""
import re

PRIORITIES = ("high", "medium", "low")
_CODE_PATTERN = re.compile(r"^TC-[A-Z]{2,5}-\d{2}$")


def is_valid_code(code: str) -> bool:
    """Код тест-кейса має вигляд TC-AUTH-01."""
    if not isinstance(code, str):
        raise TypeError("Код має бути рядком")
    return bool(_CODE_PATTERN.match(code.strip()))


def is_valid_title(title: str) -> bool:
    """Назва: від 5 до 120 символів після обрізання пробілів."""
    if not isinstance(title, str):
        raise TypeError("Назва має бути рядком")
    return 5 <= len(title.strip()) <= 120


def is_valid_priority(priority: str) -> bool:
    """Пріоритет: high, medium або low."""
    return priority in PRIORITIES


def calculate_pass_rate(passed: int, failed: int, skipped: int = 0) -> float:
    """Відсоток успішних тестів серед виконаних (пропущені не враховуються)."""
    if min(passed, failed, skipped) < 0:
        raise ValueError("Кількість тестів не може бути від'ємною")
    executed = passed + failed
    if executed == 0:
        raise ValueError("Немає виконаних тестів")
    return round(passed / executed * 100, 1)


def run_status(passed: int, failed: int, skipped: int = 0) -> str:
    """Підсумок прогону: failed — якщо є хоч один провал; passed; empty — якщо нічого не виконано."""
    if min(passed, failed, skipped) < 0:
        raise ValueError("Кількість тестів не може бути від'ємною")
    if failed > 0:
        return "failed"
    return "passed" if passed > 0 else "empty"
