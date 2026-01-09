import { Locator, Page, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class AdminPage extends BasePage {
  private readonly adminViewButton: Locator;
  private readonly publicViewButton: Locator;

  constructor(page: Page) {
    super(page);

    // From screenshot: top-right button labeled "Admin view"
    this.adminViewButton = page
      .getByRole("button", { name: /^admin view$/i })
      .or(page.getByRole("link", { name: /^admin view$/i }))
      .first();

    // In admin UI there is usually a "Public view" button.
    this.publicViewButton = page
      .getByRole("button", { name: /^public view$/i })
      .or(page.getByRole("link", { name: /^public view$/i }))
      .first();
  }

  async switchToAdminView(): Promise<void> {
    await this.adminViewButton.waitFor({ state: "visible", timeout: 30000 });
    await this.adminViewButton.click();

    // Wait until we see a signal we are in admin view.
    await expect(this.publicViewButton).toBeVisible({ timeout: 30000 });
    await this.page.waitForLoadState("domcontentloaded");
  }
}
