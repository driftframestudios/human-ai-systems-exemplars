// Film the production Life Sciences sample with its real React controls.
// Start its sample server on loopback, then pass the Playwright Core entry and output directory.
// LIFE_URL=http://127.0.0.1:4613 node scripts/capture-life.mjs /path/to/playwright-core/index.mjs clips [plate|corridor|cohort]
import '../../../tools/node-runtime-admission.mjs';
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, rename, rm } from "node:fs/promises";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";

const [entry, output = "clips", group = "all"] = process.argv.slice(2);
if (!entry)
  throw new Error("Supply the installed Playwright Core entry module.");
const url = new URL(process.env.LIFE_URL || "http://127.0.0.1:4613");
if (!["localhost", "127.0.0.1"].includes(url.hostname))
  throw new Error("Use a local example server.");
const { chromium } = await import(pathToFileURL(resolve(entry)));
const browser = await chromium.launch({ channel: "chrome", headless: true });
const width = 1600,
  height = 900,
  fps = 25;
await mkdir(output, { recursive: true });
const ease = (x) => {
  const p = Math.max(0, Math.min(1, x));
  return p * p * (3 - 2 * p);
};
async function open(view) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  page.setDefaultTimeout(4500);
  await page.addInitScript(() => localStorage.setItem("sot:guide:v2", "hide"));
  // A same-origin matte keeps the output frame fixed while the real app viewport narrows.
  await page.route(url.origin + "/capture-stage", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<!doctype html><style>*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;background:#08101d}body{display:grid;place-items:center}iframe{border:0;display:block;width:100%;height:100%}</style><iframe title="Life Sciences sample" src="/"></iframe>',
    }),
  );
  await page.goto(url.origin + "/capture-stage");
  const f = page.frames().find((f) => f !== page.mainFrame());
  await f.locator("[data-corridor-camera]").waitFor({ state: "attached" });
  await f.locator("#initial-load").waitFor({ state: "detached" });
  if (view === "plate")
    await f.getByRole("button", { name: "plate", exact: true }).click();
  if (view === "cohort")
    await f
      .getByRole("button", { name: "Cohort Builder", exact: true })
      .click();
  await page.waitForTimeout(500);
  return { page, f, cdp: await page.context().newCDPSession(page) };
}
const press = (f, name) =>
  f
    .getByRole("button", { name, exact: typeof name === "string" })
    .first()
    .evaluate((b) => b.click());
