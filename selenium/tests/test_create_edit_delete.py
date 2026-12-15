"""Додавання, валідація, редагування, видалення (TC-UI-08 … TC-UI-14)."""
import pytest

pytestmark = pytest.mark.ui

NEW_CODE = "TC-SEL-01"


def test_ui08_create_case_success(cases_page, cleanup_cases):
    cleanup_cases.append(NEW_CODE)
    page = cases_page.open()
    _, total_before = page.counter()

    page.create_case(NEW_CODE, "Перевірка створення через Selenium", suite="Catalog", priority="Високий")

    assert page.has_case(NEW_CODE)
    page.wait_toast_contains("додано")
    assert page.counter()[1] == total_before + 1


def test_ui09_empty_form_shows_errors(cases_page):
    form = cases_page.open().open_add_form()
    form.submit()
    assert "Введіть код" in form.field_error("code")
    assert "Введіть назву" in form.field_error("title")
    assert "Оберіть набір" in form.field_error("suite")
    assert form.is_open()


@pytest.mark.parametrize(
    "code",
    ["tc-auth-9", "AUTH-01", "TC-A-01", "TC-AUTHENTICATION-01", "TC-AUTH-1"],
)
def test_ui10_invalid_code_is_rejected(cases_page, code):
    form = cases_page.open().open_add_form()
    form.fill(code=code, title="Коректна назва сценарію", suite="Cart").submit()
    assert "Код має вигляд" in form.field_error("code")


def test_ui11_duplicate_code_is_rejected(cases_page):
    form = cases_page.open().open_add_form()
    form.fill(code="TC-AUTH-01", title="Дублікат існуючого коду", suite="Authorization").submit()
    assert "уже існує" in form.field_error("code")


def test_ui12_cancel_closes_form_without_saving(cases_page):
    page = cases_page.open()
    _, total = page.counter()
    form = page.open_add_form().fill(code="TC-SEL-02", title="Не буде збережено", suite="Cart")
    form.cancel()
    assert page.counter()[1] == total
    assert not page.has_case("TC-SEL-02")


def test_ui13_edit_title(cases_page, cleanup_cases):
    cleanup_cases.append("TC-SEL-03")
    page = cases_page.open().create_case("TC-SEL-03", "Стара назва сценарію", suite="Cart")
    form = page.open_edit_form("TC-SEL-03")
    form.fill(title="Нова назва сценарію")
    form.submit()
    page.wait_toast_contains("оновлено")


def test_ui14_delete_case(cases_page, cleanup_cases):
    cleanup_cases.append("TC-SEL-04")
    page = cases_page.open().create_case("TC-SEL-04", "Тест-кейс для видалення", suite="Cart")
    page.delete("TC-SEL-04")
    assert not page.has_case("TC-SEL-04")
