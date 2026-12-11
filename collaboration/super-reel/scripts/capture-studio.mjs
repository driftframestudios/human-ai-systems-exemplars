// Run with the repository's Node and Playwright, with a local repository server at STUDIO_ORIGIN.
import '../../../tools/node-runtime-admission.mjs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';
import { createNativeAboutFixture } from '../../../tests/native-investment-studio/browser-fixture.mjs';

const origin = process.env.STUDIO_ORIGIN || 'http://127.0.0.1:4620';
const repo = resolve(import.meta.dirname, '../../..');
const route = '/context-canvas-project-surface/context-canvas/index.html';
const output = resolve(import.meta.dirname, '../clips');
const size = { width: 1440, height: 810 };
const shots = new Set(process.argv.slice(2));
const include = name => !shots.size || shots.has(name);
const source = createNativeAboutFixture(await readFile(join(repo, route), 'utf8'));
const temporary = await mkdtemp(join(tmpdir(), 'studio-shots-'));
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: size, reducedMotion: 'no-preference' });
  page.setDefaultTimeout(6000);
  await page.route('**/*', routeRequest => {
    const url = new URL(routeRequest.request().url());
    if (url.origin !== origin) return routeRequest.abort();
    if (url.pathname === route) return routeRequest.fulfill({ body: source, contentType: 'text/html' });
    // The empty projection stage lets the browser reflow the same live Studio while the movie stays 16:9.
    if (url.pathname === '/studio-reel-stage') return routeRequest.fulfill({ contentType: 'text/html',
      body: '<!doctype html><style>*{box-sizing:border-box}body{margin:0;background:#111e28;display:flex;justify-content:center}iframe{border:0;width:100vw;height:100vh}</style><iframe title="Investment Studio" src="'+route+'"></iframe>' });
    return routeRequest.continue();
  });
  await page.goto(origin + '/studio-reel-stage');
  const studio = page.frames().find(frame => frame.url().endsWith(route));
  await studio.locator('[data-native-ready="true"]').waitFor();
  await studio.evaluate(() => document.fonts.ready);
  const chapter = key => studio.locator('[data-native-chapter="'+key+'"]').click();
  const pause = duration => page.waitForTimeout(duration);
  const point = (selector, inset = 28, behavior = 'instant') => studio.locator(selector).first().evaluate((element, { inset, behavior }) => {
    scrollTo({ top: scrollY + element.getBoundingClientRect().top - inset, behavior });
  }, { inset, behavior });
  async function capture(key, action, { recordingSize = size, filter = null } = {}) {
    await pause(450);
    const file = join(temporary, key + '.webm');
    await page.screencast.start({ path: file, size: recordingSize, quality: 95 });
    try { await pause(700); await action(); await pause(1200); }
    finally { await page.screencast.stop(); }
    const target = join(output, 'studio-' + key + '.mp4');
    const result = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', file, ...(filter ? ['-filter_complex', filter, '-map', '[cut]'] : []), '-an',
      '-c:v', 'libx264', '-preset', 'fast', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', target], {stdio:'inherit'});
    assert.equal(result.status, 0, 'FFmpeg encodes ' + key);
    console.log(target);
  }
  if (include('teams')) {
    await chapter('coordination');
    const deck = '.studio-arrangement-deck';
    await point(deck);
    await capture('teams', async () => {
      for (const key of ['guild','matrix','shared-service']) {
        const button = studio.locator(deck+' [data-reel-choice="'+key+'"]');
        await button.click();
        assert.equal(await button.getAttribute('aria-pressed'), 'true');
        await pause(950);
      }
    });
  }
  if (include('dependent-reels')) {
    await chapter('change');
    const lens = studio.locator('[data-change-lens-wheel] [data-reel-choice="people@1.0.0"]');
    const framework = studio.locator('[data-change-framework-wheel] [data-reel-choice="adkar@1.0.0"]');
    await point('[data-change-lens-wheel]');
    await capture('dependent-reels', async () => {
      await lens.click();
      assert.equal(await framework.getAttribute('aria-pressed'), 'true');
      await pause(850);
      await point('[data-change-mixer]', 120, 'smooth'); await pause(800);
      const slider = studio.getByRole('slider', {name:'Knowledge emphasis',exact:true});
      await slider.focus(); await page.keyboard.press('End');
      assert.equal(await slider.inputValue(),'25');
    });
  }
  if (include('investment')) {
    await chapter('investment');
    const domain = '.investment-study__domain';
    await point(domain, 32);
    await capture('investment', async () => {
      const customer = studio.locator(domain).getByRole('button',{name:'Domain: Customer',exact:true});
      await customer.click(); assert.equal(await customer.getAttribute('aria-pressed'),'true');
      await pause(1050);
      const operations = studio.locator(domain).getByRole('button',{name:'Domain: Operations',exact:true});
      await operations.click(); assert.equal(await operations.getAttribute('aria-pressed'),'true');
      await pause(950);
      await studio.locator(domain).getByRole('button',{name:'Domain: Commercial',exact:true}).click();
    });
  }
  if (include('investment-internal')) {
    await chapter('investment');
    const reel = studio.locator('.investment-study__domain');
    await reel.getByRole('button', {name:'Domain: Customer',exact:true}).click();
    await point('.investment-study__domain',80);
    await capture('investment-internal', async () => {
      const internal = reel.getByRole('button',{name:'Domain: Internal',exact:true});
      await internal.click();
      assert.equal(await internal.getAttribute('aria-pressed'),'true');
      assert.equal(await studio.locator('.investment-domain__portrait figcaption').textContent(),'Budget allocation · USD');
      assert.equal(await studio.locator('.investment-domain__values [data-sector="1"] dd').textContent(),'$1,000');
      await pause(1400);
    });
  }
  if (include('investment-rose') || include('investment-rose-portrait')) {
    await chapter('investment');
    await studio.locator('.investment-study__domain').getByRole('button', {name:'Domain: Internal',exact:true}).click();
    const recordingSize = {width:2880, height:1620};
    await page.setViewportSize(recordingSize);
    await page.locator('iframe').evaluate(frame => {
      frame.style.cssText = 'flex:none;width:1440px;height:810px;transform:scale(2);transform-origin:50% 0';
    });
    const portrait = studio.locator('.investment-domain__portrait');
    const slider = studio.locator('[data-investment-editor] input[id$="-reserve"]');
    await point('.investment-domain__portrait', 100);
    await pause(1000);
    await slider.evaluate(el => el.focus({preventScroll:true}));
    // Both panels sample the same browser frame. Match the native rose legend with its live fader and readout.
    const chartBox = await portrait.boundingBox();
    const labelBox = await slider.locator('..').locator('label').boundingBox();
    const explanationBox = await slider.locator('..').locator('small,p').first().boundingBox();
    const controlBox = await slider.locator('..').boundingBox();
    const even = value => 2 * Math.floor(value / 2);
    const crop = (x,y,width,height) => 'crop='+[width,height,x,y].map(even).join(':');
    const left = crop(controlBox.x, labelBox.y-22, controlBox.width, explanationBox.y+explanationBox.height-labelBox.y+44);
    const right = crop(chartBox.x - 14, chartBox.y - 20, chartBox.width + 28, chartBox.height + 40);
    const filter = '[0:v]split=2[a][b];[a]'+left+',scale=430:-2:flags=lanczos,pad=482:810:(ow-iw)/2:(oh-ih)/2:color=0x111e28[l];'+
      '[b]'+right+',scale=920:-2:flags=lanczos,pad=958:810:(ow-iw)/2:(oh-ih)/2:color=0x111e28[r];[l][r]hstack=2,setsar=1[cut]';
    const read = async () => ({
      percent: Number(await slider.inputValue()),
      title: await portrait.locator('path[data-sector="1"] title').textContent(),
      path: await portrait.locator('path[data-sector="1"]').getAttribute('d'),
      reserve: await portrait.locator('dl [data-sector="1"] dd').textContent(),
      available: await portrait.locator('dl [data-sector="3"] dd').textContent()
    });
    const before = await read();
    assert.deepEqual([before.percent,before.reserve],[10,'$1,000']);
    const portraitFilter = '[0:v]split=2[a][b];[a]'+left+',scale=706:-2:flags=lanczos,pad=1080:640:(ow-iw)/2:(oh-ih)/2:color=0x111e28[top];'+
      '[b]'+right+',scale=1020:-2:flags=lanczos,pad=1080:710:(ow-iw)/2:(oh-ih)/2:color=0x111e28[bottom];[top][bottom]vstack=2,setsar=1[cut]';
    for (const [shot,composition] of [['investment-rose',filter],['investment-rose-portrait',portraitFilter]]) {
      if (!include(shot)) continue;
      await capture(shot, async () => {
      for (let step=0; step<8; step++) { await page.keyboard.press('ArrowRight'); await pause(190); }
      const peak = await read();
      assert.deepEqual([peak.percent,peak.reserve],[50,'$5,000']);
      assert.notEqual(peak.path,before.path);
      assert.notEqual(peak.available,before.available);
      assert.match(peak.title,/Reserve: \$5,000/);
      await pause(1400);
      for (let step=0; step<8; step++) { await page.keyboard.press('ArrowLeft'); await pause(195); }
      assert.deepEqual(await read(),before, 'The sector, reserve and unassigned amount return to their opening state.');
      }, {recordingSize,filter:composition});
    }
    await page.locator('iframe').evaluate(frame => frame.removeAttribute('style'));
    await page.setViewportSize(size);
  }
  if (include('rack-dials')) {
    await chapter('investment');
    await studio.locator('.investment-study__domain').getByRole('button',{name:'Domain: Internal',exact:true}).click();
    const money = studio.locator('.study-money').filter({hasText:'Budget to compare'}).first();
    await money.scrollIntoViewIfNeeded();
    await pause(600);
    const box = await money.boundingBox();
    const width = Math.min(1440, Math.round((box.width+30)/2)*2);
    const height = Math.min(810, Math.round((box.height+28)/2)*2);
    const x = Math.max(0,Math.min(1440-width,Math.floor((box.x-15)/2)*2));
    const y = Math.max(0,Math.min(810-height,Math.floor((box.y-14)/2)*2));
    const filter = '[0:v]crop='+[width,height,x,y].join(':')+',scale=1400:754:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos,pad=1440:810:(ow-iw)/2:(oh-ih)/2:color=0x111e28,setsar=1[cut]';
    async function turn(dial, degrees) {
      const rect = await dial.boundingBox();
      const cx = rect.x+rect.width/2, cy = rect.y+rect.height/2, r = rect.width*.33;
      await page.mouse.move(cx,cy-r); await page.mouse.down();
      try {
        for (let tick=1;tick<=24;tick++) {
          const angle = degrees*tick/24*Math.PI/180;
          await page.mouse.move(cx+Math.sin(angle)*r,cy-Math.cos(angle)*r);
          await pause(48);
        }
      } finally { await page.mouse.up(); }
    }
    await capture('rack-dials',async () => {
      assert.equal(await money.locator('output').textContent(),'$10,000.00');
      await turn(money.locator('[data-focus-key$="-coarse"]'),154);
      assert.equal(await money.locator('output').textContent(),'$15,000.00');
      await pause(620);
      await turn(money.locator('[data-focus-key$="-fine"]'),-94);
      assert.equal(await money.locator('output').textContent(),'$14,700.00');
    },{filter});
  }
  if (include('add-track')) {
    await chapter('coordination');
    await studio.locator('[data-studio-all-plans]').click();
    const table = '.native-cadence__track-table';
    await point(table, 70);
    const add = studio.locator('[data-cadence-key="new-session:period-2:1"]');
    const trackNames = studio.locator(table+' .native-cadence__track-name');
    await capture('add-track', async () => {
      const before = await trackNames.allTextContents();
      await add.click();
      const after = await trackNames.allTextContents();
      const names = after.filter(name=>!before.includes(name));
      assert.deepEqual(names,['New session 1']);
      const cassette = studio.locator('[data-studio-plan-id]').filter({hasText:names[0]});
      const id = await cassette.getAttribute('data-studio-plan-id');
      const row = studio.locator(table+' tr').filter({has:studio.locator('[data-cadence-key="track-work:'+id+'"]')});
      const firstPad = row.locator('[data-cadence-key="pad:'+id+':0"]');
      assert.equal(await firstPad.count(),1);
      await pause(900);
      const nextSlot = row.locator('[data-cadence-key="add-occurrence:'+id+':period-3:1"]');
      await nextSlot.click();
      assert.equal(await row.locator('[data-cadence-key="pad:'+id+':1"]').count(),1);
      assert.match(await cassette.textContent(),/30 min · 2 sessions/);
    });
  }
  if (include('tape-closeup')) {
    await chapter('coordination');
    // A 2× editorial close-up of the real 390px shelf retains the native cassette tilt on selection.
    await page.locator('iframe').evaluate(frame => {
      frame.style.width = '390px'; frame.style.height = '405px';
      frame.style.transform = 'scale(2)'; frame.style.transformOrigin = '50% 0';
    });
    await point('.studio-tape-library', 60);
    const tape = id => studio.locator('[data-studio-plan-id="'+id+'"]');
    await capture('tape-closeup', async () => {
      for (const key of ['review','research','pairing','rehearsal']) {
        await tape(key).click();
        assert.equal(await tape(key).getAttribute('aria-pressed'),'true');
        await pause(600);
      }
    });
    await page.locator('iframe').evaluate(frame => frame.removeAttribute('style'));
  }
  if (include('tapes-responsive')) {
    await chapter('coordination');
    await studio.locator('[data-studio-all-plans]').click();
    await point('.studio-tape-library', 40);
    await capture('tapes-responsive', async () => {
      await page.evaluate(async () => {
        const frame = document.querySelector('iframe'), view = frame.contentWindow;
        frame.style.transition = 'width 1.6s cubic-bezier(.45,.04,.25,1)';
        frame.style.width = '390px';
        const anchor = view.document.querySelector('.studio-tape-library'), start = performance.now();
        await new Promise(done => {
          const track = now => { view.scrollTo({top:view.scrollY+anchor.getBoundingClientRect().top-48,behavior:'instant'});
            if (now-start < 1700) requestAnimationFrame(track); else done(); };
          requestAnimationFrame(track);
        });
      });
      assert.equal(await studio.evaluate(() => innerWidth), 390);
      await pause(600);
      const next = studio.getByRole('button', {name:'Next plan',exact:true});
      for (const id of ['review','research','pairing']) {
        await next.click();
        assert.equal(await studio.locator('.native-cadence__screen').getAttribute('data-loaded-plan'),id);
        await pause(720);
      }
    });
  }
} finally { await browser.close(); await rm(temporary, { recursive:true, force:true }); }