async function range(f, label, val) {
  await f.getByRole("slider", { name: label }).evaluate((input, value) => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    ).set.call(input, String(value));
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }, val);
}
async function shot(scene, name, seconds, frame, crop) {
  const target = join(output, name + ".mp4"),
    temporary = join(output, "." + name + ".partial.mp4");
  const args = [
    "-loglevel",
    "error",
    "-y",
    "-f",
    "image2pipe",
    "-framerate",
    String(fps),
    "-vcodec",
    "mjpeg",
    "-i",
    "pipe:0",
    "-vf",
    "scale=1600:900:flags=lanczos",
    "-an",
    "-c:v",
    "libx264",
    "-preset",
    "veryfast",
    "-crf",
    "17",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    temporary,
  ];
  const encoder = spawn("ffmpeg", args, {
    stdio: ["pipe", "ignore", "inherit"],
  });
  const done = once(encoder, "close");
  try {
    for (let i = 0; i < fps * seconds; i++) {
      const start = Date.now();
      await frame(i, i / fps);
      const options = {
        format: "jpeg",
        quality: 94,
        fromSurface: true,
        optimizeForSpeed: true,
      };
      if (crop) options.clip = { ...crop, scale: 1 };
      const { data } = await scene.cdp.send("Page.captureScreenshot", options);
      if (!encoder.stdin.write(Buffer.from(data, "base64")))
        await once(encoder.stdin, "drain");
      const remaining = 1000 / fps - (Date.now() - start);
      if (remaining > 0) await new Promise((r) => setTimeout(r, remaining));
    }
    encoder.stdin.end();
    const [status] = await done;
    if (status !== 0) throw new Error("FFmpeg failed for " + name);
    await rename(temporary, target);
    console.log(name, seconds + "s");
  } catch (error) {
    encoder.stdin.destroy();
    encoder.kill();
    await rm(temporary, { force: true });
    throw error;
  }
}
async function resize(page, t) {
  const ratio = ease((t - 0.45) / 3.1);
  await page.locator("iframe").evaluate((box, r) => {
    box.style.width = Math.round(1600 - 1190 * r) + "px";
    box.style.height = Math.round(900 - 56 * r) + "px";
  }, ratio);
}
async function corridor() {
  const s = await open("corridor"),
    { page, f } = s;
  const camera = f.locator("[data-corridor-camera]");
  const crop = { x: 368, y: 250, width: 976, height: 549 };
  if (group !== "travel")
    await shot(
      s,
      "life-corridor-orbit",
      5,
      async (i, t) => {
        await range(f, "Corridor yaw", Math.round(-32 + 39 * ease(t / 4.8)));
        await range(f, "Corridor pitch", Math.round(56 - 14 * ease(t / 4.8)));
        if (i >= 40 && i <= 84)
          await f
            .locator('[data-guide-scene="corridor"]')
            .dispatchEvent("wheel", { deltaY: -5, bubbles: true });
      },
      crop,
    );
  if (group !== "travel") {
    await press(f, "reset");
    await page.waitForTimeout(850);
  }
  await press(f, "Isometric");
  await page.waitForTimeout(800);
  await press(f, "travel");
  // Enter near the center of the 2640 px span at 80 px per second.
  await page.waitForTimeout(16_000);
  const beforeTravel = await camera.getAttribute("style");
  await shot(s, "life-corridor-travel", 7, async () => {}, crop);
  const travel = await camera.getAttribute("style");
  if (travel === beforeTravel || !travel.includes("translateX("))
    throw new Error("Corridor travel did not engage.");
  if (group === "travel") {
    await page.close();
    return;
  }
  await press(f, "travel");
  await press(f, "reset");
  await page.waitForTimeout(700);
  await shot(s, "life-corridor-responsive", 6, async (i, t) => {
    if (t <= 4) await resize(page, t);
  });
  await f.getByRole("button", { name: "Explore", exact: true }).waitFor();
  await page.close();
}
async function plate() {
  const s = await open("plate"),
    { page, f } = s;
  const scene = f.locator("[data-plate-phase]");
  if (group === "plate-grid") {
    await gridResize(s);
    await page.close();
    return;
  }
  const start = await scene
    .locator('div[style*="preserve-3d"]')
    .first()
    .getAttribute("style");
  await page.mouse.move(850, 650);
  await page.mouse.down();
  await shot(
    s,
    "life-plate-orbit",
    6,
    async (i, t) => {
      // Start mid-movement and arc around the actual wells.
      await page.mouse.move(
        850 + (195 * t) / 6,
        650 - 57 * Math.sin((t / 6) * Math.PI),
      );
    },
    { x: 490, y: 320, width: 736, height: 414 },
  );
  await page.mouse.up();
  if (
    start ===
    (await scene
      .locator('div[style*="preserve-3d"]')
      .first()
      .getAttribute("style"))
  )
    throw new Error("The plate camera remained still.");
  await page.close();
  const grid = await open("plate");
  await gridResize(grid);
  await grid.page.close();
  const h = await open("plate");
  await shot(h, "life-plate-history", 8, async (i) => {
    if (i === 20) await press(h.f, /^C3 VUS reanalysis/);
    if (i === 110)
      await h.f
        .getByRole("tab", { name: "R1", exact: true })
        .first()
        .evaluate((b) => b.click());
  });
  const hscene = h.f.locator("[data-plate-phase]");
  if ((await hscene.getAttribute("data-plate-phase")) !== "locked")
    throw new Error("History did not open.");
  await h.page.close();
  await captureCompactHistory();
}
async function gridResize(s) {
  await shot(s, "life-plate-responsive", 6, async (i, t) => {
    if (t <= 4) await resize(s.page, t);
    if (i === 70 || i === 85) {
      const camera = s.f.locator(".mobile-plate-scene:visible");
      if (await camera.count())
        await camera.evaluate((e) =>
          e.scrollIntoView({ block: "center", behavior: "instant" }),
        );
    }
    if (i === 101) {
      await press(s.f, "Well board");
      await s.f
        .locator(".mobile-plate-board:visible")
        .evaluate((e) =>
          e.scrollIntoView({ block: "center", behavior: "instant" }),
        );
    }
  });
  await s.f.locator(".mobile-plate-well").first().waitFor();
}
async function captureCompactHistory() {
  const h = await open("plate");
  await press(h.f, /^C3 VUS reanalysis/);
  await h.page.waitForTimeout(1800);
  await historyResize(h);
  await h.page.close();
}
async function captureHistoryPackOnMobile() {
  const h = await open("plate");
  const compact = h.f.locator(".plate-scene-compact");
  await press(h.f, /^B4 Primary/);
  await h.f.locator('[data-plate-phase="locked"]').waitFor();
  let foldedFromMobile = false, mobileReady = false;
  await shot(h, "life-plate-encore-mobile-pack", 3.2, async (i, t) => {
    const ratio = ease(t / 1.17);
    if (i <= 30)
      await h.page.locator("iframe").evaluate((el, r) => {
        el.style.width = Math.round(1600 - 1190*r) + "px";
        el.style.height = Math.round(900 - 56*r) + "px";
      }, ratio);
    if (!mobileReady && Math.round(1600 - 1190*ratio) <= 1023) {
      // Let the compact scene enter history before including it in the film.
      await h.f.locator('.plate-scene-compact[data-plate-phase="locked"]').waitFor();
      mobileReady = true;
    }
    if (mobileReady && i <= 35)
      await h.f.locator(".mobile-plate-scene:visible").evaluate(el =>
        el.scrollIntoView({block:"center",behavior:"instant"}));
    if (i === 36) {
      if (await h.f.evaluate(()=>innerWidth) !== 410 || await compact.getAttribute("data-plate-phase") !== "locked")
        throw Error("B4 history must stay open as the plate enters the mobile view.");
      await compact.evaluate(el=>el.ownerDocument.defaultView.dispatchEvent(new KeyboardEvent("keydown",{key:"u"})));
      foldedFromMobile = true;
    }
  });
  if (!foldedFromMobile || await compact.getAttribute("data-plate-phase") !== "flat")
    throw Error("The mobile 3D plate must finish flat.");
  console.log("B4 stayed open on the 410px viewport and folded into its 3D plate.");
  await h.page.close();
}

