import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';
import { CartPage } from '../../pages/CartPage';
import { CheckoutPage, CheckoutInfo } from '../../pages/CheckoutPage';
import testData from '../../fixtures/test-data.json';
import { fakerUtils } from '../../utils/fakerUtils';

test.describe('Checkout Flow - Complex User Journey', () => {
  let loginPage: LoginPage;
  let inventoryPage: InventoryPage;
  let cartPage: CartPage;
  let checkoutPage: CheckoutPage;

  // Hooks for setup and teardown
  test.beforeEach(async ({ page }) => {
    // Initialize page objects
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    cartPage = new CartPage(page);
    checkoutPage = new CheckoutPage(page);

    // Login before each test
    await loginPage.performLogin(
      testData.validUser.username,
      testData.validUser.password
    );
    await inventoryPage.waitForPageLoad();
  });

  test.afterEach(async ({ page }, testInfo) => {
    // Screenshot on failure
    if (testInfo.status === 'failed') {
      const screenshot = await page.screenshot();
      await testInfo.attach('failure-screenshot', {
        body: screenshot,
        contentType: 'image/png'
      });
    }
  });

  test('Complete checkout flow - Add to cart → Checkout', async ({ page }) => {
    // Step 1: Add product to cart
    const productName = await inventoryPage.addFirstProductToCart();
    expect(productName).toBeTruthy();

    // Verify cart badge
    const cartCount = await inventoryPage.getCartItemCount();
    expect(cartCount).toBe(1);

    // Step 2: Navigate to cart
    await inventoryPage.goToCart();
    await expect(page).toHaveURL(/cart\.html/);

    // Verify item in cart
    const cartItems = await cartPage.getCartItems();
    expect(cartItems).toContain(productName);

    // Step 3: Proceed to checkout
    await cartPage.proceedToCheckout();
    await checkoutPage.waitForStepOne();

    // Step 4: Fill checkout information
    const checkoutInfo: CheckoutInfo = {
      firstName: testData.checkoutInfo.firstName,
      lastName: testData.checkoutInfo.lastName,
      postalCode: testData.checkoutInfo.postalCode
    };

    await checkoutPage.fillCheckoutInfo(checkoutInfo);

    // Verify form values
    const formValues = await checkoutPage.getFormValues();
    expect(formValues.firstName).toBe(checkoutInfo.firstName);
    expect(formValues.lastName).toBe(checkoutInfo.lastName);
    expect(formValues.postalCode).toBe(checkoutInfo.postalCode);

    // Step 5: Continue to overview
    await checkoutPage.continueToStepTwo();
    await checkoutPage.waitForStepTwo();

    // Step 6: Verify order summary
    const orderSummary = await checkoutPage.getOrderSummary();
    expect(orderSummary.items).toContain(productName);
    expect(orderSummary.itemCount).toBe(1);
    expect(orderSummary.paymentInfo).toBeTruthy();
    expect(orderSummary.shippingInfo).toBeTruthy();
    expect(orderSummary.total).toMatch(/Total: \$\d+\.\d{2}/);

    // Step 7: Finish order
    await checkoutPage.finishOrder();
    await checkoutPage.waitForCompletion();

    // Step 8: Verify completion
    await checkoutPage.verifyOrderComplete();
    const completion = await checkoutPage.getCompletionMessage();
    expect(completion.header).toBe('Thank you for your order!');
    expect(completion.message).toContain('dispatched');
  });

  test('Complete checkout with dynamic faker data', async ({ page }) => {
    // Step 1: Add multiple products to cart
    const firstProduct = await inventoryPage.addFirstProductToCart();
    const products = await inventoryPage.getProductNames();
    const secondProduct = products[1];
    await inventoryPage.addProductToCartByName(secondProduct);

    // Verify cart badge
    const cartCount = await inventoryPage.getCartItemCount();
    expect(cartCount).toBe(2);

    // Step 2: Navigate to cart
    await inventoryPage.goToCart();
    await expect(page).toHaveURL(/cart\.html/);

    // Step 3: Proceed to checkout
    await cartPage.proceedToCheckout();
    await checkoutPage.waitForStepOne();

    // Step 4: Fill checkout with faker-generated data
    const dynamicInfo = await checkoutPage.fillWithRandomData();
    
    // Log the generated data for debugging
    console.log('Generated checkout data:', dynamicInfo);

    // Verify form values are filled
    const formValues = await checkoutPage.getFormValues();
    expect(formValues.firstName).toBe(dynamicInfo.firstName);
    expect(formValues.lastName).toBe(dynamicInfo.lastName);
    expect(formValues.postalCode).toBe(dynamicInfo.postalCode);

    // Step 5: Continue to overview
    await checkoutPage.continueToStepTwo();
    await checkoutPage.waitForStepTwo();

    // Step 6: Verify order summary
    const orderSummary = await checkoutPage.getOrderSummary();
    expect(orderSummary.itemCount).toBe(2);
    expect(orderSummary.items).toContain(firstProduct);
    expect(orderSummary.items).toContain(secondProduct);

    // Step 7: Finish order
    await checkoutPage.finishOrder();
    await checkoutPage.verifyOrderComplete();
  });

  test('Quick checkout using static method for data generation', async ({ page }) => {
    // Step 1: Add product to cart
    await inventoryPage.addFirstProductToCart();
    
    // Step 2: Navigate to cart and proceed to checkout
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();
    
    // Step 3: Generate checkout data using static method
    const checkoutInfo = CheckoutPage.generateCheckoutInfo();
    
    // Step 4: Complete checkout flow
    await checkoutPage.completeCheckoutFlow(checkoutInfo);
  });

});
