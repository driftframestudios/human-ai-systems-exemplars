import "../../../tools/node-runtime-admission.mjs";

import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const [directory, job] = process.argv.slice(2);
const { width, height, scenes } = JSON.parse(job);
const maps = { branch: "#impact-map", axonometric: "#axonometric-map", narrative: "#narrative-map" };

const browser = await chromium.launch({ executablePath: process.env.IMPACT_CHROME || undefined });
try {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(12000);
  for (const [name, { view, variant, frame, pattern }] of Object.entries(scenes)) {
    try {
      await page.goto(pathToFileURL(join(directory, name + ".html")).href);
      await page.waitForFunction(({ view, variant, frame, pattern, map }) => {
        const state = document.documentElement.dataset;
        if (state.movieReady !== "true" || state.mapView !== view || state.variant !== variant) return false;
        const selected = document.querySelector('[data-narrative-frame][aria-current="step"]');
        if (view === "narrative" && selected?.dataset.narrativeFrame !== String(frame)) return false;
        const pressed = document.querySelector('[data-pattern][aria-pressed="true"]');
        if (pattern && (pressed?.dataset.pattern ?? "none") !== pattern) return false;
        const svg = document.querySelector(map);
        if (!svg?.getClientRects().length || !svg.querySelector("text")) return false;
        return document.fonts.status === "loaded";
      }, { view, variant, frame, pattern, map: maps[view] });
      await page.screenshot({ path: join(directory, name + ".png") });
    } catch (cause) {
      throw new Error("Capture failed for " + name + ". Check the " + variant + " " + view +
        " scene and fonts, then rerun the movie command.", { cause });
    }
  }
} finally {
  await browser.close();
}
