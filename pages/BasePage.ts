import { Page, Locator } from "@playwright/test";

export abstract class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(path: string): Promise<void> {
    await this.page.goto(path);
  }

  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState("networkidle");
  }

  getUrl(): string {
    return this.page.url();
  }

  protected async waitForElement(
    locator: Locator,
    timeout: number = 10000
  ): Promise<void> {
    await locator.waitFor({ state: "visible", timeout });
  }

  protected async fill(locator: Locator, text: string): Promise<void> {
    await locator.fill(text);
  }

  protected async click(locator: Locator): Promise<void> {
    await locator.click();
  }

  protected async getText(locator: Locator): Promise<string> {
    return (await locator.textContent()) || "";
  }

  protected async isVisible(locator: Locator): Promise<boolean> {
    return await locator.isVisible();
  }
}
