// Capture the cube's local published workspace to frame-numbered clips.
import '../../../tools/node-runtime-admission.mjs';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile, rename } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from 'playwright';

assert.ok(process.env.CUBE_DIST, 'Point CUBE_DIST at the published app build.');
const directory = resolve(process.env.CUBE_DIST);
const output = resolve(import.meta.dirname, '../clips');
const mime = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json',
  '.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp'};
const host = 'http://cube.local';
const preview = example => '/?view=engineering&topic=methods&example='+example+'&setup=alternative';
const epoch = new Date('2026-12-11T15:00:00Z');
const viewport = {width:1760,height:1040};
const frames = {setup:102,axes:78,areas:72,themes:60};
const requested = process.argv.slice(2);
const browser = await chromium.launch();

async function open(path) {
  const page = await browser.newPage({viewport, reducedMotion:'no-preference'});
  page.setDefaultTimeout(4500);
  await page.route('**/*', async request => {
    const url = new URL(request.request().url());
    if (url.origin !== host) return request.abort();
    const file = resolve(directory,'.'+decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
    if (!file.startsWith(directory+sep)) return request.abort();
    try { await request.fulfill({body:await readFile(file),contentType:mime[extname(file)]||'application/octet-stream'}); }
    catch { await request.fulfill({status:404,body:''}); }
  });
  await page.clock.install({time:epoch});
  await page.goto(host+path);
  await page.evaluate(()=>document.fonts.ready);
  return page;
}

function control(page, action) {
  return page.locator('[data-do="'+action+'"]:visible').first();
}
async function pointAt(locator) {
  await locator.evaluate(el => {
    const box=el.getBoundingClientRect();
    if (box.y<0 || box.bottom>innerHeight) return;
    document.querySelector('[data-capture-pointer]')?.remove();
    const ring=document.createElement('div');
    ring.setAttribute('data-capture-pointer','');
    ring.setAttribute('aria-hidden','true');
    ring.style.cssText=`position:fixed;left:${box.right-22}px;top:${box.y+box.height/2-9}px;width:18px;height:18px;border:2px solid white;border-radius:50%;box-shadow:0 0 0 2px #087d75;pointer-events:none;z-index:9999`;
    document.body.append(ring);
    setTimeout(()=>ring.remove(),200);
  });
}
async function click(locator) {
  await pointAt(locator);
  await locator.evaluate(el=>el.click());
}
async function chooseTheme(page, theme, cue=false) {
  const select = page.locator('select[data-pick=mode]:visible').first();
  if (cue) await pointAt(select);
  await select.evaluate((el, value)=>{
    el.value=value;
    el.dispatchEvent(new Event('change',{bubbles:true}));
  },theme);
  assert.equal(await select.inputValue(),theme);
}
async function accept(page) {
  await page.getByRole('button',{name:'Use this setup',exact:true}).click();
  await page.locator('.rig.solid').waitFor();
  await page.waitForTimeout(750);
}

async function record(page, name, actions) {
  const cdp = await page.context().newCDPSession(page);
  const partial = resolve(output,'adjustable-workspace-'+name+'.partial.mp4');
  const final = partial.replace('.partial.mp4','.mp4');
  const encoder = spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg',
    '-i','pipe:0','-an','-c:v','libx264','-preset','fast','-threads','3','-crf','16',
    '-pix_fmt','yuv420p','-movflags','+faststart',partial],{stdio:['pipe','ignore','inherit']});
  const done = once(encoder,'close');
  try {
    await page.clock.pauseAt(new Date(epoch.getTime()+60_000));
    for (let i=0;i<frames[name];i++) {
      if (actions.has(i)) await actions.get(i)();
      await page.clock.runFor(Math.round((i+1)*1000/30)-Math.round(i*1000/30));
      await page.evaluate(()=>{
        const starts=window.captureAnimationStarts ??= new WeakMap();
        const current=document.timeline.currentTime;
        for (const a of document.getAnimations()) {
          const end=a.effect?.getComputedTiming().endTime;
          if (!Number.isFinite(end)||a.playState==='finished'||typeof current!=='number') continue;
          if (!starts.has(a)) starts.set(a,performance.now()-Math.min(end,Number(a.currentTime)||0));
          const elapsed=performance.now()-starts.get(a);
          if (elapsed>=end) a.finish();
          else a.startTime=current-elapsed;
        }
      });
      const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:94,fromSurface:true});
      if (!encoder.stdin.write(Buffer.from(data,'base64'))) await once(encoder.stdin,'drain');
    }
  } finally { encoder.stdin.end(); await cdp.detach(); }
  assert.equal((await done)[0],0);
  await rename(partial,final);
}

