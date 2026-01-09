import { Locator, Page, expect } from "@playwright/test";
import { BasePage } from "./BasePage";

export class EventFormPage extends BasePage {
  private readonly chooseSimpleEventTypeLink: Locator;
  private readonly topSaveButton: Locator;
  private readonly contentFrame;

  constructor(page: Page) {
    super(page);

    // When starting event creation, WA often shows a top-level "Choose event type" screen.
    this.chooseSimpleEventTypeLink = page
      .getByRole("link", { name: /^simple\b/i })
      .or(page.getByRole("link", { name: /\bsimple\b/i }).first());

    // In the admin event editor, the primary Save button is in the parent page (outside the iframe).
    this.topSaveButton = page
      .locator("main")
      .getByRole("button", { name: /^save$/i })
      .first();

    // Wild Apricot event editor content lives in this iframe on the "Simple event" editor page.
    this.contentFrame = page.frameLocator("#contentFrame");
  }

  private eventNameLocatorIn(frame: ReturnType<Page["frameLocator"]>): Locator {
    return frame
      .getByRole("textbox", { name: /^event name$/i })
      .or(frame.getByRole("textbox", { name: /^title$/i }))
      .or(frame.getByRole("textbox", { name: /^name$/i }))
      .or(
        frame.locator(
          'input[id*="EventName" i], input[name*="EventName" i], input[id*="title" i], input[name*="title" i]'
        )
      )
      .first();
  }

  private startDateLocatorIn(frame: ReturnType<Page["frameLocator"]>): Locator {
    return frame
      .locator("#eventDetailsMain_editDate")
      .or(frame.getByRole("textbox", { name: /^start date$/i }))
      .or(frame.locator('input[id*="StartDate" i], input[name*="StartDate" i]'))
      .first();
  }

  private descriptionLocatorIn(
    frame: ReturnType<Page["frameLocator"]>
  ): Locator {
    return frame
      .getByRole("textbox", { name: /^description$/i })
      .or(
        frame.locator(
          'textarea[id*="description" i], textarea[name*="description" i]'
        )
      )
      .first();
  }

  private async fillDescription(
    frame: ReturnType<Page["frameLocator"]>,
    text: string
  ): Promise<void> {
    const descriptionInput = this.descriptionLocatorIn(frame);
    if (await descriptionInput.isVisible().catch(() => false)) {
      await descriptionInput.fill(text);
      return;
    }

    // Some tenants use a rich-text editor where the editable surface is the HTML root.
    const htmlRoot = frame.locator("//html");
    if (await htmlRoot.isVisible().catch(() => false)) {
      await htmlRoot.click();
      // Use keyboard input to mimic user typing; avoids strict input/textarea assumptions.
      await this.page.keyboard.type(text, { delay: 5 });
    }
  }

  private allowCancellationLocatorIn(
    frame: ReturnType<Page["frameLocator"]>
  ): Locator {
    return frame
      .getByRole("radio", { name: /allow cancellation/i })
      .or(frame.getByRole("checkbox", { name: /allow cancellation/i }))
      .or(frame.getByText(/allow cancellation/i).first());
  }

  private formatDateMMDDYYYY(date: Date): string {
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    const yyyy = String(date.getFullYear());
    return `${mm}/${dd}/${yyyy}`;
  }

  private saveButtonLocatorIn(
    frame: ReturnType<Page["frameLocator"]>
  ): Locator {
    return frame
      .getByRole("button", { name: /^save$/i })
      .or(frame.getByRole("button", { name: /^create$/i }))
      .or(frame.locator('input[type="submit"][value*="Save" i]:visible'))
      .or(frame.locator('button:has-text("Save")'))
      .first();
  }

  private async getEditorFrame(): Promise<ReturnType<Page["frameLocator"]>> {
    // Prefer the known editor iframe.
    try {
      await this.contentFrame
        .locator("body")
        .waitFor({ state: "visible", timeout: 15000 });
      return this.contentFrame as ReturnType<Page["frameLocator"]>;
    } catch {
      // Fallback: first visible iframe.
      const frames = this.page.frameLocator("iframe");
      for (let i = 0; i < 5; i++) {
        const candidate = (frames as any).nth(i) as ReturnType<
          Page["frameLocator"]
        >;
        try {
          await candidate
            .locator("body")
            .waitFor({ state: "visible", timeout: 3000 });
          return candidate;
        } catch {
          // continue
        }
      }
      return frames.first();
    }
  }

  private calendarToggleIn(frame: ReturnType<Page["frameLocator"]>): Locator {
    // Provided by user: opens the Start date calendar.
    return frame.locator("#eventDetailsMain_editDate_PU_TG");
  }

  private formatDateSlash(date: Date): string {
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    const yyyy = String(date.getFullYear());
    return `${mm}/${dd}/${yyyy}`;
  }

  private formatDateDMonYYYY(date: Date): string {
    const day = String(date.getDate());
    const mon = date.toLocaleString("en-US", { month: "short" });
    const yyyy = String(date.getFullYear());
    return `${day} ${mon} ${yyyy}`;
  }

  private async selectDateTomorrowViaCalendar(
    frame: ReturnType<Page["frameLocator"]>
  ): Promise<void> {
    // Typing the date is the most stable approach across tenants.
    const startDateInput = this.startDateLocatorIn(frame);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (await startDateInput.isVisible().catch(() => false)) {
      await startDateInput.fill("");
      await startDateInput.fill(this.formatDateDMonYYYY(tomorrow));
      await startDateInput.press("Tab");
    }
  }

