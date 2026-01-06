import BasePage from './BasePage';
import { Locator, expect } from '@playwright/test';
import { fakerUtils } from '../utils/fakerUtils';

export interface CheckoutInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export class CheckoutPage extends BasePage {
  /* -------------------- SELECTORS -------------------- */
  private readonly firstNameInputSelector = '#first-name';
  private readonly lastNameInputSelector = '#last-name';
  private readonly postalCodeInputSelector = '#postal-code';
  private readonly continueButtonSelector = '#continue';
  private readonly finishButtonSelector = '#finish';
  private readonly backButtonSelector = '#back';
  private readonly paymentInfoSelector = '.summary_value_label';
  private readonly itemTotalSelector = '.summary_subtotal_label';
  private readonly taxSelector = '.summary_tax_label';
  private readonly totalPriceSelector = '.summary_total_label';
  private readonly cartItemsSelector = '.cart_item';
  private readonly completionHeaderSelector = '.complete-header';
  private readonly completionMessageSelector = '.complete-text';
  private readonly backHomeButtonSelector = '#back-to-products';
  private readonly errorMessageSelector = '[data-test="error"]';
  private readonly titleSelector = '.title';
  private readonly inventoryItemNameSelector = '.inventory_item_name';

  /* -------------------- URLS -------------------- */
  private readonly stepOneUrl = /checkout-step-one/;
  private readonly stepTwoUrl = /checkout-step-two/;
  private readonly completeUrl = /checkout-complete/;
  private readonly inventoryUrl = /inventory/;

  /* -------------------- TEXT -------------------- */
  private readonly stepOneTitle = 'Checkout: Your Information';
  private readonly stepTwoTitle = 'Checkout: Overview';
  private readonly completeHeader = 'Thank you for your order!';
  private readonly completeText = 'dispatched';

  /* -------------------- LOCATORS -------------------- */
  private get firstNameInput(): Locator {
    return this.page.locator(this.firstNameInputSelector);
  }

  private get lastNameInput(): Locator {
    return this.page.locator(this.lastNameInputSelector);
  }

  private get postalCodeInput(): Locator {
    return this.page.locator(this.postalCodeInputSelector);
  }

  private get continueButton(): Locator {
    return this.page.locator(this.continueButtonSelector);
  }

  private get finishButton(): Locator {
    return this.page.locator(this.finishButtonSelector);
  }

  private get backButton(): Locator {
    return this.page.locator(this.backButtonSelector);
  }

  private get title(): Locator {
    return this.page.locator(this.titleSelector);
  }

  private get completionHeaderEl(): Locator {
    return this.page.locator(this.completionHeaderSelector);
  }

  private get completionMessageEl(): Locator {
    return this.page.locator(this.completionMessageSelector);
  }

  private get backHomeButton(): Locator {
    return this.page.locator(this.backHomeButtonSelector);
  }

  private get errorMessage(): Locator {
    return this.page.locator(this.errorMessageSelector);
  }

  /* -------------------- WAITS -------------------- */

  async waitForStepOne(): Promise<void> {
    await this.waitForURL(this.stepOneUrl);
    await expect(this.title).toHaveText(this.stepOneTitle);
  }

  async waitForStepTwo(): Promise<void> {
    await this.waitForURL(this.stepTwoUrl);
    await expect(this.title).toHaveText(this.stepTwoTitle);
  }

  async waitForCompletion(): Promise<void> {
    await this.waitForURL(this.completeUrl);
    await expect(this.completionHeaderEl).toBeVisible();
  }

  /* -------------------- FORM -------------------- */

  async fillCheckoutInfo(info: CheckoutInfo): Promise<void> {
    await this.waitForStepOne();
    await this.fill(this.firstNameInput, info.firstName);
    await this.fill(this.lastNameInput, info.lastName);
    await this.fill(this.postalCodeInput, info.postalCode);
  }

  async getFormValues(): Promise<CheckoutInfo> {
    return {
      firstName: await this.firstNameInput.inputValue(),
      lastName: await this.lastNameInput.inputValue(),
      postalCode: await this.postalCodeInput.inputValue()
    };
  }

  async continueToStepTwo(): Promise<void> {
    await this.click(this.continueButton);
    await this.waitForStepTwo();
  }

  /* -------------------- OVERVIEW -------------------- */

  async getOrderSummary() {
    await this.waitForStepTwo();

    const items = await this.page
      .locator(this.inventoryItemNameSelector)
      .allTextContents();

    const itemCount = await this.page.locator(this.cartItemsSelector).count();

    return {
      items,
      itemCount,
      paymentInfo: await this.getText(this.page.locator(this.paymentInfoSelector).first()),
      shippingInfo: await this.getText(this.page.locator(this.paymentInfoSelector).nth(1)),
      subtotal: await this.getText(this.page.locator(this.itemTotalSelector)),
      tax: await this.getText(this.page.locator(this.taxSelector)),
      total: await this.getText(this.page.locator(this.totalPriceSelector))
    };
  }

  async getCompletionMessage() {
    await this.waitForCompletion();
    
    const header = await this.getText(this.page.locator(this.completionHeaderSelector));
    const message = await this.getText(this.page.locator(this.completionMessageSelector));
    
    return { header, message };
  }

  async finishOrder(): Promise<void> {
    await this.click(this.finishButton);
    await this.waitForCompletion();
  }

  /* -------------------- COMPLETION -------------------- */

  async verifyOrderComplete(): Promise<void> {
    await expect(this.completionHeaderEl).toHaveText(this.completeHeader);
    await expect(this.completionMessageEl).toContainText(this.completeText);
    await expect(this.backHomeButton).toBeVisible();
  }

  async returnToProducts(): Promise<void> {
    await this.click(this.backHomeButton);
    await this.waitForURL(this.inventoryUrl);
  }

  /* -------------------- ERRORS -------------------- */

  async hasError(): Promise<boolean> {
    return this.isVisible(this.errorMessage);
  }

  async verifyValidationError(expected: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(expected);
  }

  /* -------------------- HELPERS -------------------- */

  async completeCheckoutFlow(info: CheckoutInfo): Promise<void> {
    await this.fillCheckoutInfo(info);
    await this.continueToStepTwo();
    await this.finishOrder();
    await this.verifyOrderComplete();
  }

  async fillWithRandomData(): Promise<CheckoutInfo> {
    const info = CheckoutPage.generateCheckoutInfo();
    await this.fillCheckoutInfo(info);
    return info;
  }

  static generateCheckoutInfo(): CheckoutInfo {
    return {
      firstName: fakerUtils.firstName(),
      lastName: fakerUtils.lastName(),
      postalCode: fakerUtils.postalCode()
    };
  }
}
