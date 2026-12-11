/** Record verified local UI interactions. Run from any directory with the repository's Playwright installation and ffmpeg on PATH.
 * node collaboration/super-reel/scripts/capture-research.mjs [graph|return|atlas|poda|strategy|cube ...]
 * For the cube, set CUBE_DIST to a built Adjustable 2×2 dist directory.
 */
import '../../../tools/node-runtime-admission.mjs';
import { chromium } from 'playwright';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const output = fileURLToPath(new URL('../clips/', import.meta.url));
const workbench = 'http://portfolio.local/context-canvas-project-surface/context-canvas/';
const pack = 'http://portfolio.local/core-architectures-chimeric-prototype-current-pack-v0.1/';
const mime = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg'};
const fps = 15;
const wait = ms => new Promise(done => setTimeout(done, ms));
const browser = await chromium.launch();
await mkdir(output,{recursive:true});

// Each request is fulfilled from the published site's sources or an optional local cube build.
async function open(url, width=1920, height=1080) {
  const context = await browser.newContext({viewport:{width,height},deviceScaleFactor:1,serviceWorkers:'block'});
  await context.route('**/*', async route=>{
    const u=new URL(route.request().url());
    const directory = u.hostname==='portfolio.local'?root:u.hostname==='cube.local'?process.env.CUBE_DIST:null;
    if (!directory) return route.abort();
    const file=resolve(directory,'.'+decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname));
    if (!file.startsWith(resolve(directory)+sep)) return route.abort();
    try {await route.fulfill({body:await readFile(file),contentType:mime[extname(file)]||'application/octet-stream'})}
    catch {await route.fulfill({status:404,body:''})}
  });
  const page = await context.newPage();
  page.setDefaultTimeout(4500);
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.evaluate(()=>document.fonts.ready);
  return page;
}
async function docBox(page,selector) {
  return page.locator(selector).first().evaluate(e=>{
    const r=e.getBoundingClientRect(); return {x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height};
  });
}
async function aim(page, selector, {pad=0, w, h, dx=0, dy=0}={}) {
  const box=await docBox(page,selector);
  const width=Math.round(w||box.w+2*pad), height=Math.round(h||box.h+2*pad);
  const x=Math.max(0,Math.floor(box.x-pad+dx)), y=Math.max(0,Math.floor(box.y-pad+dy));
  // Keep any sticky site navigation above the photographed region.
  await page.evaluate(y=>window.scrollTo({top:y-140,behavior:'instant'}),y);
  await page.waitForTimeout(150);
  return {x,y,width,height,scale:1};
}
async function record(page, name, seconds, clip, act, getClip) {
  const cdp=await page.context().newCDPSession(page);
  const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0',
    '-vf','scale=1920:1080:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0x101a26,fps=30',
    '-an','-c:v','libx264','-threads','2','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',resolve(output,name+'.mp4')],{stdio:['pipe','inherit','inherit']});
  const closed=once(ff,'close');const start=performance.now();
  try {
    for (let f=0;f<seconds*fps;f++) {
      await act(f);
      const frame=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:94,fromSurface:true,captureBeyondViewport:true,clip:getClip?getClip(f):clip});
      if(!ff.stdin.write(Buffer.from(frame.data,'base64')))await once(ff.stdin,'drain');
      await wait(Math.max(0,start+(f+1)*1000/fps-performance.now()));
    }
  } finally { ff.stdin.end(); await cdp.detach(); }
  const [status]=await closed;assert.equal(status,0);console.log(name,seconds+'s');
}
const click=(page,s)=>page.locator(s).first().dispatchEvent('click');

