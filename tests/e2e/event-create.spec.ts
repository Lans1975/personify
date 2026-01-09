import { test, expect } from "../../fixtures/test-fixtures";
import { config, requireCredentials } from "../../config/config";

test.describe("Admin - Events", () => {
  test.setTimeout(120_000);

  test("should switch to Admin view and create an event", async ({
    page,
    loginPage,
    adminPage,
    adminEventsPage,
    eventFormPage,
  }) => {
    requireCredentials();

    // 1) Login
    await loginPage.navigate();
    await loginPage.login(
      config.credentials.email,
      config.credentials.password
    );

    // 2) Switch to Admin view
    await adminPage.switchToAdminView();

    // 3) Open Events admin page and start new event
    await adminEventsPage.openFromLeftNav();
    await adminEventsPage.clickCreateNewEvent();

    // 4) Fill minimal event details and save
    const eventName = `Auto Event ${Date.now()}`;
    await eventFormPage.fillMinimumAndSave(eventName);

    // 5) Assert event saved/visible
    await eventFormPage.expectSaved(eventName);

    // 6) Verify we are on the created event details page
    await eventFormPage.returnToListAndAssertPresent(eventName);

    // 7) (Optional cleanup) Delete the created event
    await eventFormPage.deleteEventFromActionsMenu();
    await eventFormPage.returnToListAndAssertAbsent(eventName);

    // Extra sanity: events nav still visible in admin
    await expect(
      page.getByRole("link", { name: /^events$/i }).first()
    ).toBeVisible();
  });
});
