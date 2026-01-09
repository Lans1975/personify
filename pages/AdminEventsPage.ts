import { Locator, Page, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class AdminEventsPage extends BasePage {
  private readonly leftNavEvents: Locator;
  private readonly submenuEventListLink: Locator;
  private readonly createNewEventButton: Locator;
  private readonly gotItButton: Locator;

  constructor(page: Page) {
    super(page);

    // From screenshot: left rail has an "Events" item.
    this.leftNavEvents = page.getByRole("link", { name: /^events$/i }).first();

    // In the admin UI the main content uses a submenu with an "Event list" link.
    // It's a reliable signal that we've landed on the Events section.
    this.submenuEventListLink = page
      .getByRole("link", { name: /^event list$/i })
      .first();

    // From screenshot: button "Create new event" on Events list page.
    this.createNewEventButton = page
      .getByRole("button", { name: /^create new event$/i })
      .or(page.getByRole("link", { name: /^create new event$/i }))
      .first();

    // Admin UI sometimes shows an onboarding tip overlay that blocks actions.
    this.gotItButton = page
      .getByRole("button", { name: /^got it$/i })
      .or(page.getByRole("button", { name: /^got\s*it!$/i }))
      .first();
  }

  async openFromLeftNav(): Promise<void> {
    await this.leftNavEvents.waitFor({ state: "visible", timeout: 30000 });
    await this.leftNavEvents.click();
    await this.page.waitForLoadState("domcontentloaded");

    // Best-effort: dismiss the onboarding tip if it appears.
    if (await this.gotItButton.isVisible().catch(() => false)) {
      await this.gotItButton.click().catch(() => undefined);
    }

    // Ensure we're in the Events section.
    await expect(this.submenuEventListLink).toBeVisible({ timeout: 30000 });
    await expect(this.createNewEventButton).toBeVisible({ timeout: 30000 });
  }

  async clickCreateNewEvent(): Promise<void> {
    // The tip overlay can appear after navigation too.
    if (await this.gotItButton.isVisible().catch(() => false)) {
      await this.gotItButton.click().catch(() => undefined);
    }

    await this.createNewEventButton.waitFor({
      state: "visible",
      timeout: 30000,
    });
    await this.createNewEventButton.click();
    await this.page.waitForLoadState("domcontentloaded");
  }
}
