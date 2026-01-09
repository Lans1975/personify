# Wild Apricot Playwright suite (Admin Events)

Small Playwright + TypeScript E2E suite focused on the **Admin View → Events → Create event** flow.

## Setup

1. Install dependencies:

   ```bash
   npm install
   npx playwright install chromium
   ```

2. Set environment variables:

   ```bash
   export TEST_EMAIL="your-email@example.com"
   export TEST_PASSWORD="your-password"
   export BASE_URL="https://igorg74411.wildapricot.org"
   ```

   Or create a `.env` file in the project root:

   ```
   TEST_EMAIL=your-email@example.com
   TEST_PASSWORD=your-password
   BASE_URL=https://igorg74411.wildapricot.org
   ```

3. Run tests:

   ```bash
   npm test
   ```

   Other commands:

   ```bash
   npm run test:ui        # Interactive UI mode
   npm run test:headed    # Headed run (serial)
   npm run report         # Open last HTML report
   ```

## What’s in here

- `pages/LoginPage.ts` – logs into the tenant (uses visible-only selectors)
- `pages/AdminPage.ts` – switches to Admin View
- `pages/AdminEventsPage.ts` – opens Events list + starts event creation
- `pages/EventFormPage.ts` – fills the event form + saves + deletes
- `tests/e2e/event-create.spec.ts` – happy path (create + delete event)

## Notes

- Credentials come from env (`TEST_EMAIL` / `TEST_PASSWORD`). Don’t commit real creds.
- This suite assumes your account has access to Admin View and Events.
