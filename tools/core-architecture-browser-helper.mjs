import './node-runtime-admission.mjs';
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  artifactAuthor,
  artifactAttribution,
  artifactLicense,
} from "./attribution-contract.mjs";

export const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export function browserLaunchOptions(environment = process.env) {
  const channel = environment.PLAYWRIGHT_BROWSER_CHANNEL?.trim();
  if (!channel) return { headless: true };
  if (channel !== "chrome") {
    throw new Error(
      "Set PLAYWRIGHT_BROWSER_CHANNEL to chrome, or leave it empty to use the locked Playwright Chromium browser.",
    );
  }
  return { headless: true, channel };
}

export const coreProjections = [
  {
    label: "Core source",
    root: "core-architectures-chimeric-prototype-current-pack-v0.1"
  },
  {
    label: "Context projection",
    root: "context-canvas-project-surface/context-canvas/prototypes/core-architectures/chimeric-pack-v0.1"
  }
];

export async function startStaticServer(contentRoot = repositoryRoot) {
  const root = resolve(contentRoot);
  const contentTypes = {
    ".css": "text/css; charset=utf-8",
    ".gif": "image/gif",
    ".html": "text/html; charset=utf-8",
    ".jpeg": "image/jpeg",
    ".jpg": "image/jpeg",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".svg": "image/svg+xml; charset=utf-8",
    ".vtt": "text/vtt; charset=utf-8",
    ".webp": "image/webp"
  };
  const server = createServer(async (request, response) => {
    let requestUrl;
    try {
      requestUrl = new URL(request.url || "/", "http://127.0.0.1");
      let pathname = decodeURIComponent(requestUrl.pathname);
      if (pathname.endsWith("/")) pathname += "index.html";
      const absolutePath = resolve(root, `.${pathname}`);
      const repositoryPath = relative(root, absolutePath);
      if (repositoryPath.startsWith("..") || repositoryPath === "") {
        response.writeHead(403).end("Forbidden");
        return;
      }
      const body = await readFile(absolutePath);
      response.writeHead(200, {
        "Content-Type": contentTypes[extname(absolutePath).toLowerCase()] || "application/octet-stream",
        "Cache-Control": "no-store"
      });
      response.end(body);
    } catch (error) {
      if (error?.code === "EISDIR" && !requestUrl.pathname.endsWith("/")) {
        const directory = requestUrl.pathname.split("/").at(-1);
        response.writeHead(301, { Location: `./${directory}/${requestUrl.search}` }).end();
        return;
      }
      response.writeHead(error?.code === "ENOENT" ? 404 : 500).end("Unavailable");
    }
  });
  await new Promise((resolveListening, rejectListening) => {
    server.once("error", rejectListening);
    server.listen(0, "127.0.0.1", resolveListening);
  });
  return {
    origin: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((resolveClose, rejectClose) => {
      server.close(error => error ? rejectClose(error) : resolveClose());
    })
  };
}

export function monitor(page) {
  const telemetry = { consoleErrors: [], pageErrors: [], requestFailures: [], responseErrors: [] };
  page.on("console", message => {
    if (message.type() === "error") telemetry.consoleErrors.push(message.text());
  });
  page.on("pageerror", error => telemetry.pageErrors.push(error.message));
  page.on("requestfailed", request => telemetry.requestFailures.push(`${request.method()} ${request.url()} · ${request.failure()?.errorText || "request failed"}`));
  page.on("response", response => {
    if (response.status() >= 400) telemetry.responseErrors.push(`${response.status()} ${response.url()}`);
  });
  return telemetry;
}

export function assertTelemetry(telemetry) {
  const observations = [
    ...telemetry.consoleErrors.map(value => `console: ${value}`),
    ...telemetry.pageErrors.map(value => `page: ${value}`),
    ...telemetry.requestFailures.map(value => `request: ${value}`),
    ...telemetry.responseErrors.map(value => `response: ${value}`)
  ];
  assert.deepEqual(observations, [], observations.join(" | "));
}

