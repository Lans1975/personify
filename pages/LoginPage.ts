import { Page, Locator } from "@playwright/test";
import { BasePage } from "./BasePage";

export class LoginPage extends BasePage {
  private readonly emailInput: Locator;
  private readonly emailInputVisible: Locator;
  private readonly passwordInputVisible: Locator;
  private readonly loginButton: Locator;
  private readonly errorMessage: Locator;
  private readonly loginHeaderLink: Locator;

  constructor(page: Page) {
    super(page);

    this.emailInput = page
      .locator(
        '#ctl00_ContentArea_loginViewControl_loginControl_userName, input[placeholder="Email"], input.emailTextBoxControl, input[name="email"], input[type="email"]'
      )
      .first();
    this.emailInputVisible = page
      .locator(
        '#ctl00_ContentArea_loginViewControl_loginControl_userName:visible, input[placeholder="Email"]:visible, input.emailTextBoxControl:visible, input[name="email"]:visible, input[type="email"]:visible'
      )
      .first();

    this.passwordInputVisible = page
      .locator(
        '#ctl00_ContentArea_loginViewControl_loginControl_Password:visible, input[placeholder="Password"]:visible, input[type="password"]:visible, input[name="password"]:visible'
      )
      .first();

    this.loginButton = page
      .locator("input.loginButton:visible")
      .or(page.getByRole("button", { name: /^log\s*in$/i }))
      .or(page.getByRole("button", { name: /^sign\s*in$/i }))
      .or(page.locator('input[type="submit"]:visible'))
      .first();
    this.errorMessage = page.locator(
      '.error, .alert-danger, [role="alert"], .alert, .message-error'
    );

    // Often there is also a top navigation "Log in" link; clicking it can reveal the form.
    this.loginHeaderLink = page.locator('a:has-text("Log in")').first();
  }

  async navigate(): Promise<void> {
    await this.goto("/Sys/Login");
    await this.waitForPageLoad();

    // Wait for input to exist in DOM.
    await this.emailInput.waitFor({ state: "attached", timeout: 15000 });

    // If it's present but not visible, something is likely covering/collapsing it.
    // Try a couple of safe, generic unblocking actions.
    if (!(await this.emailInputVisible.isVisible().catch(() => false))) {
      // Click the header "Log in" link if there is one.
      if (await this.loginHeaderLink.isVisible().catch(() => false)) {
        await this.loginHeaderLink.click().catch(() => undefined);
      }

      // Try clicking the visible "Log in" button near the form.
      if (await this.loginButton.isVisible().catch(() => false)) {
        await this.loginButton.click({ trial: true }).catch(() => undefined);
      }
    }

    // Now require the email input to be visible.
    await this.emailInputVisible.waitFor({ state: "visible", timeout: 30000 });
  }

  async login(email: string, password: string): Promise<void> {
    // Ensure we're on the login page and the form is interactable
    await this.navigate();

    await this.emailInputVisible.scrollIntoViewIfNeeded();
    await this.emailInputVisible.click();
    await this.emailInputVisible.fill(email);

    await this.passwordInputVisible.scrollIntoViewIfNeeded();
    await this.passwordInputVisible.click();
    await this.passwordInputVisible.fill(password);

    await this.loginButton.scrollIntoViewIfNeeded();
    await this.loginButton.click();

    // Wait for either:
    // 1) Successful login (we leave /Sys/Login), OR
    // 2) Failed login (error message visible), OR
    // 3) We're still on /Sys/Login but the form has refreshed.
    //
    // Important: negative-login tests expect outcome (2) and should not time out.
    await Promise.race([
      this.page.waitForURL(
        (url) => !url.pathname.toLowerCase().includes("/sys/login"),
        { timeout: 30000 }
      ),
      this.errorMessage
        .first()
        .waitFor({ state: "visible", timeout: 30000 })
        .catch(() => undefined),
      this.page
        .waitForLoadState("networkidle", { timeout: 30000 })
        .catch(() => undefined),
    ]);
  }
}
