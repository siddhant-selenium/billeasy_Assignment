import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import testData from '../../fixtures/test-data.json';

test.describe('Login Functionality', () => {
  test('Valid login with standard user', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.performLogin(
      testData.validUser.username, 
      testData.validUser.password
    );
    
    // Verify successful login
    await loginPage.verifySuccessfulLogin();
  });

  test('Invalid login with wrong credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.navigateToLogin();
    await loginPage.login(
      testData.invalidUser.username,
      testData.invalidUser.password
    );
    
    // Verify login failed and error message is displayed
    await loginPage.verifyInvalidCredentialsError();
  });

  test('Login with "locked_out" user', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.navigateToLogin();
    await loginPage.login(
      testData.lockedUser.username,
      testData.lockedUser.password
    );
    
    // Verify locked user error
    await loginPage.verifyLockedOutError();
  });

  test('Login with empty credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.navigateToLogin();
    await loginPage.login('', '');
    
    // Verify validation error
    await loginPage.verifyEmptyCredentialsError();
  });

});