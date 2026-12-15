"""Page Object екрана «Прогони»."""
import re

from selenium.webdriver.common.by import By

from .base_page import BasePage, tid
from .components import NavBar


class RunsPage(BasePage):
    path = "/#/runs"
    _STATS = tid("stats")
    _CARD = tid("run-card")

    @property
    def nav(self) -> NavBar:
        return NavBar(self.driver, self.base_url, self.timeout)

    def wait_loaded(self):
        self.find(self._STATS)
        return self

    def open(self):
        super().open()
        return self.wait_loaded()

    def runs_count(self) -> int:
        return len(self.find_all(self._CARD))

    def stats(self) -> dict:
        """Повертає {'runs': n, 'rate': %, 'failed': n} з трьох плиток статистики."""
        values = [el.text.strip() for el in self.find(self._STATS).find_elements(By.CSS_SELECTOR, ".stat b")]
        return {"runs": int(values[0]), "rate": int(re.sub(r"\D", "", values[1])), "failed": int(values[2])}

    def card_titles(self) -> list[str]:
        return [el.text.strip() for el in self.driver.find_elements(By.CSS_SELECTOR, '[data-testid="run-card"] .card__code')]