const captures = {
  async setup() {
    const page=await open(preview('claims'));
    const show=page.getByRole('button',{name:'Show on cube',exact:true});
    await show.waitFor();
    assert.match(await page.locator('.setup-question').innerText(),/actuarial/i);
    await record(page,'setup',new Map([
      [13,()=>click(show)],
      [39,()=>click(page.locator('[data-guide=next]:visible'))],
      [70,()=>click(page.locator('[data-guide=next]:visible'))],
    ]));
    assert.ok(await page.locator('.guide-path [aria-current=step]').isVisible());
    console.log('Actuarial setup',await page.locator('.guide-path [aria-current=step]').innerText());
    await page.close();
  },
  async axes() {
    const page=await open(preview('custody'));
    await accept(page);
    await page.evaluate(()=>scrollTo(0,0));
    const row=page.locator('.rails [data-do=rows]');
    const col=page.locator('.rails [data-do=cols]');
    const before=[await row.innerText(),await col.innerText()];
    await record(page,'axes',new Map([[16,()=>click(control(page,'transpose'))]]));
    assert.deepEqual([await row.innerText(),await col.innerText()],before.toReversed());
    console.log('Custody axes',before,'→',before.toReversed());
    await page.close();
  },
  async areas() {
    const hash = process.env.CUBE_AREAS_HASH;
    assert.ok(hash?.startsWith('#scenario='),'Set CUBE_AREAS_HASH to the shared Freight scenario.');
    const page=await open('/'+hash);
    await page.locator('.rig.solid').waitFor();
    await chooseTheme(page,'light');
    await control(page,'areas').click();
    const list=page.locator('.area-list');
    await list.waitFor();
    const selected=list.locator('[aria-current=true]');
    await selected.filter({hasText:'Model strategy and cost'}).waitFor();
    const headings=[];
    await record(page,'areas',new Map([
      [9,()=>click(list.locator('[data-destination=scale]'))],
      [29,()=>click(list.locator('[data-destination=data]'))],
      [49,()=>click(list.locator('[data-destination=retrieval]'))],
      ...[20,40,65].map(frame=>[frame,async ()=>{headings.push(await page.locator('#decision-question').innerText());}]),
    ]));
    assert.equal(new Set(headings).size,3);
    assert.equal(await selected.getAttribute('data-destination'),'retrieval');
    console.log('Area questions',headings);
    await page.close();
  },
  async themes() {
    const page=await open(preview('service'));
    await accept(page);
    await page.evaluate(()=>scrollTo(0,0));
    await record(page,'themes',new Map([
      [10,()=>chooseTheme(page,'light',true)],
      [27,()=>chooseTheme(page,'contrast',true)],
      [43,()=>click(page.locator('[data-slice=top]:visible').first())],
    ]));
    console.log('Customer service', await page.locator('#decision-question').innerText(),
      await page.locator('select[data-pick=mode]:visible').first().inputValue());
    await page.close();
  },
};
try {
  await Promise.all((requested.length ? requested : Object.keys(captures)).map(name=>captures[name]()));
} finally {await browser.close();}
