# Wild Apricot Playwright suite (Join Us)

Small Playwright + TypeScript E2E suite focused on the **Membership / Join Us** flow.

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
- `pages/MembershipJoinUsPage.ts` – selects **Basic Membership**, fills the application form, gets to **Review and confirm**
- `tests/e2e/membership-joinus.spec.ts` – happy path
- `tests/validation/form-validation.spec.ts` – negative: invalid login + blank Join Us submit

## Notes

- Credentials come from env (`TEST_EMAIL` / `TEST_PASSWORD`). Don’t commit real creds.
- The Join Us flow stays on the same `/page-1075173` URL while progressing; assertions use UI state.
