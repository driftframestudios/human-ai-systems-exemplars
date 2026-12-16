// Replay local sample interactions against a frame-driven browser clock.
// node scripts/capture-life-encore.mjs /path/to/playwright-core/index.mjs clips corridor|plate
import '../../../tools/node-runtime-admission.mjs';
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, rename, rm } from "node:fs/promises";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";

const [entry, destination, group] = process.argv.slice(2);
if (
  !entry ||
  !destination ||
  ![
    "corridor",
    "plate",
    "hover",
    "pullback",
    "spring",
    "spring-themes",
    "pack",
    "history-options",
    "results",
    "themes",
    "guide",
  ].includes(group)
)
  throw Error("Supply Playwright Core, clip directory and corridor or plate.");
const { chromium } = await import(pathToFileURL(resolve(entry)));
const root = new URL(process.env.LIFE_URL || "http://127.0.0.1:4613");
if (!["127.0.0.1", "localhost"].includes(root.hostname))
  throw Error("Use a loopback fixture.");
await mkdir(destination, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({
  viewport: { width: 1600, height: 900 },
  deviceScaleFactor: 1.25,
});
const fps = 30;
const cdp = await page.context().newCDPSession(page);
const button = (name) =>
  page.getByRole("button", { name, exact: typeof name === "string" }).first();
const press = (name) => button(name).evaluate((el) => el.click());
const ease = (t) => {
  t = Math.min(1, Math.max(0, t));
  return t * t * (3 - 2 * t);
};
const pos = (a, b, t) => ({
  x: a.x + (b.x - a.x) * ease(t),
  y: a.y + (b.y - a.y) * ease(t),
});
let pointer = { x: 800, y: 275 };
async function mouse(next, buttons = 0) {
  pointer = next;
  await cdp.send("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    ...next,
    button: buttons === 1 ? "left" : buttons === 4 ? "middle" : "none",
    buttons,
  });
}
async function startDrag(button = "left") {
  await cdp.send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    ...pointer,
    button,
    buttons: button === "middle" ? 4 : 1,
    clickCount: 1,
  });
}
async function finishDrag(button = "left") {
  await cdp.send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    ...pointer,
    button,
    buttons: 0,
    clickCount: 1,
  });
}
async function wheel(deltaY) {
  await cdp.send("Input.dispatchMouseEvent", {
    type: "mouseWheel",
    ...pointer,
    deltaX: 0,
    deltaY,
  });
}
async function center(locator) {
  const rect = await locator.boundingBox();
  if (!rect) throw Error("Cannot frame an invisible control.");
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}
async function commit() {
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        const ch = new MessageChannel();
        ch.port1.onmessage = () => {
          ch.port1.close();
          ch.port2.close();
          resolve();
        };
        ch.port2.postMessage(null);
      }),
  );
}
async function advance(ms) {
  await page.clock.runFor(ms);
  await commit();
  // Motion uses rAF for camera values and Web Animations for DOM panels. Browser clocks for
  // Web Animations and JS differ in a frame-stepped capture. Align finite DOM effects to the same time.
  await page.evaluate(() => {
    const starts = (window.captureAnimationStarts ??= new WeakMap());
    const now = performance.now(),
      timeline = document.timeline.currentTime;
    for (const a of document.getAnimations()) {
      const end = a.effect?.getComputedTiming().endTime;
      if (
        !Number.isFinite(end) ||
        a.playState === "finished" ||
        typeof timeline !== "number"
      )
        continue;
      if (!starts.has(a))
        starts.set(
          a,
          now - Math.max(0, Math.min(end, Number(a.currentTime) || 0)),
        );
      const elapsed = Math.max(0, now - starts.get(a));
      if (elapsed >= end) a.finish();
      else a.startTime = timeline - elapsed;
    }
  });
  await commit();
}
async function capture(name, seconds, act, clip, track) {
  const partial = join(destination, "." + name + ".partial.mp4");
  const target = join(destination, name + ".mp4");
  const encoder = spawn(
    "ffmpeg",
    [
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
      "scale=1920:1080:flags=lanczos",
      "-an",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-crf",
      "16",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      partial,
    ],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  const closed = once(encoder, "close");
  const samples = [];
  try {
    for (let i = 0; i < Math.round(seconds * fps); i++) {
      await act(i, i / fps);
      await advance(
        Math.round(((i + 1) * 1000) / fps) - Math.round((i * 1000) / fps),
      );
      if (track) samples.push(await track());
      const options = {
        format: "jpeg",
        quality: 94,
        fromSurface: true,
        optimizeForSpeed: true,
      };
      if (clip)
        options.clip = {
          ...(typeof clip === "function" ? clip(i) : clip),
          scale: 1,
        };
      const { data } = await cdp.send("Page.captureScreenshot", options);
      if (!encoder.stdin.write(Buffer.from(data, "base64")))
        await once(encoder.stdin, "drain");
    }
    encoder.stdin.end();
    const [code] = await closed;
    if (code !== 0) throw Error("Video encoder exited with " + code);
    await rename(partial, target);
    console.log(
      "Ready",
      name,
      seconds + "s",
      samples.length ? new Set(samples).size + " distinct camera samples" : "",
    );
    return samples;
  } catch (err) {
    encoder.stdin.destroy();
    encoder.kill();
    await rm(partial, { force: true });
    throw err;
  }
}
async function cursor() {
  // Chrome's screenshot API excludes its system cursor. Mirror the real pointer location at its hot spot.
  await page.evaluate(() => {
    let p = document.createElement("div");
    p.setAttribute("aria-hidden", "true");
    p.style.cssText =
      "position:fixed;top:0;left:0;z-index:2147483647;pointer-events:none;transform:translate(-80px,-80px);width:17px;height:24px;filter:drop-shadow(0 1px 2px #070a11)";
    p.innerHTML =
      '<svg width="17" height="24" viewBox="0 0 17 24"><path d="M1 1 15 14.1 8.9 14.4 12.1 21 8.4 22.7 5.5 15.4 1.2 19.2Z" fill="white" stroke="#102035" stroke-width="1.25" stroke-linejoin="round"/></svg>';
    document.body.append(p);
    window.addEventListener(
      "pointermove",
      (ev) =>
        (p.style.transform =
          "translate(" + ev.clientX + "px," + ev.clientY + "px)"),
      true,
    );
  });
}
const clip = { x: 368, y: 248, width: 976, height: 549 };
async function corridor() {
  const camera = page.locator("[data-corridor-camera]");
  const matrix = () => camera.evaluate((el) => el.style.transform);
  const head = { x: 755, y: 510 };
  await mouse(head);
  await startDrag();
  // Clear the app's drag threshold before the first frame.
  await mouse({ x: head.x + 8, y: head.y }, 1);
  const yaw = await capture(
    "life-corridor-orbit-continuous",
    6,
    async (i, t) => {
      // A steady 0.6 CSS pixels per frame keeps a visible, continuous turn.
      await mouse(
        {
          x: head.x + 8 + i * 0.61,
          y: head.y + i * 0.17 + 2.1 * Math.sin(t * 0.7),
        },
        1,
      );
      if (i >= 40 && i < 120) await wheel(-1.5);
    },
    clip,
    matrix,
  );
  await finishDrag();
  if (new Set(yaw).size < yaw.length * 0.9)
    throw Error("Repeated orbit poses require review.");
  await press("reset");
  await advance(1600);
  await press("travel");
  await advance(16_000);
  const frames = await capture(
    "life-corridor-travel-continuous",
    7,
    async () => {},
    clip,
    matrix,
  );
  if (new Set(frames).size < frames.length * 0.9)
    throw Error("Travel did not move on each sampled frame.");
  console.log("Travel samples", frames[0], frames[frames.length - 1]);
}
async function captureHistoryOptions(scene) {
  async function activate(control, state) {
    const target = await center(control);
    await mouse(target);
    await startDrag();
    await finishDrag();
    await commit();
    if (await control.getAttribute(state) !== "true")
      throw Error("Expected active control: " + await control.innerText());
  }
  const radio = (group, name) => page.getByRole("radiogroup", {name:group, exact:true})
    .getByRole("radio",{name,exact:true});
  const multi = button(/^multi-result only/);
  const discState = () => scene.locator("[data-result-id]").evaluateAll(discs => discs.map(disc => ({
    depth: disc.parentElement.style.transform,
    opacity: disc.style.opacity,
    color: disc.style.background,
  })));
  const differs = (a, b, key) => a.length && a.some((value, index) => value[key] !== b[index]?.[key]);

  // Keep the first pair wide enough to show how the result stacks spread.
  const initial = await discState();
  let spaced;
  await capture("life-plate-encore-layout-choices", 2.6, async i => {
    if (i === 9) await activate(radio("History spacing","Over time"),"aria-checked");
    if (i === 40) spaced = await discState();
    if (i === 43) await activate(radio("Depth","Spacious"),"aria-checked");
  });
  if (!differs(initial, spaced, "depth") || !differs(spaced, await discState(), "depth"))
    throw Error("Spacing and depth must both change the result stacks.");

  // Land close to the selected well at a different angle for filter and lens.
  await press("Center sample");
  await advance(700);
  const angle = scene.getByText("Angle",{exact:true}).first();
  await angle.evaluate(el => el.click());
  await press("Rotate plate right");
  await angle.evaluate(el => el.click());
  await press("Zoom plate in");
  await advance(450);
  await mouse({x: 890,y: 300});
  const before = await discState();
  let filtered;
  await capture("life-plate-encore-reading-choices", 1.5, async i => {
    if (i === 5) await activate(multi,"aria-pressed");
    if (i === 18) filtered = await discState();
    if (i === 20) await activate(radio("Lens","Why"),"aria-checked");
  });
  if (!differs(before, filtered, "opacity") || !differs(filtered, await discState(), "color"))
    throw Error("The filter must dim single-result wells and the lens must recolor the discs.");
  console.log("Selected Over time, Spacious, multi-result only and Why.");
  console.log("Control positions", await Promise.all([
    radio("History spacing","Over time"), radio("Depth","Spacious"), multi, radio("Lens","Why"),
  ].map(control => control.boundingBox())));
}

async function plate() {
  await press("plate");
  await advance(700);
  await cursor();
  const scene = page.locator("[data-plate-phase]");
  const transform = () =>
    scene
      .locator('div[style*="preserve-3d"]')
      .first()
      .evaluate((el) => el.style.transform);
  const well = (idx) =>
    page.locator('[data-well-idx="' + idx + '"] > div').first();
  // Optical zoom uses the app's native wheel handling. The crop keeps native hover readings in frame.
  await mouse({ x: 855, y: 620 });
  await wheel(-150);
  await advance(200);
  const hit = async (indices) => {
    await advance(200);
    for (const idx of indices) {
      const point = await center(well(idx));
      const found = await page.evaluate(
        ({ point, idx }) => {
          for (const d of [0, 2, 5, 9, 13, 17, 22])
            for (const dx of [-d, 0, d])
              for (const dy of [-d, 0, d]) {
                const x = point.x + dx,
                  y = point.y + dy;
                if (
                  document
                    .elementFromPoint(x, y)
                    ?.closest("[data-well-idx]")
                    ?.getAttribute("data-well-idx") === String(idx)
                )
                  return { x, y };
              }
          return null;
        },
        { point, idx },
      );
      if (found) return found;
    }
    throw Error("No exposed well surface in the selected alternatives.");
  };
  const a = await hit([26, 25, 16, 40]),
    b = await hit([57, 56, 55]),
    c = await hit([15, 14, 13]);
  const hoverCard = scene
    .locator("div.pointer-events-none")
    .filter({ hasText: "click for detail" })
    .first();
  const start = { x: a.x - 75, y: a.y + 36 };
  const sightings = [];
  if (group === "plate" || group === "hover" || group === "pullback") {
    await capture(
      group === "pullback" ? "life-plate-encore-pullback" : "life-plate-encore-hover",
      group === "pullback" ? 8.2 : 7,
      async (i, t) => {
        const next =
          t < 1.0
            ? pos(start, a, t)
            : t < 2.25
              ? a
              : t < 3.35
                ? pos(a, b, (t - 2.25) / 1.1)
                : t < 4.52
                  ? b
                  : t < 5.65
                    ? pos(b, c, (t - 4.52) / 1.13)
                    : c;
        await mouse(next);
        if ([55, 124, 192].includes(i))
          sightings.push(
            (await hoverCard.innerText()).split("\n").slice(0, 2).join(" "),
          );
      },
      i => {
        const distance = group === "pullback" ? ease((i / fps - 1.15) / 6.5) : 0;
        const width = 820 + distance * 780;
        return {
          x: 475 * (1 - distance), y: 295 * (1 - distance),
          width, height: width * 9 / 16,
        };
      },
    );
    console.log("Native hover readings", sightings);
    if (new Set(sightings).size !== 3)
      throw Error("Capture needs three distinct native tooltip readings.");
    if (group === "hover" || group === "pullback") return;
  }
  // A second opening enters history from B4. This sample carries eight results.
  const open = button(/^B4 Primary/);
  const scenePose = [];
  const changingThemes = group === "spring-themes";
  if (group === "spring" || group === "plate" || changingThemes) {
    await mouse(c);
    await capture(
      changingThemes ? "life-plate-encore-spring-themes" : "life-plate-encore-spring",
      5,
      async (i) => {
        if (i === 24) await open.evaluate((el) => el.click());
        if (changingThemes) {
          const name = {24:"Light", 69:"High contrast", 114:"Dark"}[i];
          if (name) {
            const radio = page.getByRole("radio", {name, exact:true});
            await radio.evaluate(el => el.click());
            await commit();
            if (await radio.getAttribute("aria-checked") !== "true" && !await radio.isChecked())
              throw Error("Plate theme did not switch to " + name);
            console.log("Plate theme", i, name);
          }
        }
      },
      (i) => {
        const progress = ease((i - 24) / 32);
        return {
          x: 475 + 2 * progress,
          y: 295 - 143 * progress,
          width: 820,
          height: 461.25,
        };
      },
      async () => {
        const sample = await transform();
        scenePose.push(sample);
        return sample;
      },
    );
    console.log(
      "Spring first changed pose",
      scenePose.findIndex((x) => x !== scenePose[23]),
    );
    if (group === "spring" || changingThemes) return;
  } else {
    await open.evaluate((el) => el.click());
    await advance(4400);
  }
  if ((await scene.getAttribute("data-plate-phase")) !== "locked")
    throw Error("History failed to spring open.");
  if (group === "history-options") {
    await captureHistoryOptions(scene);
    return;
  }
  if (group === "pack") {
    await mouse({x: 838, y: 284});
    await capture("life-plate-encore-pack", 3, async i => {
      if (i === 8) await page.keyboard.press("u");
    }, i => {
      const progress = ease((i - 8) / 35);
      return {
        x: 440 + 18 * progress, y: 140 + 111 * progress,
        width: 930, height: 523.125,
      };
    });
    if (await scene.getAttribute("data-plate-phase") !== "flat")
      throw Error("The plate must finish in its regular flat overview.");
    console.log("History returned to the regular plate.");
    return;
  }
  const labels = await page
    .getByRole("tab")
    .evaluateAll((ts) =>
      ts
        .filter((t) => t.getBoundingClientRect().width > 0)
        .map((t) => t.innerText.trim()),
    );
  console.log("B4 result labels", labels);
  if (labels.length < 3)
    throw Error("B4 history should contain multiple actual result tabs.");
  const first = page.getByRole("tab", { name: labels[0], exact: true }).first();
  const second = page
    .getByRole("tab", { name: labels[2], exact: true })
    .first();
  const checked = [];
  if (group === "plate" || group === "results") {
    await capture("life-plate-encore-results", 8, async (i) => {
      if (i === 14) {
        await mouse(await center(first));
        await first.evaluate((el) => el.click());
      }
      if (i === 52) {
        await mouse(await center(second));
        await second.evaluate((el) => el.click());
      }
      if (i === 24 || i === 64)
        checked.push(
          await page.getByRole("tab", { selected: true }).first().innerText(),
        );
      if (i === 88) await mouse({ x: 865, y: 338 });
      if (i >= 92 && i < 145) await wheel(-4.3);
      if (i === 148) {
        await mouse({ x: 806, y: 301 });
        await startDrag("middle");
      }
      if (i >= 149 && i <= 209)
        await mouse({ x: 806 + (i - 148) * 1.4, y: 301 - (i - 148) * 0.31 }, 4);
      if (i === 210) await finishDrag("middle");
    });
    console.log("Selected results", checked);
    if (new Set(checked).size !== 2)
      throw Error("Result selection did not change.");
    if (group === "results") return;
  }
  const modes = ["Light", "High contrast", "Dark"];
  const selected = [];
  await capture("life-plate-encore-themes", 7, async (i) => {
    const k = [18, 86, 149].indexOf(i);
    if (k < 0) return;
    const radio = page.getByRole("radio", { name: modes[k], exact: true });
    await mouse(await center(radio));
    await startDrag();
    await finishDrag();
    if (
      (await radio.getAttribute("aria-checked")) === "true" ||
      (await radio.isChecked())
    )
      selected.push(modes[k]);
  });
  if (selected.length !== 3)
    throw Error("Native appearance settings failed to change.");
  console.log("Verified themes", selected);
}
async function guide() {
  await press("Guide");
  await advance(180);
  const rail = page.getByRole("region", { name: "Follow a sample guide" });
  const counts = await capture(
    "life-guide-intake-to-lanes",
    8,
    async (i) => {
      if (i === 12) await press(/Where does a sample go/);
      if (i === 85 || i === 160)
        await rail
          .getByRole("button", { name: "Next", exact: true })
          .evaluate((b) => b.click());
      if (i === 64 || i === 130 || i === 215)
        console.log(
          "Guide",
          await rail.getAttribute("data-beat"),
          await rail.getAttribute("data-readiness"),
        );
    },
    clip,
    () =>
      page
        .locator("[data-corridor-camera]")
        .evaluate((el) => el.style.transform),
  );
  if (!counts.some((x) => x.includes("rotateX(0deg)")))
    throw Error("The Guide must reach its overhead view.");
}
try {
  const start = new Date("2026-11-17T10:00:00Z");
  await page.clock.install({ time: start });
  await page.addInitScript(() => localStorage.setItem("sot:guide:v2", "hide"));
  await page.goto(root.href);
  await page.locator("[data-corridor-camera]").waitFor({ state: "attached" });
  await page.locator("#initial-load").waitFor({ state: "detached" });
  await page.clock.pauseAt(new Date(start.getTime() + 60_000));
  if (group === "guide") await guide();
  else if (group === "corridor") await corridor();
  else await plate();
} finally {
  await browser.close();
}