export async function inspectLabelControlLayout(page, controlSelectors) {
  return page.evaluate(selectors => selectors.map(selector => {
    const control = document.querySelector(selector);
    if (!(control instanceof HTMLElement)) {
      return { selector, present: false };
    }
    const label = control.labels?.[0] ?? null;
    const labelRect = label?.getBoundingClientRect();
    const controlRect = control.getBoundingClientRect();
    const labelStyle = label ? getComputedStyle(label) : null;
    const controlStyle = getComputedStyle(control);
    const rootFontSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    const overlapStart = labelRect ? Math.max(labelRect.left, controlRect.left) : 0;
    const overlapEnd = labelRect ? Math.min(labelRect.right, controlRect.right) : 0;
    return {
      selector,
      present: true,
      associationMatches: label?.control === control,
      sameContainer: label?.parentElement === control.parentElement,
      labelText: label?.textContent?.trim() ?? '',
      labelVisible: Boolean(labelRect && labelRect.width > 0 && labelRect.height > 0
        && labelStyle?.display !== 'none' && labelStyle?.visibility !== 'hidden'),
      controlVisible: controlRect.width > 0 && controlRect.height > 0
        && controlStyle.display !== 'none' && controlStyle.visibility !== 'hidden',
      labelBottom: labelRect?.bottom ?? null,
      controlTop: controlRect.top,
      blockGap: labelRect ? controlRect.top - labelRect.bottom : null,
      inlineOverlap: Math.max(0, overlapEnd - overlapStart),
      rootFontSize,
    };
  }), controlSelectors);
}

export function assertLabelsLeadControls(observations, context) {
  for (const observation of observations) {
    const prefix = `${context} ${observation.selector}`;
    assert.equal(observation.present, true, `${prefix} control is present`);
    assert.equal(observation.associationMatches, true, `${prefix} resolves its visible label through the native label-control association`);
    assert.equal(observation.sameContainer, true, `${prefix} keeps its label and control in one local field`);
    assert.ok(observation.labelText, `${prefix} label carries visible text`);
    assert.equal(observation.labelVisible, true, `${prefix} label remains visible`);
    assert.equal(observation.controlVisible, true, `${prefix} control remains visible`);
    assert.ok(observation.labelBottom <= observation.controlTop + 0.5,
      `${prefix} label ends before its control begins (${JSON.stringify(observation)})`);
    assert.ok(observation.blockGap >= -0.5 && observation.blockGap <= observation.rootFontSize * 0.75,
      `${prefix} label stays distinct and within 0.75rem of its control (${JSON.stringify(observation)})`);
    assert.ok(observation.inlineOverlap > 0,
      `${prefix} label and control retain a shared inline reading column (${JSON.stringify(observation)})`);
  }
}

export async function inspectSelectPresentation(page, selectSelectors) {
  return page.evaluate(selectors => selectors.map(selector => {
    const select = document.querySelector(selector);
    if (!(select instanceof HTMLSelectElement)) return { selector, present: false };
    const style = getComputedStyle(select);
    const rootFontSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    const direction = style.direction;
    const inlineEndPatterns = direction === 'rtl'
      ? [
          /^([\d.]+)px$/u,
          /left\s+([\d.]+)px/u,
          /calc\(0%\s*\+\s*([\d.]+)px\)/u,
        ]
      : [
          /calc\(100%\s*-\s*([\d.]+)px\)/u,
          /right\s+([\d.]+)px/u,
        ];
    const insetMatch = inlineEndPatterns
      .map(pattern => style.backgroundPositionX.match(pattern))
      .find(Boolean);
    return {
      selector,
      present: true,
      direction,
      appearance: style.appearance,
      backgroundImage: style.backgroundImage,
      backgroundPosition: style.backgroundPosition,
      backgroundPositionX: style.backgroundPositionX,
      inlineEndInset: insetMatch ? Number.parseFloat(insetMatch[1]) : null,
      expectedInlineEndInset: 12,
      rootFontSize,
    };
  }), selectSelectors);
}

export function assertCustomSelectPresentation(observations, context, { expectedDirection = 'ltr' } = {}) {
  for (const observation of observations) {
    const prefix = `${context} ${observation.selector}`;
    assert.equal(observation.present, true, `${prefix} select is present`);
    assert.equal(observation.direction, expectedDirection, `${prefix} resolves the expected writing direction`);
    assert.equal(observation.appearance, 'none', `${prefix} uses the authored select indicator in ordinary colors`);
    assert.notEqual(observation.backgroundImage, 'none', `${prefix} exposes the authored select indicator`);
    assert.ok(observation.inlineEndInset !== null, `${prefix} exposes a measurable inline-end indicator inset (${observation.backgroundPositionX})`);
    assert.ok(Math.abs(observation.inlineEndInset - observation.expectedInlineEndInset) <= 0.01,
      `${prefix} resolves the indicator to the 12-pixel visual-control inset (${JSON.stringify(observation)})`);
  }
}

