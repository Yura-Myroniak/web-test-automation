"""Налаштування запуску. Значення беруться зі змінних середовища або з опцій pytest."""
import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    base_url: str = "http://localhost:5173"
    browser: str = "chrome"
    headless: bool = True
    timeout: int = 10


def load_settings(base_url=None, browser=None, headless=None, timeout=None) -> Settings:
    """Опція командного рядка має пріоритет над змінною середовища, а вона — над значенням за замовчуванням."""
    env_headless = os.getenv("HEADLESS")
    return Settings(
        base_url=(base_url or os.getenv("BASE_URL") or Settings.base_url).rstrip("/"),
        browser=(browser or os.getenv("BROWSER") or Settings.browser).lower(),
        headless=headless if headless is not None else (env_headless != "0" if env_headless else Settings.headless),
        timeout=int(timeout or os.getenv("TIMEOUT") or Settings.timeout),
    )
