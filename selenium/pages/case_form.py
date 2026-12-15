"""Page Object модального вікна «Новий тест-кейс / Редагування»."""
from .base_page import BasePage, tid


class CaseForm(BasePage):
    _FORM = tid("case-form")
    _CODE = tid("field-code")
    _TITLE = tid("field-title")
    _SUITE = tid("field-suite")
    _PRIORITY = tid("field-priority")
    _ACTIVE = tid("field-active")
    _SUBMIT = tid("form-submit")
    _CANCEL = tid("form-cancel")
    _SERVER_ERROR = tid("server-error")

    def wait_opened(self):
        self.find(self._FORM)
        return self

    def is_open(self) -> bool:
        return self.is_visible(self._FORM, timeout=1)

    def fill(self, code=None, title=None, suite=None, priority=None, active=None):
        """Заповнює лише передані поля. suite/priority — видимий текст опції."""
        if code is not None:
            self.type(self._CODE, code)
        if title is not None:
            self.type(self._TITLE, title)
        if suite is not None:
            self.select_by_text(self._SUITE, suite)
        if priority is not None:
            self.select_by_text(self._PRIORITY, priority)
        if active is not None:
            self.set_checkbox(self._ACTIVE, active)
        return self

    def submit(self):
        self.click(self._SUBMIT)
        return self

    def cancel(self):
        self.click(self._CANCEL)
        self.wait_gone(self._FORM)

    def field_error(self, field: str) -> str:
        """field: code | title | suite. Повертає текст помилки або порожній рядок."""
        locator = tid(f"error-{field}")
        return self.text(locator) if self.is_visible(locator, timeout=1) else ""

    def server_error(self) -> str:
        return self.text(self._SERVER_ERROR) if self.is_visible(self._SERVER_ERROR, timeout=3) else ""

    def code_value(self) -> str:
        return self.find(self._CODE).get_attribute("value")