export async function assertBidirectionalSelectContract(page, selectSelectors, context) {
  const initialDirection = await page.evaluate(() => ({
    attribute: document.documentElement.getAttribute('dir'),
    computed: getComputedStyle(document.documentElement).direction,
  }));
  try {
    for (const direction of ['ltr', 'rtl']) {
      await page.evaluate(value => { document.documentElement.dir = value; }, direction);
      assertCustomSelectPresentation(
        await inspectSelectPresentation(page, selectSelectors),
        `${context} in ${direction.toUpperCase()}`,
        { expectedDirection: direction },
      );
      assertLabelsLeadControls(
        await inspectLabelControlLayout(page, selectSelectors),
        `${context} in ${direction.toUpperCase()}`,
      );
    }
  } finally {
    await page.evaluate(({ attribute, computed }) => {
      if (attribute === null) document.documentElement.removeAttribute('dir');
      else document.documentElement.dir = attribute;
      if (getComputedStyle(document.documentElement).direction !== computed) {
        throw new Error('The document writing direction did not return to its initial state');
      }
    }, initialDirection);
  }
}

export function assertForcedColorsSelectPresentation(observations, context) {
  for (const observation of observations) {
    const prefix = `${context} ${observation.selector}`;
    assert.equal(observation.present, true, `${prefix} select is present`);
    assert.equal(observation.appearance, 'auto', `${prefix} restores the native select appearance in forced colors`);
    assert.equal(observation.backgroundImage, 'none', `${prefix} yields the authored indicator to the native forced-color control`);
  }
}

async function assertArtifactAttribution(page, route) {
  const receipt = await page.evaluate(() => {
    const footer = document.querySelector("footer.artifact-attribution");
    const style = footer ? getComputedStyle(footer) : null;
    return {
      authorValues: [...document.querySelectorAll('meta[name="author"]')].map(element => element.content),
      licenseTargets: [...document.querySelectorAll('link[rel="license"]')].map(element => element.href),
      footerCount: document.querySelectorAll("footer.artifact-attribution").length,
      noticeCount: document.querySelectorAll("footer.artifact-attribution .artifact-attribution__notice").length,
      noticeText: footer?.querySelector(".artifact-attribution__notice")?.textContent.trim() || "",
      position: style?.position || "",
      visible: Boolean(footer && style?.display !== "none" && style?.visibility !== "hidden" && footer.getBoundingClientRect().height > 0),
      clientWidth: footer?.clientWidth || 0,
      scrollWidth: footer?.scrollWidth || 0
    };
  });

  assert.deepEqual(receipt.authorValues, [artifactAuthor], `${route} author metadata`);
  assert.deepEqual(receipt.licenseTargets, [artifactLicense], `${route} license relation`);
  assert.equal(receipt.footerCount, 1, `${route} attribution footer count`);
  assert.equal(receipt.noticeCount, 1, `${route} attribution notice count`);
  assert.equal(receipt.noticeText, artifactAttribution, `${route} attribution notice`);
  assert.equal(receipt.position, "static", `${route} attribution stays in document flow`);
  assert.equal(receipt.visible, true, `${route} attribution is visible`);
  assert.ok(receipt.scrollWidth <= receipt.clientWidth + 1, `${route} attribution contains its content`);
}

export async function openFresh(browser, origin, route, { captureClipboard = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  if (captureClipboard) {
    await context.addInitScript(() => {
      globalThis.__coreClipboard = "";
      Object.defineProperty(Navigator.prototype, "clipboard", {
        configurable: true,
        get: () => ({
          writeText: async text => {
            globalThis.__coreClipboard = String(text);
          }
        })
      });
    });
  }
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const telemetry = monitor(page);
  await page.goto(`${origin}/${route}`, { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle", { timeout: 4000 }).catch(() => {});
  await assertArtifactAttribution(page, route);
  return { context, page, telemetry };
}

export async function textJson(page, selector) {
  const content = await page.locator(selector).textContent();
  assert.ok(content?.trim(), `${selector} should expose JSON`);
  return JSON.parse(content);
}

export async function valueJson(page, selector) {
  const content = await page.locator(selector).inputValue();
  assert.ok(content?.trim(), `${selector} should expose JSON`);
  return JSON.parse(content);
}

export async function copiedJson(page, clickSelector) {
  await page.evaluate(() => {
    globalThis.__coreClipboard = "";
  });
  await page.locator(clickSelector).click();
  await page.waitForFunction(() => Boolean(globalThis.__coreClipboard));
  return JSON.parse(await page.evaluate(() => globalThis.__coreClipboard));
}
