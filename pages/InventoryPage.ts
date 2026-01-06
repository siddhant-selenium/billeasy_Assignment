import BasePage from './BasePage';
import { Locator, expect } from '@playwright/test';

export class InventoryPage extends BasePage {
  /* -------------------- SELECTORS -------------------- */
  private readonly menuButtonSelector = '#react-burger-menu-btn';
  private readonly logoutLinkSelector = '#logout_sidebar_link';
  private readonly cartIconSelector = '.shopping_cart_link';
  private readonly cartBadgeSelector = '.shopping_cart_badge';
  private readonly inventoryItemSelector = '.inventory_item';
  private readonly titleSelector = '.title';
  private readonly inventoryItemNameSelector = '.inventory_item_name';
  private readonly inventoryItemPriceSelector = '.inventory_item_price';

  /* -------------------- URL PATTERNS -------------------- */
  private readonly cartUrl = /cart\.html/;

  /* -------------------- TEXT -------------------- */
  private readonly pageTitleText = 'Products';
  private readonly removeButtonText = 'Remove';

  /* -------------------- LOCATORS -------------------- */
  private get menuButton(): Locator {
    return this.page.locator(this.menuButtonSelector);
  }

  private get logoutLink(): Locator {
    return this.page.locator(this.logoutLinkSelector);
  }

  private get cartIcon(): Locator {
    return this.page.locator(this.cartIconSelector);
  }

  private get cartBadge(): Locator {
    return this.page.locator(this.cartBadgeSelector);
  }

  private get inventoryItems(): Locator {
    return this.page.locator(this.inventoryItemSelector);
  }

  private get title(): Locator {
    return this.page.locator(this.titleSelector);
  }

  /* -------------------- PAGE LOAD -------------------- */

  async waitForPageLoad(): Promise<void> {
    await expect(this.title).toHaveText(this.pageTitleText);
    await expect(this.inventoryItems.first()).toBeVisible();
  }

  /* -------------------- ACTIONS -------------------- */

  async logout(): Promise<void> {
    await this.menuButton.click();
    await expect(this.logoutLink).toBeVisible();
    await this.logoutLink.click();
  }

  /**
   * Adds product to cart using visible product name
   * (Preferred over data-test based approach)
   */
  async addProductToCartByName(productName: string): Promise<void> {
    await this.waitForPageLoad();

    const productCard = this.inventoryItems.filter({
      hasText: productName
    });

    if (!(await productCard.isVisible())) {
      throw new Error(`Product not found on inventory page: ${productName}`);
    }

    const addButton = productCard.locator('button');

    await addButton.click();
    await expect(addButton).toHaveText(this.removeButtonText);
  }

  /**
   * Adds first product in the list to cart
   * Returns product name for later assertions
   */
  async addFirstProductToCart(): Promise<string> {
    await this.waitForPageLoad();

    const firstItem = this.inventoryItems.first();
    const productName = await firstItem
      .locator(this.inventoryItemNameSelector)
      .textContent();

    if (!productName) {
      throw new Error('Failed to read product name from inventory.');
    }

    const addButton = firstItem.locator('button');
    await addButton.click();
    await expect(addButton).toHaveText(this.removeButtonText);

    return productName;
  }

  async goToCart(): Promise<void> {
    await this.cartIcon.click();
    await this.page.waitForURL(this.cartUrl);
  }

  /* -------------------- DATA FETCH -------------------- */

  async getCartItemCount(): Promise<number> {
    if (await this.cartBadge.isVisible()) {
      const count = await this.cartBadge.textContent();
      return Number(count);
    }
    return 0;
  }

  async getProductNames(): Promise<string[]> {
    await this.waitForPageLoad();
    return await this.page
      .locator(this.inventoryItemNameSelector)
      .allTextContents();
  }

  async getProductPriceByName(productName: string): Promise<string> {
    await this.waitForPageLoad();

    const productCard = this.inventoryItems.filter({
      hasText: productName
    });

    if (!(await productCard.isVisible())) {
      throw new Error(`Product not found for price lookup: ${productName}`);
    }

    const price = await productCard
      .locator(this.inventoryItemPriceSelector)
      .textContent();

    if (!price) {
      throw new Error(`Price not found for product: ${productName}`);
    }

    return price;
  }
}
