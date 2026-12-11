/** Record a continuous pointer interaction with the actual System Graph. Requires macOS, Playwright Chromium and ffmpeg.
 * Each desktop/portrait frame comes from the same browser screenshot. The portrait edit cuts the captured toolbar,
 * graph and selected-node panel into three stacked regions. The compositing pass places the system cursor at the
 * actual pointer coordinates. Run: node collaboration/super-reel/scripts/capture-graph-session.mjs
 */
import '../../../tools/node-runtime-admission.mjs';
import { chromium } from 'playwright';
import { execFileSync, spawn } from 'node:child_process';
import { readFile, mkdir } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { once } from 'node:events';
import assert from 'node:assert/strict';

const root=fileURLToPath(new URL('../../../',import.meta.url));
const pageFile='context-canvas-project-surface/context-canvas/who-to-believe-reviews-platform.html';
const out=fileURLToPath(new URL('../clips/',import.meta.url));
const fps=30,total=210;
const ease=n=>n*n*(3-2*n);
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const cursorSource=`ObjC.import('AppKit'); $.NSApplication.sharedApplication;
var shapes={}; for(const k of ['arrowCursor','pointingHandCursor']) {
 var c=$.NSCursor[k], i=c.image, hotspot=c.hotSpot;
 var png=$.NSBitmapImageRep.imageRepWithData(i.TIFFRepresentation).representationUsingTypeProperties(4,$.NSDictionary.dictionary);
 shapes[k]={data:ObjC.unwrap(png.base64EncodedStringWithOptions(0)),w:i.size.width,h:i.size.height,x:hotspot.x,y:hotspot.y};
} JSON.stringify(shapes)`;
const cursors=JSON.parse(execFileSync('osascript',['-l','JavaScript','-e',cursorSource],{encoding:'utf8'}));
const browser=await chromium.launch();
await mkdir(out,{recursive:true});
const encoders={};
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.svg':'image/svg+xml'};
const nodes=id=>'.wtb-system-graph__node[data-node-id="'+id+'"]';
const actions=[
  {f:14,pre:0,node:'receipts',target:nodes('receipts')},
  {f:39,pre:19,node:'graph',target:nodes('graph')},
  {f:68,pre:46,spring:true,target:'label:has(input[value=spring]) span'},
  {f:103,pre:78,node:'risk',target:nodes('risk')},
  {f:148,pre:118,node:'tsqueue',target:'[data-detail-neighbors] [data-node-id=tsqueue]'},
];
try {
 const p=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
 await p.route('**/*',async route=>{
   const u=new URL(route.request().url()),file=resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.hostname!=='local.film'||!file.startsWith(resolve(root)+sep))return route.abort();
   try{await route.fulfill({body:await readFile(file),contentType:mime[extname(file)]||'application/octet-stream'})}
   catch{await route.fulfill({status:404,body:''})}
 });
 await p.goto('http://local.film/'+pageFile,{waitUntil:'domcontentloaded'});
 await p.locator('[data-graph-state=enhanced]').waitFor();await p.evaluate(()=>document.fonts.ready);
 await p.locator('.wtb-system-graph__toolbar').evaluate(e=>scrollTo({top:e.getBoundingClientRect().top+scrollY-145,behavior:'instant'}));
 await p.waitForTimeout(220);
 const rect=async selector=>p.locator(selector).first().boundingBox();
 const center=async selector=>{const b=await rect(selector);return {x:b.x+b.width/2,y:b.y+b.height/2}};
 const bar=await rect('.wtb-system-graph__toolbar'), stage=await rect('.wtb-system-graph__stage');
 const selector=await rect('.wtb-system-graph__mode-row');
 const graph=await rect('[data-graph-svg]'), rail=await rect('[data-detail-panel]');
 const wideRect={x:Math.floor(bar.x-12),y:Math.floor(bar.y-13),width:Math.ceil(stage.width+24),height:Math.ceil(stage.y+stage.height-bar.y+24)};
 // A native screen recording keeps the same selector states, coordinates and graph topology in both edits.
 const film=await browser.newPage();
 await film.setContent('<canvas></canvas>');
 await film.evaluate(async shapes=>{
    const image=async url=>{const i=new Image();i.src=url;await i.decode();return i};
    for(const sprite of Object.values(shapes))sprite.img=await image('data:image/png;base64,'+sprite.data);
    const wide=document.createElement('canvas'),phone=document.createElement('canvas');
    wide.width=1920;wide.height=1080;phone.width=1080;phone.height=1350;
    const source=document.createElement('canvas');
    const notePad='#fbeeea';
    window.composite=async({jpeg,point,kind,wideRect,graphRect,controlRect,railRect,railColor})=>{
      const frame=await image('data:image/jpeg;base64,'+jpeg);
      if(source.width!==frame.width||source.height!==frame.height){source.width=frame.width;source.height=frame.height}
      const s=source.getContext('2d');s.drawImage(frame,0,0);
      const sprite=shapes[kind];s.drawImage(sprite.img,point.x-sprite.x,point.y-sprite.y,sprite.w,sprite.h);
      function place(c,box,x,y,w,h){c.drawImage(source,box.x,box.y,box.width,box.height,x,y,w,h)}
      const w=wide.getContext('2d');w.fillStyle=notePad;w.fillRect(0,0,1920,1080);
      const h=1920*wideRect.height/wideRect.width;place(w,wideRect,0,(1080-h)/2,1920,h);
      const ph=phone.getContext('2d');ph.fillStyle=notePad;ph.fillRect(0,0,1080,1350);
      place(ph,controlRect,0,0,1080,144);place(ph,graphRect,0,144,1080,680);
      ph.fillStyle=railColor;ph.fillRect(0,824,1080,526);
      place(ph,railRect,54,824,972,526);
      return {wide:wide.toDataURL('image/jpeg',.97).split(',')[1],portrait:phone.toDataURL('image/jpeg',.97).split(',')[1]};
    };
 },cursors);
 for(const fmt of ['wide','portrait']){
   const proc=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','pipe:0','-an','-c:v','libx264','-threads','2','-crf','15','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',resolve(out,'graph-live-stack-'+fmt+'.mp4')],{stdio:['pipe','ignore','inherit']});
   encoders[fmt]={proc,finish:once(proc,'close')};
 }
 let last=await center(nodes('addresses')), point=last, focus=await center(nodes('receipts'));
 const camW=graph.width*.61,camH=camW*680/1080, controlW=selector.width+26;
 const controlRect={x:selector.x-13,y:selector.y+(selector.height-controlW*144/1080)/2,width:controlW,height:controlW*144/1080};
 let railPan=0;
 for(let f=0;f<total;f++){
   const active=actions.find(a=>f>=a.pre&&f<=a.f);
   if(active) {
     const dest=await center(active.target),blend=ease((f-active.pre)/(active.f-active.pre));
     point={x:last.x+(dest.x-last.x)*blend,y:last.y+(dest.y-last.y)*blend};
     await p.mouse.move(point.x,point.y);
     if(f===active.f-1)await p.mouse.down();
     if(f===active.f){
       await p.mouse.up();last=dest;
       if(active.spring) {
         assert.equal(await p.locator('input[value=spring]').isChecked(),true);
         assert.match(await p.locator('[data-detail-stack]').innerText(),/Neo4j/);
       } else assert.equal(await p.locator('.wtb-system-graph__node[aria-pressed=true]').getAttribute('data-node-id'),active.node);
     }
   }
   const follow=f<20?'receipts':f<78?'graph':f<135?'risk':'tsqueue';
   const followPoint=await center(nodes(follow));
   focus={x:focus.x+(followPoint.x-focus.x)*.10,y:focus.y+(followPoint.y-focus.y)*.10};
   const graphRect={x:clamp(focus.x-camW/2,graph.x,graph.x+graph.width-camW),y:clamp(focus.y-camH/2,graph.y,graph.y+graph.height-camH),width:camW,height:camH};
   const railH=rail.width*526/972;
   const inRail=point.x>=rail.x&&point.x<rail.x+rail.width&&point.y>=rail.y;
   const desired=inRail&&f<148?clamp(point.y-rail.y-railH*.63,0,rail.height-railH):0;
   railPan+=(desired-railPan)*(f<148?.28:.40);
   const railRect={x:rail.x,y:rail.y+railPan,width:rail.width,height:railH};
   const railColor=await p.locator('[data-detail-panel]').evaluate(e=>getComputedStyle(e).backgroundColor);
   const kind=await p.evaluate(({x,y})=>getComputedStyle(document.elementFromPoint(x,y)).cursor==='pointer'?'pointingHandCursor':'arrowCursor',point);
   const jpeg=(await p.screenshot({type:'jpeg',quality:96})).toString('base64');
   const pair=await film.evaluate(o=>window.composite(o),{jpeg,point,kind,wideRect,graphRect,controlRect,railRect,railColor});
   for(const [fmt,{proc}] of Object.entries(encoders))if(!proc.stdin.write(Buffer.from(pair[fmt],'base64')))await once(proc.stdin,'drain');
 }
 assert.equal(await p.locator('[data-detail-title]').innerText(),'Trust & Safety queue');
} finally {
 for(const {proc} of Object.values(encoders))proc.stdin.end();
 for(const {finish} of Object.values(encoders))assert.equal((await finish)[0],0);
 await browser.close();
}
