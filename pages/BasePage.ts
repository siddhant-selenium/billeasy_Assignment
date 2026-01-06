
import { Page, Locator, expect } from '@playwright/test';

export default class BasePage {
  constructor(protected page: Page) {}

  /* -------------------- NAVIGATION -------------------- */

  async navigate(url: string): Promise<void> {
    await this.page.goto(url);
  }

  async waitForURL(pattern: RegExp): Promise<void> {
    await this.page.waitForURL(pattern);
  }

  /* -------------------- COMMON WAITS -------------------- */

  async waitForDomLoaded(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  /* -------------------- COMMON ACTIONS -------------------- */

  async click(locator: Locator): Promise<void> {
    await expect(locator).toBeVisible();
    await locator.click();
  }

  async fill(locator: Locator, value: string): Promise<void> {
    await expect(locator).toBeVisible();
    await locator.fill(value);
  }

  /* -------------------- UTILITIES -------------------- */

  async getText(locator: Locator): Promise<string> {
    await expect(locator).toBeVisible();
    return (await locator.textContent())?.trim() ?? '';
  }

  async isVisible(locator: Locator): Promise<boolean> {
    return locator.isVisible();
  }

  getCurrentUrl(): string {
    return this.page.url();
  }
}
