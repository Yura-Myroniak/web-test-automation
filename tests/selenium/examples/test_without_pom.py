"""ДЕМОНСТРАЦІЯ ДЛЯ КУРСОВОЇ: той самий сценарій (TC-UI-08) БЕЗ Page Object.
Локатори, очікування й кроки змішані з перевірками. Якщо зміниться data-testid поля коду,
правити доведеться кожен тест, який працює з формою. Запуск: pytest examples
"""
import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import Select, WebDriverWait


def test_create_case_without_pom(driver, settings, cleanup_cases):
    cleanup_cases.append("TC-SEL-90")
    driver.get(f"{settings.base_url}/#/cases")
    wait = WebDriverWait(driver, settings.timeout)
    wait.until(EC.visibility_of_element_located((By.CSS_SELECTOR, '[data-testid="counter"]')))
    wait.until(EC.element_to_be_clickable((By.CSS_SELECTOR, '[data-testid="add-btn"]'))).click()
    code = wait.until(EC.visibility_of_element_located((By.CSS_SELECTOR, '[data-testid="field-code"]')))
    code.send_keys(Keys.CONTROL + "a")
    code.send_keys(Keys.DELETE)
    code.send_keys("TC-SEL-90")
    title = driver.find_element(By.CSS_SELECTOR, '[data-testid="field-title"]')
    title.send_keys("Сценарій без Page Object")
    Select(driver.find_element(By.CSS_SELECTOR, '[data-testid="field-suite"]')).select_by_visible_text("Catalog")
    driver.find_element(By.CSS_SELECTOR, '[data-testid="form-submit"]').click()
    wait.until(EC.visibility_of_element_located((By.CSS_SELECTOR, '[data-testid="case-card"][data-code="TC-SEL-90"]')))
