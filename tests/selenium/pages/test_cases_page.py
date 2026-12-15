"""Page Object екрана «Тест-кейси»."""
import re

from selenium.webdriver.common.by import By

from .base_page import BasePage, tid
from .case_form import CaseForm
from .components import NavBar


class TestCasesPage(BasePage):
    __test__ = False  # щоб pytest не вважав клас тестовим через префікс Test
    path = "/#/cases"

    _ADD = tid("add-btn")
    _COUNTER = tid("counter")
    _SEARCH = tid("search")
    _FILTER_SUITE = tid("filter-suite")
    _FILTER_PRIORITY = tid("filter-priority")
    _ONLY_ACTIVE = tid("filter-active")
    _CARD = tid("case-card")
    _CODE = tid("case-code")
    _EMPTY = tid("empty")
    _TOAST = tid("toast")
    _CONFIRM_DELETE = tid("confirm-delete")
    _CONFIRM_CANCEL = tid("confirm-cancel")

    @property
    def nav(self) -> NavBar:
        return NavBar(self.driver, self.base_url, self.timeout)

    # --- стан сторінки ---
    def wait_loaded(self):
        """Чекає, поки зникне індикатор завантаження і з'явиться лічильник із даними."""
        self.wait_gone(tid("loading"))
        self._wait().until(lambda d: "Показано" in d.find_element(*self._COUNTER).text)
        return self

    def open(self):
        super().open()
        return self.wait_loaded()

    def counter(self) -> tuple[int, int]:
        """Повертає (показано, усього) з рядка «Показано X з Y»."""
        m = re.search(r"Показано\s+(\d+)\s+з\s+(\d+)", self.text(self._COUNTER))
        return int(m.group(1)), int(m.group(2))

    def codes(self) -> list[str]:
        return [el.text.strip() for el in self.find_all(self._CODE)]

    def has_case(self, code: str) -> bool:
        return code in self.codes()

    def empty_message(self) -> str:
        return self.text(self._EMPTY) if self.is_visible(self._EMPTY, timeout=2) else ""

    def toast(self) -> str:
        return self.text(self._TOAST)

    def wait_toast_contains(self, fragment: str):
        """Сповіщення живе 3 с і може ще містити попередній текст, тому чекаємо потрібний фрагмент."""
        self._wait().until(lambda d: fragment in d.find_element(*self._TOAST).text, f"сповіщення без «{fragment}»")
        return self

    # --- фільтри ---
    def search(self, query: str):
        self.type(self._SEARCH, query)
        return self

    def filter_suite(self, name: str):
        self.select_by_text(self._FILTER_SUITE, name)
        return self

    def filter_priority(self, label: str):
        self.select_by_text(self._FILTER_PRIORITY, label)
        return self

    def only_active(self, checked=True):
        self.set_checkbox(self._ONLY_ACTIVE, checked)
        return self

    def wait_shown(self, expected: int):
        self._wait().until(lambda d: self.counter()[0] == expected, f"лічильник не став рівним {expected}")
        return self

    # --- дії над картками ---
    def _card_button(self, code: str, testid: str):
        return (By.CSS_SELECTOR, f'[data-testid="case-card"][data-code="{code}"] [data-testid="{testid}"]')

    def open_add_form(self) -> CaseForm:
        self.click(self._ADD)
        return CaseForm(self.driver, self.base_url, self.timeout).wait_opened()

    def open_edit_form(self, code: str) -> CaseForm:
        self.click(self._card_button(code, "edit-btn"))
        return CaseForm(self.driver, self.base_url, self.timeout).wait_opened()

    def delete(self, code: str):
        self.click(self._card_button(code, "delete-btn"))
        self.click(self._CONFIRM_DELETE)
        self._wait().until(lambda d: not self.has_case(code), f"{code} не зник зі списку")

    def cancel_delete(self, code: str):
        self.click(self._card_button(code, "delete-btn"))
        self.click(self._CONFIRM_CANCEL)

    # --- складені сценарії ---
    def create_case(self, code, title, suite, priority="Середній", active=True):
        form = self.open_add_form().fill(code=code, title=title, suite=suite, priority=priority, active=active)
        form.submit()
        self._wait().until(lambda d: self.has_case(code), f"{code} не з'явився у списку")
        self.wait_gone(tid("case-form"))  # модальне вікно закрите, інакше воно перекриє кнопки карток
        return self
