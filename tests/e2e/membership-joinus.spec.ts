import { test, expect } from "../../fixtures/test-fixtures";
import { config, requireCredentials } from "../../config/config";

test.describe("Membership / Join Us - E2E Flow", () => {
  test("should login, select Basic membership, and fill registration info", async ({
    page,
    loginPage,
    membershipJoinUsPage,
  }) => {
    requireCredentials();

    // 1) User opens Join Us
    await membershipJoinUsPage.openJoinUs();

    // 2) If Join Us requires authentication, perform login.
    // We navigate directly to /Sys/Login because it’s stable on WA tenants.
    // After login, we return to Join Us.
    // (If already logged in / not required, loginPage.navigate() will still work.)
    await loginPage.navigate();
    await loginPage.login(
      config.credentials.email,
      config.credentials.password
    );

    await membershipJoinUsPage.openJoinUs();

    // 3) Select the Basic membership plan and continue/next
    await membershipJoinUsPage.selectBasicMembershipAndNext();

    // 4) Fill registration info
    const unique = Date.now();
    await membershipJoinUsPage.fillRegistrationForm({
      firstName: "Igor",
      lastName: "Grinberg",
      email: `test.user+${unique}@example.com`,
      password: `TestPwd!${unique}`,
    });

    // 5) Submit the registration step.
    // Note: some tenants proceed to payment/confirmation. We don't attempt payment here.
    await membershipJoinUsPage.submitRegistration();

    // Wild Apricot often keeps the same /page-XXXX URL while moving between steps.
    // Assert on UI state instead of URL.
    await expect(
      page
        .getByRole("heading", { name: /review and confirm/i })
        .or(page.getByRole("heading", { name: /application data/i }))
        .or(page.getByRole("button", { name: /^confirm$/i }))
        .first()
    ).toBeVisible({ timeout: 15000 });
  });
});
