import '../../tools/node-runtime-admission.mjs';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { chromium, expect } from '@playwright/test';
import { browserLaunchOptions, startStaticServer } from '../../tools/core-architecture-browser-helper.mjs';

const catalog = '/showcase/';
const catalogCanonical = 'https://vik.guru/showcase/';
const cases = ['/code-to-score/', '/making-the-work-visible/', '/adjustable-2x2/', '/multilingual-clinical-vocabulary-practice/', '/recoverable-enterprise-forms/'];

test('printed links, Showcase previews and the About Studio work from the built cPanel root', async t => {
  const root = path.resolve(process.argv[2] ?? '.prod-projection-build/primary-public');
  await access(path.join(root, 'index.html')).catch(cause => {
    throw new Error('Build the production projection first, or pass its primary-public directory.', { cause });
  });
  const server = await startStaticServer(root);
  const browser = await chromium.launch(browserLaunchOptions()).catch(async error => {
    await server.close();
    throw error;
  });
  t.after(async () => {
    try { await browser.close(); } finally { await server.close(); }
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.route(/^https:\/\//, route => route.abort());
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    const url = new URL(response.url());
    if (url.origin === server.origin && response.status() >= 400) {
      errors.push(`${response.status()} ${url.pathname}`);
    }
  });

  const entry = await page.goto(server.origin + '/showcase?ref=cv#main-content', { waitUntil: 'domcontentloaded' });
  assert.equal(entry.status(), 200);
  assert.equal(page.url(), server.origin + catalog + '?ref=cv#main-content');
  await expect(page.locator(':target')).toHaveAttribute('id', 'main-content');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', catalogCanonical);

  for (const legacy of ['/debriefs', '/debriefs/', '/debriefs.html']) {
    const response = await page.request.get(server.origin + legacy + '?ref=cv');
    assert.equal(response.status(), 200, legacy);
    assert.equal(new URL(response.url()).search, '?ref=cv', legacy);
    const canonical = await page.evaluate(html => {
      const document = new DOMParser().parseFromString(html, 'text/html');
      return document.querySelector('link[rel="canonical"]')?.getAttribute('href');
    }, await response.text());
    assert.equal(canonical, catalogCanonical, legacy);
  }

  const rail = page.locator('nav[aria-label="Catalog entries"] a');
  for (const [index, id] of ['catalog-code-to-score', 'catalog-making-the-work-visible', 'catalog-adjustable-2x2'].entries()) {
    const card = page.locator('[data-debrief-list] > li').nth(index);
    await expect(card).toHaveAttribute('id', id);
    await expect(rail.nth(index)).toHaveAttribute('href', '#' + id);
    await expect(rail.nth(index)).toHaveAccessibleName(await card.locator('h2').innerText());
  }
  await page.locator('#debrief-filter-case-brief').check();
  const summary = page.locator('#catalog-adjustable-2x2 .debrief-card__case-brief');
  await expect(summary).toBeVisible();
  const design = summary.locator('details[data-case-brief-track="solution"]');
  await design.locator('summary').click();
  const decision = design.locator('a').first();
  await expect(decision).toHaveAttribute('href', '/adjustable-2x2/#solution-debrief-title');
  await decision.click();
  await expect(page.locator(':target')).toHaveAttribute('id', 'solution-debrief-title');
  const timing = page.locator('#startup-times');
  await expect(timing.locator('caption')).toHaveCSS('background-color', await timing.evaluate(el => getComputedStyle(el).backgroundColor));
  await expect(timing.locator('caption')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await page.goBack();
  await page.locator('#debrief-filter-catalog').check();

  const preview = page.locator('[data-debrief-preview]');
  for (const destination of cases) {
    const linkSelector = `a[href="${destination}"]`;
    const card = page.locator('.debrief-catalog__card').filter({ has: page.locator(linkSelector) });
    await card.locator(linkSelector).first().focus();
    const image = preview.locator('[data-preview-image]');
    await expect(preview.locator('[data-preview-image-link]')).toHaveAttribute('href', destination);
    await expect(preview.locator('[data-preview-link]')).toHaveAttribute('href', destination);
    const source = await card.getAttribute('data-catalog-preview-src');
    assert.ok(source, destination);
    await expect(image).toHaveAttribute('src', source);
    await expect.poll(() => image.evaluate(async element => {
      // Changing srcset during a preview swap can interrupt an earlier decode.
      try { await element.decode(); } catch { return false; }
      return element.complete && element.naturalWidth > 0;
    }), { message: destination }).toBe(true);
  }

  await preview.locator('[data-preview-image-link]').click();
  await expect(page).toHaveURL(server.origin + cases.at(-1));
  const footer = page.locator('footer');
  await expect(footer.getByRole('link', { name: 'Case Studies & Articles', exact: true })).toHaveAttribute('href', catalog);
  const study = footer.getByRole('link', { name: 'Multi-Agent Orchestration (Code to Score)', exact: true });
  await expect(study).toHaveAttribute('href', '/code-to-score/');
  await study.click();
  await expect(page).toHaveURL(server.origin + '/code-to-score/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Multi-Agent Orchestration');
  await footer.getByRole('link', { name: 'About', exact: true }).click();
  await expect(page).toHaveURL(server.origin + '/');
  await expect(page.locator('[data-native-coordination]')).toHaveAttribute('data-native-ready', 'true');
  await expect(
    page.locator('.about-route-grid a').filter({ hasText: 'Reusable agent skills · Driftframe Studios' }),
  ).toHaveAttribute('href', 'https://schemas.radiantnull.com/skills/');
  await expect(
    page.locator('footer').getByRole('link', { name: "View the author's professional profile", exact: true }),
  ).toHaveAttribute('href', 'https://www.linkedin.com/in/vik-kudesia/');
  const account = page.getByRole('link', {
    name: 'Read how I used AI to build the Investment Studio end-to-end', exact: true,
  });
  await expect(account).toHaveAttribute('href', '/making-the-work-visible/');
  await expect(account).toHaveAttribute('title', 'Making the Work Visible · Showcase case study');
  await expect(account.locator('.canvas-link-icon')).not.toBeAttached();
  await account.click();
  await expect(page).toHaveURL(server.origin + '/making-the-work-visible/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Making the Work Visible');
  const lab = page.locator('.component-lab');
  const frame = lab.locator('iframe');
  const rack = lab.frameLocator('iframe');
  await frame.scrollIntoViewIfNeeded();
  assert.ok(await frame.evaluate(el => el.clientWidth >= el.parentElement.clientWidth - 1),
    'The Studio Rack fills the article width');
  const minutes = rack.locator('#session-minutes-exact');
  await minutes.fill('45');
  await lab.getByRole('link', { name: 'Skip lab' }).click();
  await expect(page.locator('#assistant-proposal')).toBeFocused();
  await frame.scrollIntoViewIfNeeded();
  await expect(minutes).toHaveValue('45');
  await rack.locator('#session-form button[type=submit]').first().click();
  const reading = rack.locator('[data-session-readings]').first();
  await expect(reading).toContainText('1h 45m');
  await rack.locator('[data-action=undo]').click();
  await expect(reading).toContainText('1h 30m');

  const pair = page.locator('.debrief-track--implementation .reading-pairs').first();
  assert.ok(await pair.evaluate(row => {
    const [left, right] = [...row.children].map(section => section.getBoundingClientRect());
    return left.top === right.top && left.right < right.left;
  }), 'Related headings and paragraphs sit side by side at desktop width');
  const gallery = page.locator('.studio-gallery__images').first();
  await gallery.scrollIntoViewIfNeeded();
  await expect(page.locator('.studio-gallery h4').first()).toHaveCSS('color',
    await page.locator('#implementation-title').evaluate(el => getComputedStyle(el).color));
  assert.ok(await gallery.evaluate(grid => [...grid.querySelectorAll('figure')].every(figure => {
    const bounds = figure.getBoundingClientRect();
    return bounds.left >= 0 && bounds.right <= innerWidth + 1;
  })), 'The desktop navigation rail leaves the gallery inside the viewport');
  assert.deepEqual(errors, []);
});
