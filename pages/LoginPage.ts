import BasePage from './BasePage';
import { Locator, expect } from '@playwright/test';

export class LoginPage extends BasePage {
  /* -------------------- SELECTORS -------------------- */
  private readonly usernameInputSelector = '#user-name';
  private readonly passwordInputSelector = '#password';
  private readonly loginButtonSelector = '#login-button';
  private readonly errorMessageSelector = '[data-test="error"]';

  /* -------------------- URL PATTERNS -------------------- */
  private readonly inventoryUrl = /inventory/;
  private readonly loginUrl = /\/$|\/index\.html$/;

  /* -------------------- ERROR TEXT -------------------- */
  private readonly errorMessages = {
    invalidCredentials: 'Username and password do not match',
    lockedOut: 'locked out',
    usernameRequired: 'Username is required'
  };

  /* -------------------- LOCATORS -------------------- */
  private get usernameInput(): Locator {
    return this.page.locator(this.usernameInputSelector);
  }

  private get passwordInput(): Locator {
    return this.page.locator(this.passwordInputSelector);
  }

  private get loginButton(): Locator {
    return this.page.locator(this.loginButtonSelector);
  }

  private get errorMessage(): Locator {
    return this.page.locator(this.errorMessageSelector);
  }

  /* -------------------- ACTIONS -------------------- */

  async navigateToLogin(): Promise<void> {
    await this.navigate('/');
  }

  async login(username: string, password: string): Promise<void> {
    await this.fill(this.usernameInput, username);
    await this.fill(this.passwordInput, password);
    await this.click(this.loginButton);
  }

  async performLogin(username: string, password: string): Promise<void> {
    await this.navigateToLogin();
    await this.login(username, password);
  }

  /* -------------------- ASSERTIONS -------------------- */

  async verifySuccessfulLogin(): Promise<void> {
    await this.waitForURL(this.inventoryUrl);
  }

  async verifyStillOnLoginPage(): Promise<void> {
    await this.waitForURL(this.loginUrl);
  }

  async verifyErrorMessage(expectedText: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(expectedText);
  }

  async verifyInvalidCredentialsError(): Promise<void> {
    await this.verifyErrorMessage(this.errorMessages.invalidCredentials);
    await this.verifyStillOnLoginPage();
  }

  async verifyLockedOutError(): Promise<void> {
    await this.verifyErrorMessage(this.errorMessages.lockedOut);
  }

  async verifyEmptyCredentialsError(): Promise<void> {
    await this.verifyErrorMessage(this.errorMessages.usernameRequired);
  }

  async isErrorVisible(): Promise<boolean> {
    return this.isVisible(this.errorMessage);
  }
}
