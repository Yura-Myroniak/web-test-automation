"""Екран «Прогони» та навігація (TC-UI-15 … TC-UI-17)."""
import pytest

pytestmark = pytest.mark.ui


def test_ui15_runs_page_shows_statistics(runs_page):
    runs_page.open()
    stats = runs_page.stats()
    assert stats["runs"] == runs_page.runs_count() >= 3
    assert 0 <= stats["rate"] <= 100


def test_ui16_navigation_between_pages(cases_page):
    cases_page.open()
    cases_page.nav.go_to_runs()
    assert cases_page.nav.active_link_text() == "Прогони"
    cases_page.nav.go_to_cases()
    assert cases_page.nav.active_link_text() == "Тест-кейси"


def test_ui17_run_cards_are_numbered(runs_page):
    runs_page.open()
    assert all(title.startswith("Прогін #") for title in runs_page.card_titles())
