import { Locator, Page, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export type JoinUsRegistrationData = {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
};

export class MembershipJoinUsPage extends BasePage {
  private readonly basicMembershipOption: Locator;
  private readonly nextButton: Locator;

  // Registration fields (Wild Apricot membership forms can vary by tenant)
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly emailInput: Locator;

  private readonly continueButton: Locator;
  private readonly validationError: Locator;

  constructor(page: Page) {
    super(page);

    // Membership plan selection
    this.basicMembershipOption = page
      .getByRole("radio", { name: /Basic Membership/i })
      .or(
        page.locator(
          "xpath=//body/div[@id='mLayout']/div[@class='zonePlace zoneContent']/div[@id='id_Content']/div/div[@id='id_TubVCEn']/div[@class='gadgetStyleBody ']/form[@id='form']/div[@id='idGeneralFormContainer']/div[@class='generalFormContainer']/div[@class='d1']/div[@class='d2']/div[@class='d3']/div[@class='d4']/div[@class='d5']/div[@class='d6']/div[@class='d7']/div[@class='d8']/div[@class='d9']/div[@class='inner']/div[@class='formOuterContainer']/div[@class='formContainer']/div[@class='d1']/div[@class='d2']/div[@class='d3']/div[@class='d4']/div[@class='d5']/div[@class='d6']/div[@class='d7']/div[@class='d8']/div[@class='d9']/div[@class='inner']/div[@class='generalFieldsOuterContainer']/div[@class='generalFieldsContainer']/div[@class='d1']/div[@class='d2']/div[@class='d3']/div[@class='d4']/div[@class='d5']/div[@class='d6']/div[@class='d7']/div[@class='d8']/div[@class='d9']/div[@class='inner']/div[@id='idSectionMembershipLevelContainer']/div[@class='sectionContainer']/div[@class='d1']/div[@class='d2']/div[@class='d3']/div[@class='d4']/div[@class='d5']/div[@class='d6']/div[@class='d7']/div[@class='d8']/div[@class='d9']/div[@class='inner']/div[@id='idMembershipLevelRadioGroupContainer']/div[@class='fieldSubContainer radioGroupContainer']/div[@class='fieldBody']/div[@class='groupBodyVertical']/div[1]//*[@role='radio' or self::input[@type='radio'] or self::span][1]"
        )
      )
      .or(page.locator("div.fieldItem span").nth(0))
      .first();

    this.nextButton = page
      .getByRole("button", { name: /^next$/i })
      .or(page.locator('button:has-text("Next"):visible'))
      .or(page.locator('input[type="submit"][value="Next"]:visible'))
      .first();

    this.firstNameInput = page
      .getByRole("textbox", { name: /^first name$/i })
      .or(page.locator('tr:has-text("First name") input:visible'))
      .first();

    this.lastNameInput = page
      .getByRole("textbox", { name: /^last name$/i })
      .or(page.locator('tr:has-text("Last name") input:visible'))
      .first();

    this.emailInput = page
      .getByRole("textbox", { name: /^email$/i })
      .or(page.locator('tr:has-text("Email") input'))
      .first();

    this.continueButton = page
      .getByRole("button", { name: /continue|submit|next/i })
      .or(page.locator('input[type="submit"]:visible'))
      .first();

    this.validationError = page.locator(
      '[role="alert"], .validation, .error, .alert, .message-error'
    );
  }

  async openJoinUs(): Promise<void> {
    // Use the real Join Us target by URL as a fallback if nav changes.
    await this.goto("/page-1075173");
    await this.waitForPageLoad();
  }

  async selectBasicMembershipAndNext(): Promise<void> {
    // Some tenants require login before showing selection; we just wait for either.
    await this.page.waitForLoadState("domcontentloaded");

    // If option isn't present yet, tests may be stuck on login; calling code should login first.
    await this.basicMembershipOption.waitFor({
      state: "visible",
      timeout: 30000,
    });
    await this.basicMembershipOption.check().catch(async () => {
      await this.basicMembershipOption.click();
    });

    await this.nextButton.waitFor({ state: "visible", timeout: 15000 });
    await this.nextButton.click();
    await this.waitForPageLoad();
  }

  async fillRegistrationForm(data: JoinUsRegistrationData): Promise<void> {
    await this.firstNameInput.waitFor({ state: "visible", timeout: 30000 });

    await this.firstNameInput.fill(data.firstName);
    await this.lastNameInput.fill(data.lastName);

    // Only fill when editable and currently empty.
    const emailVisible = await this.emailInput.isVisible().catch(() => false);
    if (emailVisible) {
      const emailEnabled = await this.emailInput.isEnabled().catch(() => false);
      if (emailEnabled) {
        const current = (
          await this.emailInput.inputValue().catch(() => "")
        ).trim();
        if (!current) {
          await this.emailInput.fill(data.email);
        }
      }
    }

    if (data.password) {
      // Some tenants ask for setting a password; this tenant does not.
      // If you need it later, add a password locator back.
    }
  }

  async submitRegistration(): Promise<void> {
    await this.continueButton.waitFor({ state: "visible", timeout: 15000 });
    await this.continueButton.click();
    await this.waitForPageLoad();
  }

  async expectAnyValidationError(): Promise<void> {
    await expect(this.validationError.first()).toBeVisible({ timeout: 15000 });
  }
}
