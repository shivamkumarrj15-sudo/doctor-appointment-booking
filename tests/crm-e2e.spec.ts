import { spawn, type ChildProcess } from 'node:child_process';
import { expect, test } from '@playwright/test';
import type { PGlite } from '@electric-sql/pglite';
import { createBootstrappedPostgres } from './helpers/pgliteHarness.ts';
import { startLocalSupabaseTestServer } from './helpers/localSupabaseTestServer.ts';

let pg: PGlite;
let supaServer: Awaited<ReturnType<typeof startLocalSupabaseTestServer>>;
let previewProc: ChildProcess;
const PREVIEW_PORT = 4179;
const BASE_URL = `http://127.0.0.1:${PREVIEW_PORT}`;

async function waitForPreviewReady(url: string) {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('Vite preview failed to start');
}

test.beforeAll(async () => {
  pg = await createBootstrappedPostgres();
  supaServer = await startLocalSupabaseTestServer(pg, { failEmailInitially: true });

  previewProc = spawn(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['vite', 'preview', '--port', String(PREVIEW_PORT), '--strictPort', '--host', '127.0.0.1'],
    { stdio: 'ignore', shell: process.platform === 'win32' }
  );
  await waitForPreviewReady(`${BASE_URL}/index.html`);
});

test.afterAll(async () => {
  if (previewProc) previewProc.kill();
  if (supaServer) await supaServer.close();
  if (pg) await pg.close();
});

test('E2E-01 (TEST 20, TEST 21, Unconfigured Mode): Public site works cleanly, 0 console/network errors, mobile 390px zero overflow, portals require config', async ({
  browser,
}) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();

  // Force unconfigured runtime config BEFORE loading index.html so E2E-01 is 100% hermetic
  await page.addInitScript(() => {
    (window as unknown as { __GROWTHPULSE_RUNTIME_CONFIG__: { supabaseUrl: string; supabaseAnonKey: string } }).__GROWTHPULSE_RUNTIME_CONFIG__ = {
      supabaseUrl: '',
      supabaseAnonKey: '',
    };
  });

  const consoleErrors: string[] = [];
  const failedRequests: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });
  page.on('requestfailed', (req) => failedRequests.push(req.url()));

  await page.goto(`${BASE_URL}/index.html`, { waitUntil: 'networkidle' });
  await expect(page).toHaveTitle(/GrowthPulse/i);
  await expect(page.getByText('Website Development', { exact: false }).first()).toBeVisible();

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  expect(overflow).toBe(false);

  // Tablet viewport check
  await page.setViewportSize({ width: 768, height: 1024 });
  const tabletOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  expect(tabletOverflow).toBe(false);

  // Without runtime Supabase config, contact.html & admin.html MUST clearly say NOT CONNECTED (zero default passcode bypass!)
  await page.goto(`${BASE_URL}/contact.html`, { waitUntil: 'networkidle' });
  await expect(page.getByText('SUPABASE NOT CONNECTED')).toBeVisible();

  await page.goto(`${BASE_URL}/admin.html`, { waitUntil: 'networkidle' });
  await expect(page.getByText('SUPABASE NOT CONNECTED')).toBeVisible();

  expect(consoleErrors).toEqual([]);
  expect(failedRequests).toEqual([]);
  await ctx.close();
});