async function historyResize(h) {
  await shot(h, "life-plate-history-responsive", 7, async (i, t) => {
    if (t <= 4) await resize(h.page, t);
    if (i === 73 || i === 92 || i === 109) {
      const scene = h.f.locator(".mobile-plate-scene:visible");
      if (await scene.count())
        await scene.evaluate((e) =>
          e.scrollIntoView({ block: "center", behavior: "instant" }),
        );
    }
  });
  if (
    (await h.f
      .locator(".plate-scene-compact")
      .getAttribute("data-plate-phase")) !== "locked"
  )
    throw new Error("The compact history did not open.");
}
async function cohort() {
  const s = await open("cohort"),
    { page, f } = s;
  const crop = { x: 390, y: 65, width: 1200, height: 675 };
  await shot(
    s,
    "life-cohort-presets",
    6,
    async (i) => {
      if (i === 32) await press(f, "Re-sequence candidates");
      if (i === 94) await press(f, "Governance holds");
    },
    crop,
  );
  await press(f, "Clear canvas");
  const n = f.getByRole("textbox", { name: "Rule name", exact: true });
  await n.fill("QC review");
  const titles = () =>
    f
      .locator('button[title^="Add "][title$="to the focused group"]')
      .evaluateAll((bs) => bs.map((b) => b.title));
  await press(f, "QC");
  const qc = (await titles()).find((v) => v.includes("Has QC flag true"));
  if (!qc) throw new Error("The QC predicate is missing.");
  await shot(
    s,
    "life-cohort-build",
    7,
    async (i) => {
      if (i === 25)
        await f.getByTitle(qc, { exact: true }).evaluate((b) => b.click());
      if (i === 57) await press(f, "Governance");
      if (i === 86) {
        const consent = (await titles()).find((v) => /consent active/i.test(v));
        if (!consent) throw new Error("Active consent predicate is missing.");
        await f.getByTitle(consent, { exact: true }).evaluate((b) => b.click());
      }
      if (i === 127) await press(f, "Save rule");
    },
    { x: 170, y: 65, width: 1424, height: 801 },
  );
  await f
    .getByRole("button", { name: "Open rule QC review", exact: true })
    .waitFor();
  await page.close();
}
try {
  if (["all", "plate", "plate-grid"].includes(group)) await plate();
  if (group === "plate-responsive-history") await captureCompactHistory();
  if (group === "plate-mobile-pack") await captureHistoryPackOnMobile();
  if (["all", "corridor", "travel"].includes(group)) await corridor();
  if (group === "all" || group === "cohort") await cohort();
} finally {
  await browser.close();
}