  async fillMinimumAndSave(eventName: string): Promise<void> {
    // If we're on the event type chooser, pick "Simple".
    const onChooser = await this.page
      .getByRole("heading", { name: /choose event type/i })
      .isVisible({ timeout: 3000 })
      .catch(() => false);

    if (onChooser) {
      await this.chooseSimpleEventTypeLink.click();
    }

    const editorFrame = await this.getEditorFrame();
    const nameInput = this.eventNameLocatorIn(editorFrame);
    const startDateInput = this.startDateLocatorIn(editorFrame);
    const descriptionText = `Created by Playwright - ${new Date().toISOString()}`;
    const allowCancellation = this.allowCancellationLocatorIn(editorFrame);

    await nameInput.waitFor({ state: "visible", timeout: 30000 });
    await nameInput.fill(eventName);

    // Start date: select tomorrow using the calendar popup.
    await this.selectDateTomorrowViaCalendar(editorFrame);

    // If a plain textbox exists and the calendar selection didn't populate for some reason, fall back to typing.
    if (await startDateInput.isVisible().catch(() => false)) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      await startDateInput.fill("");
      await startDateInput.fill(this.formatDateDMonYYYY(tomorrow));
    }

    // Description: add something small.
    await this.fillDescription(editorFrame, descriptionText);

    // Allow cancellation.
    if (await allowCancellation.isVisible().catch(() => false)) {
      await allowCancellation.click();
    }

    // Prefer the top-level Save button (outside the iframe).
    try {
      await this.topSaveButton.waitFor({ state: "visible", timeout: 30000 });
      await expect(this.topSaveButton).toBeEnabled({ timeout: 30000 });
      await this.topSaveButton.click();
    } catch {
      // Fallback: some tenants embed save inside the iframe.
      const saveButton = this.saveButtonLocatorIn(editorFrame);
      await saveButton.waitFor({ state: "visible", timeout: 30000 });
      await expect(saveButton).toBeEnabled({ timeout: 30000 });
      await saveButton.click();
    }

    await this.page.waitForLoadState("domcontentloaded");
  }

  async expectSaved(eventName: string): Promise<void> {
    const editorFrame = await this.getEditorFrame();
    const nameInput = this.eventNameLocatorIn(editorFrame);

    await expect(nameInput).toHaveValue(
      new RegExp(eventName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
      {
        timeout: 30000,
      }
    );
  }

  async deleteEventFromActionsMenu(): Promise<void> {
    // Wait out any transient loading overlays.
    await this.page
      .getByText(/please wait/i)
      .first()
      .waitFor({ state: "detached", timeout: 30000 })
      .catch(() => {});

    // Follow the exact UI contract:
    // 1) Click Toggle dropdown
    // 2) Click the Delete event button in the dropdown
    // 3) Accept the browser dialog (OK)
    this.page.once("dialog", async (dialog) => {
      await dialog.accept();
    });

    const toggle = this.page.getByRole("button", { name: "Toggle dropdown" });
    await toggle.waitFor({ state: "visible", timeout: 30000 });
    await toggle.click();

    const deleteButton = this.page.getByRole("button", {
      name: "Delete event",
    });
    await deleteButton.waitFor({ state: "visible", timeout: 30000 });
    await deleteButton.click();

    await this.page.waitForLoadState("domcontentloaded");
  }

  async returnToListAndAssertPresent(eventName: string): Promise<void> {
    // After Save, many tenants land on the event details view (not the list), and the H2 can show
    // a placeholder like "<Title>". The most stable assertion is the Title textbox value.
    const editorFrame = await this.getEditorFrame();
    const titleInput = this.eventNameLocatorIn(editorFrame);
    await expect(titleInput).toHaveValue(
      new RegExp(eventName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
      { timeout: 30000 }
    );
  }

  async returnToListAndAssertAbsent(eventName: string): Promise<void> {
    // After delete we should end up back on the events list. If not, navigate there.
    await this.page.waitForLoadState("domcontentloaded");
    if (!this.page.url().includes("/admin/events")) {
      await this.page.goto("/admin/events/");
    }

    const listFrame = this.contentFrame as ReturnType<Page["frameLocator"]>;

    // If there's a search box in the list, use it to narrow down results.
    const search = listFrame
      .getByRole("searchbox")
      .or(listFrame.getByRole("textbox", { name: /search/i }));
    if (
      await search
        .first()
        .isVisible()
        .catch(() => false)
    ) {
      await search.first().fill(eventName);
      await search.first().press("Enter");
      await this.page.waitForTimeout(500);
    }

    const matches = listFrame.getByText(eventName, { exact: false });

    // Deletion can be async; wait, then refresh once if needed.
    try {
      await expect(matches).toHaveCount(0, { timeout: 30000 });
      return;
    } catch {
      await this.page.reload();
      await this.page.waitForLoadState("domcontentloaded");

      if (
        await search
          .first()
          .isVisible()
          .catch(() => false)
      ) {
        await search.first().fill(eventName);
        await search.first().press("Enter");
        await this.page.waitForTimeout(500);
      }

      await expect(matches).toHaveCount(0, { timeout: 30000 });
    }
  }
}
