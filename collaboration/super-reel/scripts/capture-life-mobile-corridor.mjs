// Film one mobile touch sequence and compose both aspect ratios from the same frames.
// node scripts/capture-life-mobile-corridor.mjs /path/to/playwright-core/index.mjs clips
import '../../../tools/node-runtime-admission.mjs';
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, rename } from "node:fs/promises";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";

const [moduleEntry, directory, shot = "orbit"] = process.argv.slice(2);
if (!moduleEntry || !directory || !["orbit", "records", "clusters"].includes(shot))
  throw Error("Supply Playwright Core, the clip directory, and orbit, records, or clusters.");
const { chromium } = await import(pathToFileURL(resolve(moduleEntry)));
const root = new URL(process.env.LIFE_URL || "http://127.0.0.1:4613");
if (!["localhost", "127.0.0.1"].includes(root.hostname))
  throw Error("Use a local fixture.");
const browser = await chromium.launch({ channel: "chrome", headless: true });
const width = 390,
  height = 844,
  density = 3,
  fps = 30;
const page = await browser.newPage({
  viewport: { width, height },
  deviceScaleFactor: density,
  isMobile: true,
  hasTouch: true,
});
const client = await page.context().newCDPSession(page);
page.setDefaultTimeout(6000);
const button = (name) =>
  page.getByRole("button", { name, exact: true }).first();
const stage = page.locator(".mobile-corridor-canvas");
const camera = page.locator("[data-corridor-camera]");
const smooth = (x) => {
  x = Math.min(1, Math.max(0, x));
  return x * x * (3 - 2 * x);
};
const point = (id, x, y) => ({ id, x, y, radiusX: 4, radiusY: 4, force: 1 });
const touch = (type, touchPoints) =>
  client.send("Input.dispatchTouchEvent", { type, touchPoints });
