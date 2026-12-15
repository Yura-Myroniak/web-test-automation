"""Компоненти, що повторюються на кількох сторінках."""
from selenium.webdriver.common.by import By

from .base_page import BasePage


class NavBar(BasePage):
    """Шапка з навігацією (на кожній сторінці однакова)."""

    _CASES = (By.CSS_SELECTOR, 'nav[data-testid="nav"] a[href="#/cases"]')
    _RUNS = (By.CSS_SELECTOR, 'nav[data-testid="nav"] a[href="#/runs"]')

    def go_to_runs(self):
        self.click(self._RUNS)

    def go_to_cases(self):
        self.click(self._CASES)

    def active_link_text(self) -> str:
        return self.text((By.CSS_SELECTOR, 'nav[data-testid="nav"] a.active'))
