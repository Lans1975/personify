import { test as base } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { AdminPage } from "../pages/AdminPage";
import { AdminEventsPage } from "../pages/AdminEventsPage";
import { EventFormPage } from "../pages/EventFormPage";

type TestFixtures = {
  loginPage: LoginPage;
  adminPage: AdminPage;
  adminEventsPage: AdminEventsPage;
  eventFormPage: EventFormPage;
};

export const test = base.extend<TestFixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  adminPage: async ({ page }, use) => {
    const adminPage = new AdminPage(page);
    await use(adminPage);
  },

  adminEventsPage: async ({ page }, use) => {
    const adminEventsPage = new AdminEventsPage(page);
    await use(adminEventsPage);
  },

  eventFormPage: async ({ page }, use) => {
    const eventFormPage = new EventFormPage(page);
    await use(eventFormPage);
  },
});

export { expect } from "@playwright/test";
