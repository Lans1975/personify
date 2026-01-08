import { test as base } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { MembershipJoinUsPage } from "../pages/MembershipJoinUsPage";

type TestFixtures = {
  loginPage: LoginPage;
  membershipJoinUsPage: MembershipJoinUsPage;
};

export const test = base.extend<TestFixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  membershipJoinUsPage: async ({ page }, use) => {
    const membershipJoinUsPage = new MembershipJoinUsPage(page);
    await use(membershipJoinUsPage);
  },
});

export { expect } from "@playwright/test";