test('E2E-02 to E2E-05 (TEST 01, 13, 14, 15, 17, 18, 22, 24): Multi-browser intake -> Contact Portal 3-panel accountability -> WhatsApp Not Connected -> Admin CRM & Retry -> Agent 403 block', async ({
  browser,
}) => {
  const injectRuntime = async (page: import('@playwright/test').Page) => {
    await page.addInitScript((cfg) => {
      (window as unknown as { __GROWTHPULSE_RUNTIME_CONFIG__: typeof cfg }).__GROWTHPULSE_RUNTIME_CONFIG__ = cfg;
    }, { supabaseUrl: supaServer.url, supabaseAnonKey: supaServer.anonKey });
  };

  // --- BROWSER CONTEXT A: Public Visitor Submits Website Inquiry ---
  const visitorCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const visitorPage = await visitorCtx.newPage();
  await injectRuntime(visitorPage);

  await visitorPage.goto(`${BASE_URL}/index.html`, { waitUntil: 'networkidle' });
  const emailSection = visitorPage.locator('#contact form');
  await emailSection.scrollIntoViewIfNeeded();

  // Verify personal email and growthpulse.qzz.io are never exposed visibly on the public website
  await expect(visitorPage.getByText('shivamkumarrj15@gmail.com')).toHaveCount(0);

  // Deselect General Inquiry with nothing selected -> warns cleanly without requiring notes
  await emailSection.getByRole('button', { name: 'General Inquiry' }).click();
  await emailSection.getByRole('button', { name: /Send Email/i }).click();
  await expect(visitorPage.getByText(/Please select an option above/i)).toBeVisible();

  // Selecting Advanced Plan safely auto-prepares WhatsApp message without surprising redirect
  await visitorPage.getByRole('button', { name: /Full Enterprise System/i }).click();
  await expect(visitorPage.getByText(/Advanced Plan \(₹22,999 One-Time\) Selected — Message Ready/i)).toBeVisible();
  await expect(visitorPage.getByPlaceholder('Quick note for WhatsApp...')).toHaveValue(/Advanced Plan \(₹22,999 One-Time\)/i);

  // Verify Automation Pricing block is clickable and auto-picks inside Contact
  await visitorPage.getByRole('button', { name: /Basic Email Automation/i }).click();
  await expect(visitorPage.getByText(/Auto-selected:.*Basic Email Automation/i)).toBeVisible();

  // Website Development is already auto-selected by picking Advanced Plan; add optional Name/Phone & send
  await expect(visitorPage.getByText(/Auto-selected:.*Advanced Plan/i)).toBeVisible();
  await emailSection.getByPlaceholder('Your Name (optional)').fill('Neha Kapoor');
  await emailSection.getByPlaceholder('Phone / WhatsApp (optional)').fill('+91 9811122334');
  await emailSection.getByRole('button', { name: /Send Email/i }).click();
  await expect(visitorPage.getByText(/Gmail is opening with your inquiry ready/i)).toBeVisible();

  // Also queue one direct email intake payload while mock SMTP fails so Admin Retry flow (TEST 22) is tested end-to-end
  await visitorPage.evaluate(
    async ({ supaUrl, anonKey }) => {
      await fetch(`${supaUrl}/functions/v1/public-intake`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: anonKey },
        body: JSON.stringify({
          channel: 'WEBSITE_EMAIL',
          name: 'Neha Kapoor',
          email: 'neha@kapoorfoods.in',
          notes: 'Need Advanced Website + WhatsApp Automation with pricing breakdown.',
          privacyConsentAccepted: true,
        }),
      });
    },
    { supaUrl: supaServer.url, anonKey: supaServer.anonKey }
  );
  await visitorCtx.close();

  // --- BROWSER CONTEXT B: Separate Browser Session logs into Contact Portal via Supabase Auth ---
  const teamCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const teamPage = await teamCtx.newPage();
  await injectRuntime(teamPage);

  await teamPage.goto(`${BASE_URL}/contact.html`, { waitUntil: 'networkidle' });
  await teamPage.getByLabel('Staff Email').fill('manager@growthpulse.qzz.io');
  await teamPage.getByLabel('Password').fill('ManagerPass!2026');
  await teamPage.getByRole('button', { name: /Sign In via Supabase Auth/i }).click();

  // Ticket created in Browser A must appear centrally in Browser B! (TEST 17)
  await expect(teamPage.getByText('Neha Kapoor').first()).toBeVisible();
  await teamPage.getByText('Neha Kapoor').first().click();

  // WhatsApp composer MUST display honest NOT CONNECTED banner (TEST 24)
  await teamPage.getByRole('button', { name: 'WhatsApp', exact: true }).click();
  await expect(teamPage.getByText(/WhatsApp Business Platform: NOT CONNECTED/i)).toBeVisible();

  // Trying to mark ticket RESOLVED while mandatory accountability fields are empty -> DB blocks it cleanly (TEST 13)
  const rightPanel = teamPage.getByLabel('Ticket Properties and Support Accountability');
  await rightPanel.locator('select').nth(1).selectOption('RESOLVED');
  await rightPanel.getByRole('button', { name: /Submit Complete Update/i }).click();
  await expect(teamPage.getByText(/Validation Error/i)).toBeVisible();

  // Fill remaining Part 8 accountability fields -> resolves cleanly
  await rightPanel.getByPlaceholder('e.g., Audited site scope & sent pricing breakdown').fill('Reviewed scope and prepared quote');
  await rightPanel.getByPlaceholder('Exact response sent to customer...').fill('Shared Advanced Website quote and WhatsApp roadmap.');
  await rightPanel.locator('select').nth(4).selectOption('RESOLVED_SATISFIED');
  await rightPanel.getByPlaceholder('e.g., Follow up on proposal Friday').fill('Close onboarding checklist');
  await rightPanel.getByRole('button', { name: /Submit Complete Update/i }).click();
  await expect(teamPage.getByText(/Saved Successfully — Status: RESOLVED/i)).toBeVisible();

  // Refresh page -> records persist from central Supabase Postgres (TEST 18) & zero cross-link to Admin
  await teamPage.reload({ waitUntil: 'networkidle' });
  await expect(teamPage.getByRole('link', { name: /Admin CRM/i })).toHaveCount(0);
  await teamPage.getByRole('button', { name: /All Tickets/i }).click();
  await expect(teamPage.getByText('Neha Kapoor').first()).toBeVisible();

  // Sign out, try signing into contact.html as ADMIN -> blocked 403 (Strict Portal Isolation)
  await teamPage.getByRole('button', { name: /Sign Out/i }).click();
  await expect(teamPage.getByRole('button', { name: /Sign In via Supabase Auth/i })).toBeVisible();
  await teamPage.getByLabel('Staff Email').fill('admin@growthpulse.qzz.io');
  await teamPage.getByLabel('Password').fill('AdminPass!2026');
  await teamPage.getByRole('button', { name: /Sign In via Supabase Auth/i }).click();
  await expect(teamPage.getByText(/Access Restricted \(403\)/i)).toBeVisible();
  await teamPage.getByRole('button', { name: /Sign Out/i }).click();

  // Sign into Admin Console as ADMIN -> view Customer Master Profile & Retry Failed Job (TEST 14 & 22)
  await teamPage.goto(`${BASE_URL}/admin.html`, { waitUntil: 'networkidle' });
  await teamPage.getByLabel('Staff Email').fill('admin@growthpulse.qzz.io');
  await teamPage.getByLabel('Password').fill('AdminPass!2026');
  await teamPage.getByRole('button', { name: /Sign In via Supabase Auth/i }).click();

  await expect(teamPage.getByText('Central CRM Executive Overview')).toBeVisible();
  await expect(teamPage.getByRole('link', { name: /Support Desk/i })).toHaveCount(0);

  // Customer Master Profile check (TEST 14) via simplified Inquiries & Customers group -> Customer Profiles tab
  await teamPage.getByRole('button', { name: /Inquiries & Customers/i }).click();
  await teamPage.getByRole('button', { name: /Customer Profiles/i }).click();
  await teamPage.getByText('Neha Kapoor').first().click();
  await expect(teamPage.getByText(/MASTER CUSTOMER PROFILE/i)).toBeVisible();
  await expect(teamPage.getByText(/Complete Customer Communication & Audit Timeline/i)).toBeVisible();
  await teamPage.getByRole('button', { name: 'Close customer profile' }).click();

  // Failed outbound job visible & retryable once email recovers (TEST 22) via Integrations & Backup -> Integrations & Jobs tab
  await teamPage.getByRole('button', { name: /Integrations & Backup/i }).click();
  await teamPage.getByRole('button', { name: /Integrations & Jobs/i }).click();
  await expect(teamPage.getByText('FAILED (tries: 1/5)')).toBeVisible();
  supaServer.setFailEmail(false);
  await teamPage.getByRole('button', { name: /Retry Job/i }).first().click();
  await expect(teamPage.getByText(/Job retried/i)).toBeVisible();

  // Dark & Light Theme toggle verification on Admin Portal
  await teamPage.getByRole('button', { name: /Switch to Light Theme/i }).click();
  await expect(teamPage.locator('.portal-theme-light')).toBeVisible();
  await teamPage.getByRole('button', { name: /Switch to Dark Theme/i }).click();
  await expect(teamPage.locator('.portal-theme-light')).toHaveCount(0);

  // Sign out & try signing into admin.html as SUPPORT_AGENT -> blocked 403 (TEST 15)
  await teamPage.getByRole('button', { name: /Sign Out/i }).click();
  await teamPage.getByLabel('Staff Email').fill('agenta@growthpulse.qzz.io');
  await teamPage.getByLabel('Password').fill('AgentAPass!2026');
  await teamPage.getByRole('button', { name: /Sign In via Supabase Auth/i }).click();
  await expect(teamPage.getByText(/Access Restricted \(403\)/i)).toBeVisible();

  await teamCtx.close();
});
