"""Фабрика WebDriver (патерн Factory Method).

Базовий клас DriverCreator визначає порядок створення драйвера (create),
а підкласи реалізують фабричні методи _options() та _build() для кожного браузера.
Тести не знають, який саме браузер запускається, — вони просять драйвер у фабрики за назвою.
"""
from abc import ABC, abstractmethod

from selenium import webdriver
from selenium.webdriver.remote.webdriver import WebDriver


class DriverCreator(ABC):
    def create(self, headless: bool) -> WebDriver:
        driver = self._build(self._options(headless))
        driver.set_window_size(1366, 900)
        return driver

    @abstractmethod
    def _options(self, headless: bool): ...

    @abstractmethod
    def _build(self, options) -> WebDriver: ...


class ChromeCreator(DriverCreator):
    def _options(self, headless):
        opts = webdriver.ChromeOptions()
        if headless:
            opts.add_argument("--headless=new")
        opts.add_argument("--window-size=1366,900")
        opts.add_argument("--lang=uk")
        return opts

    def _build(self, options):
        return webdriver.Chrome(options=options)


class FirefoxCreator(DriverCreator):
    def _options(self, headless):
        opts = webdriver.FirefoxOptions()
        if headless:
            opts.add_argument("-headless")
        return opts

    def _build(self, options):
        return webdriver.Firefox(options=options)


class EdgeCreator(DriverCreator):
    def _options(self, headless):
        opts = webdriver.EdgeOptions()
        if headless:
            opts.add_argument("--headless=new")
        return opts

    def _build(self, options):
        return webdriver.Edge(options=options)


_CREATORS: dict[str, DriverCreator] = {
    "chrome": ChromeCreator(),
    "firefox": FirefoxCreator(),
    "edge": EdgeCreator(),
}


def supported_browsers() -> list[str]:
    return sorted(_CREATORS)


def create_driver(browser: str, headless: bool = True) -> WebDriver:
    try:
        creator = _CREATORS[browser.lower()]
    except KeyError:
        raise ValueError(f"Браузер '{browser}' не підтримується. Доступні: {', '.join(supported_browsers())}") from None
    return creator.create(headless)
