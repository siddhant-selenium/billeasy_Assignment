import BasePage from './BasePage';
import { Locator, expect } from '@playwright/test';

export class CartPage extends BasePage {
  /* -------------------- SELECTORS -------------------- */
  private readonly cartItemsSelector = '.cart_item';
  private readonly checkoutButtonSelector = '#checkout';
  private readonly continueShoppingButtonSelector = '#continue-shopping';
  private readonly cartItemNamesSelector = '.inventory_item_name';
  private readonly titleSelector = '.title';
  private readonly inventoryItemPriceSelector = '.inventory_item_price';

  /* -------------------- URLS -------------------- */
  private readonly cartUrl = /cart\.html/;
  private readonly checkoutStepOneUrl = /checkout-step-one/;
  private readonly inventoryUrl = /inventory/;

  /* -------------------- TEXT -------------------- */
  private readonly pageTitleText = 'Your Cart';

  /* -------------------- LOCATORS -------------------- */
  private get cartItems(): Locator {
    return this.page.locator(this.cartItemsSelector);
  }

  private get checkoutButton(): Locator {
    return this.page.locator(this.checkoutButtonSelector);
  }

  private get continueShoppingButton(): Locator {
    return this.page.locator(this.continueShoppingButtonSelector);
  }

  private get cartItemNames(): Locator {
    return this.page.locator(this.cartItemNamesSelector);
  }

  private get title(): Locator {
    return this.page.locator(this.titleSelector);
  }

  /* -------------------- PAGE LOAD -------------------- */

  async waitForPageLoad(): Promise<void> {
    await this.waitForURL(this.cartUrl);
    await expect(this.title).toHaveText(this.pageTitleText);
  }

  /* -------------------- VALIDATIONS -------------------- */

  private async ensureCartIsNotEmpty(): Promise<void> {
    const count = await this.cartItems.count();
    if (count === 0) {
      throw new Error('Cart is empty. Please add items before continuing.');
    }
  }

  /* -------------------- QUERIES -------------------- */

  async getCartItems(): Promise<string[]> {
    await this.waitForPageLoad();
    await this.ensureCartIsNotEmpty();
    return await this.cartItemNames.allTextContents();
  }

  async getCartItemCount(): Promise<number> {
    await this.waitForPageLoad();
    return await this.cartItems.count();
  }

  async isCartEmpty(): Promise<boolean> {
    await this.waitForPageLoad();
    return (await this.cartItems.count()) === 0;
  }

  /* -------------------- ACTIONS -------------------- */

  async removeProductByName(productName: string): Promise<void> {
    await this.waitForPageLoad();

    const productCard = this.cartItems.filter({ hasText: productName });

    if (!(await productCard.isVisible())) {
      throw new Error(`Product not found in cart: ${productName}`);
    }

    const removeButton = productCard.locator('button');
    await this.click(removeButton);
    await expect(productCard).toHaveCount(0);
  }

  async proceedToCheckout(): Promise<void> {
    await this.waitForPageLoad();
    await this.ensureCartIsNotEmpty();

    await this.click(this.checkoutButton);
    await this.waitForURL(this.checkoutStepOneUrl);
  }

  async continueShopping(): Promise<void> {
    await this.click(this.continueShoppingButton);
    await this.waitForURL(this.inventoryUrl);
  }

  /* -------------------- PRICE -------------------- */

  async getTotalPrice(): Promise<number> {
    await this.waitForPageLoad();
    await this.ensureCartIsNotEmpty();

    const prices = await this.page
      .locator(this.inventoryItemPriceSelector)
      .allTextContents();

    return prices.reduce((total, price) => {
      return total + Number(price.replace('$', ''));
    }, 0);
  }
}