async function graph() {
  const page=await open(workbench+'who-to-believe-reviews-platform.html');
  const stage=await docBox(page,'.wtb-system-graph__stage');
  const toolbar=await docBox(page,'.wtb-system-graph__toolbar');
  const clip=await aim(page,'.wtb-system-graph__toolbar',{pad:16,h:stage.y+stage.h-toolbar.y+32});
  const id=s=>'.wtb-system-graph__node[data-node-id="'+s+'"]';
  await record(page,'who-to-believe-graph',10,clip,async f=>{
    if(f===18) await click(page,id('graph'));
    if(f===54) {
      const neighbor=page.locator('[data-detail-neighbors] button').first();
      const target=await neighbor.getAttribute('data-node-id'); await neighbor.dispatchEvent('click');
      assert.equal(await page.locator('.wtb-system-graph__node[aria-pressed=true]').getAttribute('data-node-id'),target);
    }
    if(f===85) await page.locator('input[value=spring]').evaluate(e=>e.click());
    if(f===105) await click(page,id('risk'));
  });
  assert.equal(await page.locator('[data-detail-title]').innerText(),'Risk scoring');await page.context().close();
}
async function graphReturn() {
  const page=await open(workbench+'who-to-believe-reviews-platform.html');
  await page.locator('input[value=spring]').evaluate(e=>e.click());
  await click(page,'.wtb-system-graph__node[data-node-id=risk]');
  const stage=await docBox(page,'.wtb-system-graph__stage');
  const width=840;
  const clip=await aim(page,'.wtb-system-graph__stage',{dx:stage.w-width+8,dy:-6,w:width,h:width*9/16});
  await record(page,'who-to-believe-handoff',6,clip,async f=>{
    if(f===29) await click(page,'[data-detail-neighbors] [data-node-id=tsqueue]');
    if(f===67) await click(page,'[data-detail-neighbors] [data-node-id=risk]');
  });
  assert.equal(await page.locator('[data-detail-title]').innerText(),'Risk scoring');await page.context().close();
}
async function atlas() {
  const page=await open(workbench+'visualization-fidelity-atlas.html',1280,1080);
  const view=page.locator('[data-gallery-controls] [name=view]');
  const chart=await aim(page,'#atlas-selected-figure');
  // The insert uses the native Question and view field and the adjacent live status.
  const controls=await docBox(page,'[data-gallery-controls]');
  const ctl={x:Math.round(controls.x),y:Math.round(controls.y),width:Math.round(controls.w),height:Math.round(controls.w*chart.height/chart.width),scale:1};
  await record(page,'atlas-machine-failures',9,chart,async f=>{
    if(f===32) await aim(page,'[data-gallery-controls]');
    if(f===36) await view.evaluate(e=>e.focus({preventScroll:true}));
    if(f===56) await aim(page,'#atlas-selected-figure');
    if(f===45) await view.selectOption('reconciliation');
    if(f===90) await view.selectOption('conditions');
  },f=>f>=32&&f<56?ctl:chart);
  assert.equal(JSON.parse(await page.locator('#atlas-gallery-selection').textContent()).selection.view,'conditions');
  await page.context().close();
}
async function poda() {
  const page=await open(workbench+'prototypes/core-architectures/chimeric-pack-v0.1/poda-chimeric-prototype-v0.1.5.html',2500,1240);
  const wrap=page.locator('#svgWrap'); await wrap.evaluate(e=>{e.scrollLeft=e.scrollWidth;});
  // Follow the three right-hand columns, including the native relationship lines.
  const clip=await aim(page,'#svgWrap svg',{dx:321,w:960,h:540});
  await record(page,'poda-diagram',7,clip,async f=>{
    if(f===15) await click(page,'#svgWrap [data-type=discoverable][data-action=select]');
    if(f===38) {
      const edge=page.locator('[data-link=objective_ids]:not(:checked)').first();
      await edge.evaluate(e=>e.click());
      assert.ok(await page.locator('[data-link=objective_ids]:checked').count()>=2);
    }
    if(f===64) await click(page,'button[data-action=toggleVisibility][data-type=objective][data-id=objective-ai-boundaries]');
    if(f===82) await click(page,'#svgWrap [data-type=activity][data-action=select]');
  });
  assert.equal(await page.locator('#svgWrap [data-id=objective-ai-boundaries]').count(),0);
  await page.context().close();
}
async function strategy() {
  const page=await open(pack+'strategy-canvas-chimeric-prototype-v0.2.5.html');
  const clip=await aim(page,'.sc-chart');
  const selector='[data-handle=true][data-dimension-id=evidence-provenance][data-series=current]';
  const handle=page.locator(selector); await handle.focus();
  const score=page.locator('[data-score-input][data-dimension-id=evidence-provenance][data-series=current]');
  const old=Number(await score.inputValue());
  await aim(page,'.sc-chart');
  await record(page,'strategy-canvas',7,clip,async f=>{
    if([18,24,30,36,42].includes(f)) await page.locator(selector).press('ArrowUp');
    if(f===61) await page.locator('[data-handle=true][data-dimension-id=recovery-clarity][data-series=current]').focus();
    if([66,72,78].includes(f)) await page.keyboard.press('ArrowUp');
  });
  assert.equal(Number(await score.inputValue()),old+5); await page.context().close();
}
async function cube() {
  assert.ok(process.env.CUBE_DIST,'Set CUBE_DIST to a built Adjustable 2×2 dist directory');
  const page=await open('http://cube.local/?view=engineering&topic=recall&example=receipts&setup=alternative',1500,1000);
  const apply=page.getByRole('button',{name:'Use this setup'});
  await apply.click();
  const accepted=page.locator('.rig [data-square=approve][aria-pressed=true]');
  await accepted.waitFor();
  // Record the native cube after the freight scenario has been accepted.
  const rig=await docBox(page,'.rig.solid');
  const size=Math.min(1100,Math.max(760,Math.round(rig.w*2.2)));
  const clip=await aim(page,'.rig.solid',{dx:-(size-rig.w)/2,dy:-(size*9/16-rig.h)/2,w:size,h:size*9/16});
  await record(page,'adjustable-cube-freight',8,clip,async f=>{
    if(f===18) await click(page,'[data-slice=top]');
    if(f===45) await click(page,'[data-slice=left]');
    if(f===70) await click(page,'[data-split]');
    if(f===98) await click(page,'[data-split]');
  });
  assert.equal(await page.locator('[data-split]').first().getAttribute('aria-pressed'),'false');
  await page.context().close();
}
const shots={graph,return:graphReturn,atlas,poda,strategy,cube};
try {for(const name of (process.argv.slice(2).length?process.argv.slice(2):Object.keys(shots).filter(id=>id!=='cube'||process.env.CUBE_DIST))) await shots[name]()}
finally {await browser.close()}
