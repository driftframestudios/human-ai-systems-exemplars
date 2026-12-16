/** Render the source SVG's own animation with a synchronized camera and traveling color changes.
 * Run with node from the repository after installing Playwright Chromium. Use ffmpeg on PATH.
 * node collaboration/super-reel/scripts/capture-color-interstitials.mjs [wide|portrait]
 */
import '../../../tools/node-runtime-admission.mjs';
import { chromium } from 'playwright';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import assert from 'node:assert/strict';

const source = new URL('../../../context-canvas-project-surface/img/plot/v3b2_columns_pale_coral_viewlets.svg',import.meta.url);
const output = fileURLToPath(new URL('../clips/',import.meta.url));
const audit = fileURLToPath(new URL('../edit/',import.meta.url));
const xml = await readFile(source,'utf8');
const art = xml.slice(xml.indexOf('<svg'));
const fps=30, duration=5;
const palettes=[
  {name:'citron and ink',field:'#ffe965',paper:'#fff8da',heading:'#16213a',surface:'#ffdc77',minor:'#ffe9ad',pink:'#ff916e',teal:'#65ddc0',gold:'#ffc63a',line:'#6c492c'},
  {name:'mint and vermilion',field:'#52d2b1',paper:'#c9fae9',heading:'#102626',surface:'#87e7de',minor:'#bcf6d7',pink:'#ff957c',teal:'#71d7ea',gold:'#ffcc53',line:'#31586d'},
  {name:'cobalt and chalk',field:'#122052',paper:'#122a6d',heading:'#ffffdf',surface:'#254082',minor:'#203865',pink:'#ff5883',teal:'#3cd4c8',gold:'#ffc744',line:'#a2b9ed'},
  {name:'coral and plum',field:'#f4756a',paper:'#ffe6de',heading:'#231332',surface:'#ffbcad',minor:'#ffceb4',pink:'#ff91b7',teal:'#67e2d1',gold:'#ffc952',line:'#674168'},
];
const colors=(p)=>({
  '#fff7f8':p.field,'#ffffff':p.paper,'#fff0f3':p.surface,'#fff4f6':p.minor,'#fff8fa':p.surface,
  '#ff7a97':p.pink,'#ffaab8':p.pink,'#e85a7a':p.pink,'#4db8b3':p.teal,'#7dd3ce':p.teal,
  '#d4af37':p.gold,'#ffd7df':p.line,'#f0c9d2':p.line,'#999999':p.line,
  '#2a2a2a':p.heading,'#76656a':p.heading,'#b4979f':p.heading
});
function luminance(color) {
  const channel=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return channel[0]*.2126+channel[1]*.7152+channel[2]*.0722;
}
function contrast(a,b) {
  const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
const formats={wide:[1920,1080],portrait:[1080,1350]};
const browser=await chromium.launch();
await mkdir(output,{recursive:true});await mkdir(audit,{recursive:true});
try {
 for(const format of (process.argv.slice(2).length?process.argv.slice(2):Object.keys(formats))) {
  const [width,height]=formats[format];
  const page=await browser.newPage({viewport:{width,height}});
  // Separate SVG documents preserve marker and filter IDs for each palette across the wipe.
  await page.setContent('<style>*{box-sizing:border-box}html,body{margin:0}iframe{border:0;position:absolute;inset:0;width:100%;height:100%;pointer-events:none}</style>');
  await page.evaluate(async ({art,grades})=>{
    const prepared=[];
    for(const {palette,map} of grades) {
      const frame=document.createElement('iframe');const ready=new Promise(done=>frame.onload=done);
      frame.srcdoc='<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>'+art;
      document.body.append(frame); await ready;
      const doc=frame.contentDocument, svg=doc.querySelector('svg');
      svg.setAttribute('preserveAspectRatio','none');
      for(const el of svg.querySelectorAll('[fill],[stroke]')) {
        for(const attr of ['fill','stroke']){const value=el.getAttribute(attr);if(map[value])el.setAttribute(attr,map[value])}
      }
      const graphHeading=Array.from(svg.querySelectorAll('text')).find(el=>el.textContent.trim()==='Directed Component Graph');
      // The camera isolates the graph. Lift the existing heading into the clear margin above the springing cards.
      graphHeading.setAttribute('y','120');
      // In the filmed composition the six component names remain visible as the source viewlets enter.
      // Re-anchor each original caption and its incoming line in the existing central gap.
      svg.style.color=palette.heading;
      for(const item of [...svg.children].filter(e=>e.tagName==='text'&&Number(e.getAttribute('y'))<=100))item.remove();
      const byPhase=new Map();
      for(const group of [...svg.children].filter(e=>e.tagName==='g'&&e.firstElementChild?.tagName==='rect')) {
        const first=group.firstElementChild, oldX=Number(first.getAttribute('x')), oldY=Number(first.getAttribute('y'));
        if(oldX<800)continue;
        const key=group.getAttribute('class'), i=byPhase.get(key)||0;
        byPhase.set(key,i+1);
        const x=1091,y=155+185*i,scale=.90;
        const line=group.nextElementSibling, wrapper=doc.createElementNS(svg.namespaceURI,'g');
        wrapper.setAttribute('transform','translate('+x+' '+y+') scale('+scale+') translate('+(-oldX)+' '+(-oldY)+')');
        group.replaceWith(wrapper);wrapper.append(group);
        for(const caption of group.querySelectorAll('text'))if(caption.textContent!=='!')caption.setAttribute('font-size','10');
        const curve=line?.getAttribute('d')?.match(/^M([.\d]+) ([.\d]+) C/);
        if(curve) {
          const ax=Number(curve[1]),ay=Number(curve[2]),bx=x+63*scale,by=y+48*scale;
          line.setAttribute('d','M'+ax+' '+ay+' C'+((ax+bx)/2)+' '+ay+' '+((ax+bx)/2)+' '+by+' '+bx+' '+by);
        }
      }
      const text=Array.from(svg.querySelectorAll('text'));
      const conditional=[], zeros=new Map();
      const xy=el=>el.getAttribute('x')+','+el.getAttribute('y');
      for(const el of text) {
        el.style.setProperty('fill',palette.heading,'important');
        el.style.setProperty('stroke',palette.paper,'important');
        el.style.strokeWidth='2.6px'; el.style.strokeLinejoin='round';el.style.paintOrder='stroke fill';
        el.style.setProperty('opacity','1','important');
        if(el.textContent.trim()==='0')zeros.set(xy(el),el);
        if(el.className.baseVal.startsWith('one')) conditional.push(el);
      }
      const temporalGroups=Array.from(svg.querySelectorAll('g[class^=phase]'));
      const tracks=doc.getAnimations();
      tracks.forEach(a=>a.pause());
      const state={frame,svg,tracks,conditional,zeros,temporalGroups};
      prepared.push(state);
    }
    window.shoot=({t,view,active,wipe})=>{
      for(const [i,{frame,svg,tracks,conditional,zeros,temporalGroups}] of prepared.entries()){
        const top=i===active+1&&wipe>0,visible=i===active||top;
        frame.style.visibility=visible?'visible':'hidden';
        if (!visible)continue;
        frame.style.zIndex=top?'1':'0';
        const edge=wipe*122;
        frame.style.clipPath=top?'polygon(0 0,'+edge+'% 0,'+(edge-22)+'% 100%,0 100%)':'none';
        svg.setAttribute('viewBox',view.join(' '));
        for(const a of tracks)a.currentTime=1000*(t+.4);
        for(const el of zeros.values())el.style.visibility='visible';
        // Quantize glyph appearance only. Keep native cell, arrow and spring motion between the holds.
        for(const el of conditional) {
          const animation=el.getAnimations()[0], keys=animation.effect.getKeyframes();
          const timing=animation.effect.getComputedTiming();
          const progress=timing.progress||0, inPhase=progress>=keys[2].computedOffset && progress<=keys[3].computedOffset;
          el.style.visibility=inPhase?'visible':'hidden';
          if(inPhase){const z=zeros.get(el.getAttribute('x')+','+el.getAttribute('y'));if(z)z.style.visibility='hidden'}
        }
        for(const group of temporalGroups.filter(g=>g.querySelector('text'))) {
          group.style.removeProperty('opacity');
          const amount=parseFloat(getComputedStyle(group).opacity);
          group.style.setProperty('opacity',amount>=.5?'1':'0','important');
        }
      }
    };
  },{art,grades:palettes.map(p=>({palette:p,map:colors(p)}))});
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0','-an','-c:v','libx264','-threads','2','-crf','15','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',resolve(output,'color-directed-graph-'+format+'.mp4')],{stdio:['pipe','ignore','inherit']});
  const done=once(ff,'close');
  let floor=Infinity;
  for(let f=0;f<fps*duration;f++){
    const t=f/fps;
    const camera=t<1?0:Math.min(1,(t-1)/2.9), ease=camera*camera*(3-2*camera);
    const w=format==='wide'?1464-450*ease:650-98*ease;
    const x=format==='wide'?33+390*ease:802+8*ease;
    const y=format==='wide'?86+4*ease:78+5*ease;
    const cuts=[.9,2.1,3.46], span=.26;
    const active=cuts.filter(c=>t>=c+span).length;
    const wipe=active<cuts.length?Math.max(0,Math.min(1,(t-cuts[active])/span)):0;
    for(const grade of [palettes[active],...(wipe?[palettes[active+1]]:[])])floor=Math.min(floor,contrast(grade.heading,grade.paper));
    await page.evaluate(args=>window.shoot(args),{t,view:[x,y,w,w*height/width],active,wipe});
    const bytes=await page.screenshot({type:'jpeg',quality:96});
    if(!ff.stdin.write(bytes))await once(ff.stdin,'drain');
  }
  ff.stdin.end();assert.equal((await done)[0],0);await page.close();assert.ok(floor>=7);
  const report={source:'context-canvas-project-surface/img/plot/v3b2_columns_pale_coral_viewlets.svg',format,frames:fps*duration,
    method:'WCAG relative luminance of each active SVG text fill against its opaque painted outline, including both plates of every traveling wipe. Values precede raster encoding and exclude anti-aliased edge pixels.',
    minimumContrast:Number(floor.toFixed(2)),palettes:palettes.map(p=>({name:p.name,ink:p.heading,outline:p.paper,contrast:Number(contrast(p.heading,p.paper).toFixed(2))}))};
  await writeFile(resolve(audit,'color-directed-graph-'+format+'.json'),JSON.stringify(report,null,2)+'\n');
  console.log(format,report.minimumContrast);
 }
}finally{await browser.close()}
