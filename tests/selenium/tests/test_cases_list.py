"""Перегляд списку тест-кейсів і фільтри (TC-UI-01 … TC-UI-07)."""
import pytest

pytestmark = pytest.mark.ui


@pytest.mark.smoke
def test_ui01_list_is_displayed(cases_page):
    cases_page.open()
    shown, total = cases_page.counter()
    assert total >= 6
    assert shown == total
    assert "TC-AUTH-01" in cases_page.codes()


def test_ui02_search_by_code(cases_page):
    cases_page.open().search("CART")
    cases_page.wait_shown(2)
    assert cases_page.codes() == ["TC-CART-01", "TC-CART-02"]


def test_ui03_search_by_title_is_case_insensitive(cases_page):
    cases_page.open().search("сортування")
    cases_page.wait_shown(1)
    assert cases_page.codes() == ["TC-CAT-01"]


def test_ui04_filter_by_suite(cases_page):
    cases_page.open().filter_suite("Authorization")
    cases_page.wait_shown(3)
    assert all(code.startswith("TC-AUTH") for code in cases_page.codes())


def test_ui05_filter_by_priority(cases_page):
    cases_page.open().filter_priority("Низький")
    cases_page.wait_shown(1)
    assert cases_page.codes() == ["TC-CAT-01"]


def test_ui06_only_active_hides_disabled(cases_page):
    cases_page.open()
    shown_before, _ = cases_page.counter()
    cases_page.only_active(True)
    cases_page.wait_shown(shown_before - 1)
    assert "TC-CAT-01" not in cases_page.codes()


def test_ui07_nothing_found_message(cases_page):
    cases_page.open().search("zzz-немає-такого")
    cases_page.wait_shown(0)
    assert "нічого не знайдено" in cases_page.empty_message()
