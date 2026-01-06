import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import testData from './test-data.json';

// Extend the base test to include page fixtures
type PageFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  authenticatedPage: InventoryPage; // Pre-authenticated page
};

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  inventoryPage: async ({ page }, use) => {
    const inventoryPage = new InventoryPage(page);
    await use(inventoryPage);
  },

  cartPage: async ({ page }, use) => {
    const cartPage = new CartPage(page);
    await use(cartPage);
  },

  checkoutPage: async ({ page }, use) => {
    const checkoutPage = new CheckoutPage(page);
    await use(checkoutPage);
  },

  // Fixture that provides an already authenticated page
  authenticatedPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    
    // Perform login
    await loginPage.performLogin(
      testData.validUser.username,
      testData.validUser.password
    );
    
    // Wait for inventory page to load
    await inventoryPage.waitForPageLoad();
    
    await use(inventoryPage);
  },
});

export { expect };

// Custom assertions
export const customExpect = {
  async toBeOnInventoryPage(page: any) {
    await expect(page).toHaveURL(/.*\/inventory.html/);
    await expect(page.locator('.title')).toHaveText('Products');
  },

  async toBeOnCartPage(page: any) {
    await expect(page).toHaveURL(/.*\/cart.html/);
    await expect(page.locator('.title')).toHaveText('Your Cart');
  },

  async toBeOnCheckoutStepOne(page: any) {
    await expect(page).toHaveURL(/.*\/checkout-step-one.html/);
    await expect(page.locator('.title')).toHaveText('Checkout: Your Information');
  },

  async toBeOnCheckoutStepTwo(page: any) {
    await expect(page).toHaveURL(/.*\/checkout-step-two.html/);
    await expect(page.locator('.title')).toHaveText('Checkout: Overview');
  },

  async toBeOnCheckoutComplete(page: any) {
    await expect(page).toHaveURL(/.*\/checkout-complete.html/);
    await expect(page.locator('.complete-header')).toBeVisible();
  }
};