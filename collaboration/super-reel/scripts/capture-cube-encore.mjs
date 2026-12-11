// CUBE_DIST=/path/to/dist node scripts/capture-cube-encore.mjs
// Both crops use the identical browser frames. Frame stepping uses the cube's own Web Animations.
import '../../../tools/node-runtime-admission.mjs';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from 'playwright';

const directory = resolve(process.env.CUBE_DIST || '');
assert.ok(process.env.CUBE_DIST, 'Point CUBE_DIST at the published app build.');
const out = resolve(import.meta.dirname, '../clips');
await mkdir(out, {recursive:true});
const media = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json',
  '.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp'};
const orbit = process.argv.includes('--full-orbit');
const basename = orbit ? 'adjustable-full-orbit' : 'adjustable-cube-encore';
const fps=30, length=orbit ? 150 : 270;
const actions = new Map([[12,'[data-slice=top]'],[43,'[data-slice=left]'],[74,'[data-slice=bottom]'],
  [105,'[data-slice=right]'],[137,'.grip.up'],[174,'[data-split]'],[213,'[data-split]'],[242,'[data-slice=top]']]);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({viewport:{width:1760,height:1240}, deviceScaleFactor:1, reducedMotion:'no-preference'});
  await page.route('**/*', async route=>{
    const url = new URL(route.request().url());
    if (url.hostname!=='cube.local') return route.abort();
    const file=resolve(directory,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
    if (!file.startsWith(directory+sep)) return route.abort();
    try {await route.fulfill({body:await readFile(file),contentType:media[extname(file)]||'application/octet-stream'});}
    catch {await route.fulfill({status:404,body:''});}
  });
  await page.goto('http://cube.local/?view=engineering&topic=recall&example=receipts&setup=alternative');
  await page.getByRole('button',{name:'Use this setup'}).click();
  await page.locator('.rig [data-square=approve][aria-pressed=true]').waitFor();
  await page.locator('[data-do=present]').first().evaluate(n=>n.click());
  await page.locator('#decision-stage.presenting .rig.solid').waitFor();
  if(orbit){
    // The freight setup opens on a polar area. Enter the four equatorial areas before filming the loop.
    await page.locator('.grip.right').first().evaluate(n=>n.click());
  }
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(700);
  // Isolate the native Showcase stage in the shot; every face and its materials remain rendered by the app.
  await page.addStyleTag({content:'#decision-stage.presenting .world {width:100%} #decision-stage.presenting .edge-station,#decision-stage .showcase-strip,#decision-stage .showcase-title{opacity:0} body, #decision-stage, #decision-stage.presenting .field {background:#0a1120} #decision-stage.presenting .field{padding-block:220px!important} #decision-stage.presenting .scene-book{border:0}'});
  const rig=page.locator('.rig.solid');
  await rig.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));
  const center=await rig.evaluate(n=>{
    const r=n.getBoundingClientRect();
    return {x:r.x+r.width/2+scrollX,y:r.y+r.height/2+scrollY};
  });
  const side=1000;
  const clip={x:Math.max(0,Math.round(center.x-side/2)),y:Math.max(0,Math.round(center.y-side/2)),width:side,height:side,scale:1};
  const common=['-an','-c:v','libx264','-preset','fast','-threads','2','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart'];
  const filter='[0:v]split[a][b];[a]scale=1080:1080,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=0x0a1120[l];[b]scale=1080:1080,pad=1080:1350:(ow-iw)/2:(oh-ih)/2:color=0x0a1120[p]';
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0','-filter_complex',filter,
    '-map','[l]',...common,resolve(out,basename+'.mp4'),'-map','[p]',...common,resolve(out,basename+'-portrait.mp4')],{stdio:['pipe','inherit','inherit']});
  const done=once(ff,'close'), cdp=await page.context().newCDPSession(page);
  const positions=()=>rig.evaluate(n=>[...n.querySelectorAll('.cubie')].sort((a,b)=>Number(a.dataset.piece)-Number(b.dataset.piece)).map(p=>p.dataset.location.split(',').map(Number)));
  const readings=()=>rig.locator('.cubie.fore .plane.front [data-square]').allTextContents();
  const initial=orbit ? await positions() : [],firstReading=orbit ? await readings() : [];
  let expected=initial,quarters=0;
  const quarterFrames=[3,39,75,111];
  let start=0, nearEdge=Infinity;
  try {
    for(let frame=0;frame<length;frame++) {
      const selector=orbit ? (quarterFrames.includes(frame) ? '.grip.right' : null) : actions.get(frame);
      if(selector) {
        await page.locator(selector).first().evaluate(n=>n.click());
        const motions=await rig.evaluate((n,orbit)=>{
          window.cubeMoves=n.getAnimations({subtree:true}).filter(a=>a.playState!=='finished');
          for(const a of window.cubeMoves){
            a.pause();
            if(orbit && a.effect.target?.classList.contains('cubie')){
              // Native turns rebound at each stop. For the camera take, join their two physical endpoints at constant speed.
              const keys=a.effect.getKeyframes(),first=keys[0],last=keys.at(-1);
              if(first.transform && last.transform){
                a.effect.setKeyframes([{transform:first.transform},{transform:last.transform}]);
                a.effect.updateTiming({easing:'linear'});
              }
            }
            a.currentTime=0;
          }
          return window.cubeMoves.length;
        },orbit);
        assert.ok(motions,'Native cube movements start for '+selector);
        if(orbit){
          expected=expected.map(([x,y,z])=>[-z,y,x]);
          assert.deepEqual(await positions(),expected,'Every physical piece moves one native quarter around the vertical axis');
          quarters++;
        }
        start=frame;
      }
      const margin=await rig.evaluate((n,{time,fraction,clip})=>{
        for(const a of window.cubeMoves||[]){
          const end=a.effect.getComputedTiming().endTime;
          if(a.playState==='idle'||a.playState==='finished')continue;
          const t=fraction===null ? time : fraction*end;
          if(t>=end)a.finish();else a.currentTime=t;
        }
        const planes=[...n.querySelectorAll('.plane.exterior')].filter(p=>getComputedStyle(p).visibility!=='hidden');
        return Math.min(...planes.flatMap(p=>{
          const b=p.getBoundingClientRect();
          return [b.left+scrollX-clip.x,b.top+scrollY-clip.y,clip.x+clip.width-b.right-scrollX,clip.y+clip.height-b.bottom-scrollY];
        }));
      },{time:(frame-start)*1000/fps,fraction:orbit?Math.min(1,(frame-start)/36):null,clip});
      nearEdge=Math.min(nearEdge,margin);
      assert.ok(margin>=12,'A turning face needs margin at frame '+frame+' ('+margin+' px)');
      const shot=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:94,fromSurface:true,captureBeyondViewport:true,clip});
      if(!ff.stdin.write(Buffer.from(shot.data,'base64')))await once(ff.stdin,'drain');
    }
  } finally {ff.stdin.end(); await cdp.detach();}
  assert.equal((await done)[0],0);
  assert.equal(await page.locator('[data-split]').first().getAttribute('aria-pressed'),'false');
  if(orbit){
    assert.equal(quarters,4);
    assert.deepEqual(await readings(),firstReading,'The four front readings return to their starting piece');
    assert.deepEqual(await positions(),initial,'All eight physical pieces return after four quarter turns');
  }
  console.log(length,'samples in both formats; minimum face clearance',Math.round(nearEdge),'px');
} finally {await browser.close();}