const base = "life-corridor-mobile-" + shot;
const orbitFrames = 180;
const recordFrames = 60;
const outputs = [base, base + "-portrait"].map((name) =>
  join(directory, name + ".mp4"),
);
const temporary = outputs.map((p) => p.replace(".mp4", ".partial.mp4"));
await mkdir(directory, { recursive: true });
let encoder;
try {
  const epoch = new Date("2026-11-17T10:00:00Z");
  await page.clock.install({ time: epoch });
  await page.addInitScript(() => localStorage.setItem("sot:guide:v2", "hide"));
  await page.goto(root.href);
  await page.locator("#initial-load").waitFor({ state: "detached" });
  await button("Explore").click();
  await button("All lanes").click();
  await button("Show corridor").click();
  await button("Orbit").click();
  await button("Zoom into corridor").click();
  // Position the same phone surface in both edits, including its Orbit and zoom buttons.
  await stage.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  const detailPanel = page.getByRole("dialog");
  const intake = camera.getByText("Sample Intake", {exact:true});
  const intakePoint = () => intake.evaluate(el => {
    const rect = el.getBoundingClientRect();
    const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
    if (!el.contains(document.elementFromPoint(x, y))) throw Error("The Sample Intake card is covered.");
    return {x, y};
  });
  if (shot === "records") {
    // Warm the record module so the brief edit shows the record itself.
    const {x, y} = await intakePoint();
    await page.touchscreen.tap(x, y);
    await detailPanel.getByRole("heading", {name:"Sample Intake",exact:true}).waitFor();
    await detailPanel.getByRole("button", {name:"Close step details",exact:true}).tap();
    await detailPanel.waitFor({state:"hidden"});
  }
  await page.clock.pauseAt(new Date(epoch.getTime() + 60000));
  const bounds = await stage.boundingBox();
  const controls = await page.locator(".mobile-corridor-camera").boundingBox();
  const lanes = await page.locator(".mobile-corridor-canvas-label").innerText();
  if (
    !lanes.includes("ALL LANES") ||
    !lanes.includes("11 VISIBLE") ||
    (await button("Orbit").getAttribute("aria-pressed")) !== "true"
  )
    throw Error(
      "The mobile view must show the multi-lane projection in Orbit mode.",
    );
  console.log("Scene", bounds, "controls", controls, lanes);
  // Portrait spans the canvas and the actual control strip at their native width.
  const portraitTop = Math.round(
    Math.min(bounds.y - 16, controls.y + controls.height - 487.5 + 5),
  );
  // Wide composition gives the full phone its own column alongside a scene detail.
  const stageTop = Math.round((bounds.y + 22) * density);
  const stageRow = await page.locator(".mobile-corridor-stages").boundingBox();
  const graph = {
    orbit:
      "[0:v]split=3[phone][scene][portrait];" +
      "[phone]scale=488:1056,pad=516:1080:14:12:color=0x0A1120[phoneview];" +
      "[scene]crop=1170:900:0:" + stageTop + ",scale=1404:1080[large];" +
      "[phoneview][large]hstack=inputs=2,setsar=1[wide];" +
      "[portrait]crop=1170:1462:0:" + Math.max(0, portraitTop * density) +
      ",scale=1080:1350,setsar=1[tall]",
    records:
      "[0:v]split=2[phone][focus];" +
      "[phone]scale=488:1056,pad=516:1080:14:12:color=0x0A1120[phoneview];" +
      "[focus]crop=1170:1650:0:870,split=2[detail][portrait];" +
      "[detail]scale=766:1080,pad=1404:1080:(ow-iw)/2:0:color=0x0A1120[large];" +
      "[phoneview][large]hstack=inputs=2,setsar=1[wide];" +
      "[portrait]scale=958:1350,pad=1080:1350:61:0:color=0x0A1120,setsar=1[tall]",
    clusters:
      "[0:v]split=3[phone][filters][scene];" +
      "[phone]scale=488:1056,pad=516:1080:14:12:color=0x0A1120[phoneview];" +
      "[filters]crop=1170:153:0:" + Math.floor((stageRow.y-4)*density) +
      ",scale=1080:142[strip];" +
      "[scene]crop=1170:1308:0:" + Math.floor((bounds.y-5)*density) +
      ",scale=1080:1208[model];" +
      "[strip][model]vstack=inputs=2,split=2[portrait][detail];" +
      "[portrait]setsar=1[tall];" +
      "[detail]scale=864:1080,pad=1404:1080:(ow-iw)/2:0:color=0x0A1120[large];" +
      "[phoneview][large]hstack=inputs=2,setsar=1[wide]",
  }[shot];
  const common = [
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
  ];
  encoder = spawn(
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
      "-filter_complex",
      graph,
      "-map",
      "[wide]",
      ...common,
      temporary[0],
      "-map",
      "[tall]",
      ...common,
      temporary[1],
    ],
    { stdio: ["pipe", "ignore", "inherit"] },
  );
  const done = once(encoder, "close");
  const poses = [],
    touchX = width * 0.5,
    touchY = bounds.y + bounds.height * 0.49;
  const details = page.getByRole("dialog");
  const recordTitle = details.getByRole("heading", { level: 2 });
  const titles = [];
  const clusterSizes = [];
  const clusterBeats = new Map([[30, "Wet lab"], [75, "Dry lab"], [120, "Interpretation"], [165, "Interpretation"]]);
  let cueUntil = 0;
  async function tapCue(target, frame) {
    await page.evaluate(({ x, y }) => {
      document.querySelector("[data-capture-tap]")?.remove();
      const ring = document.createElement("div");
      ring.setAttribute("data-capture-tap", "");
      ring.setAttribute("aria-hidden", "true");
      ring.style.cssText = `position:fixed;left:${x-11}px;top:${y-11}px;width:22px;height:22px;border:2px solid white;border-radius:50%;box-shadow:0 0 0 2px #117770;pointer-events:none;z-index:9999`;
      (document.querySelector(".mobile-corridor-detail[open]") || document.body).append(ring);
    }, target);
    cueUntil = frame + 6;
  }

  for (let i = 0; i < (shot === "records" ? recordFrames : orbitFrames); i++) {
    if (i === cueUntil) await page.locator("[data-capture-tap]").evaluateAll(nodes => nodes.forEach(node => node.remove()));
    if (shot === "records") {
      if (i === 2) await touch("touchStart", [point(1, 233, touchY)]);
      if (i > 2 && i < 10)
        await touch("touchMove", [point(1, 233 - 33*smooth((i-2)/7), touchY)]);
      if (i === 10) await touch("touchEnd", []);
      if (i === 22) {
        const target = await intakePoint();
        await tapCue(target,i);
        await page.touchscreen.tap(target.x,target.y);
      }
      if (i === 35 || i === 47) {
        const next = details.getByRole("button", {name:"Next step",exact:true});
        const box = await next.boundingBox();
        if (!box) throw Error("The Corridor record did not open.");
        const target = { x:box.x+box.width/2, y:Math.min(height-20,box.y+box.height/2) };
        await tapCue(target,i);
        await page.touchscreen.tap(target.x,target.y);
      }
      if ([32,44,58].includes(i)) titles.push(await recordTitle.innerText());
    } else {
      if (i === 3) await touch("touchStart", [point(1, 248, touchY + 16)]);
      if (i >= 4 && i <= 87) {
        const r = smooth((i - 3) / 84);
        await touch("touchMove", [point(1, 248 - 143 * r, touchY + 16 - 34 * r)]);
      }
      if (i === 88) await touch("touchEnd", []);
      if (i === 94)
        await touch("touchStart", [point(2, touchX - 32, touchY), point(3, touchX + 32, touchY)]);
      if (i >= 95 && i <= 166) {
        const radius = 32 + 21 * smooth((i - 94) / 72);
        await touch("touchMove", [point(2, touchX - radius, touchY), point(3, touchX + radius, touchY)]);
      }
      if (i === 167) await touch("touchEnd", []);
      if (shot === "clusters" && clusterBeats.has(i)) {
        const stage = button(clusterBeats.get(i));
        const box = await stage.boundingBox();
        await tapCue({x:box.x+box.width/2,y:box.y+box.height/2},i);
        // Dispatch the stage control independently so the camera can finish its active gesture.
        await stage.evaluate(el => el.click());
      }
      if (shot === "clusters" && clusterBeats.has(i-3))
        clusterSizes.push(await page.locator(".mobile-corridor-canvas-label").innerText());
    }
    await page.clock.runFor(
      Math.round(((i + 1) * 1000) / fps) - Math.round((i * 1000) / fps),
    );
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
    poses.push(await camera.evaluate((el) => el.style.transform));
    const { data } = await client.send("Page.captureScreenshot", {
      format: "jpeg",
      quality: 94,
      fromSurface: true,
      optimizeForSpeed: true,
      clip: { x: 0, y: 0, width, height, scale: density },
    });
    if (encoder.exitCode !== null)
      throw Error("The video encoder stopped before capture finished.");
    if (!encoder.stdin.write(Buffer.from(data, "base64")))
      await Promise.race([
        once(encoder.stdin, "drain"),
        done.then(() => {
          throw Error("The video encoder closed early.");
        }),
      ]);
  }
  encoder.stdin.end();
  if ((await done)[0] !== 0) throw Error("Video encoding failed.");
  const pose = (time, key) =>
    Number(poses[time].match(new RegExp(key + "\\(([-.\\d]+)"))[1]);
  if (shot === "records") {
    if (titles[0] !== "Sample Intake" || new Set(titles).size !== 3)
      throw Error("The viewer must see Sample Intake and two distinct next records.");
    console.log("Opened", titles);
  } else {
    console.log("Lane counts", clusterSizes, "camera", [0, 88, 98, 118, 125, 162, 167].map(index => poses[index]));
    const turn = Math.abs(pose(88, "rotateZ") - pose(0, "rotateZ"));
    // A cluster refits the scene. Sample its pinch within the same cluster.
    const pinch = shot === "clusters"
      ? pose(162, "scale") / pose(125, "scale")
      : pose(167, "scale") / pose(88, "scale");
    if (turn < 20 || pinch < (shot === "clusters" ? 1.1 : 1.35))
      throw Error("Verify the native orbit and pinch before releasing this shot.");
    if (shot === "clusters" &&
        (clusterSizes.length !== 4 || clusterSizes.slice(0,3).some(size => size === lanes) ||
         clusterSizes[3] !== lanes || new Set(clusterSizes.slice(0,3)).size < 2))
      throw Error("Confirm that the stage filters change the visible lanes and return to all lanes.");
  }
  for (let i = 0; i < outputs.length; i++)
    await rename(temporary[i], outputs[i]);
} finally {
  encoder?.stdin.destroy();
  if (encoder?.exitCode == null) encoder?.kill();
  await browser.close();
}
