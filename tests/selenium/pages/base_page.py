"""Базовий клас усіх Page Object-ів: єдине місце для очікувань і низькорівневих дій Selenium."""
from selenium.common.exceptions import TimeoutException
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import Select, WebDriverWait


def tid(name: str):
    """Локатор за атрибутом data-testid — стабільний, бо не залежить від стилів і тексту."""
    return (By.CSS_SELECTOR, f'[data-testid="{name}"]')


class BasePage:
    path = "/"

    def __init__(self, driver, base_url: str, timeout: int = 10):
        self.driver = driver
        self.base_url = base_url
        self.timeout = timeout

    # --- навігація ---
    def open(self):
        self.driver.get(f"{self.base_url}{self.path}")
        return self

    # --- очікування ---
    def _wait(self, timeout=None):
        return WebDriverWait(self.driver, timeout or self.timeout)

    def find(self, locator, timeout=None):
        return self._wait(timeout).until(EC.visibility_of_element_located(locator))

    def find_all(self, locator):
        return self.driver.find_elements(*locator)

    def is_visible(self, locator, timeout=2) -> bool:
        try:
            self._wait(timeout).until(EC.visibility_of_element_located(locator))
            return True
        except TimeoutException:
            return False

    def wait_gone(self, locator, timeout=None):
        self._wait(timeout).until(EC.invisibility_of_element_located(locator))

    # --- дії ---
    def click(self, locator):
        self._wait().until(EC.element_to_be_clickable(locator)).click()

    def type(self, locator, text: str):
        """Очищення через Ctrl+A та Delete: для керованих полів React надійніше, ніж element.clear()."""
        el = self.find(locator)
        el.click()
        el.send_keys(Keys.CONTROL + "a")  # виділити все (модифікатор діє лише в межах одного виклику)
        el.send_keys(Keys.DELETE)
        if text:
            el.send_keys(text)

    def select_by_text(self, locator, text: str):
        Select(self.find(locator)).select_by_visible_text(text)

    def set_checkbox(self, locator, checked: bool):
        el = self.find(locator)
        if el.is_selected() != checked:
            el.click()

    def text(self, locator, timeout=None) -> str:
        return self.find(locator, timeout).text.strip()

    def wait_text(self, locator, predicate, message="очікуваний текст не з'явився"):
        self._wait().until(lambda d: predicate(d.find_element(*locator).text), message)
