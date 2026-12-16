// Record the native PODA form and graph, then film two responsive editorial treatments of its rendered SVG.
import '../../../tools/node-runtime-admission.mjs';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';

const repo=resolve(import.meta.dirname,'../../..'), out=resolve(import.meta.dirname,'../clips');
const filename='poda-chimeric-prototype-v0.1.5.html';
const source=await readFile(resolve(repo,'context-canvas-project-surface/context-canvas/prototypes/core-architectures/chimeric-pack-v0.1',filename),'utf8');
// Use the Studio's shared curve geometry for the filmed connectors.
const geometry=await readFile(resolve(repo,'collaboration/native-investment-studio/diagram-geometry.mjs'));
const geometryURL='data:text/javascript;base64,'+geometry.toString('base64');
const browser=await chromium.launch();await mkdir(out,{recursive:true});
try {
  const app=await browser.newPage();
  await app.route('**/*',r=>r.request().url()==='http://poda.local/'?r.fulfill({body:source,contentType:'text/html'}):r.abort());
  await app.goto('http://poda.local/');
  const diagram=app.locator('#svgWrap svg'), snapshots=[];
  await diagram.waitFor();
  const headings=await diagram.locator(':scope > text').allTextContents();
  assert.deepEqual(headings,['PURPOSE','OBJECTIVES','DISCOVERABLES','ACTIVITIES']);
  // Start a temporary focus view. Visibility preserves the original example's records.
  const old=await diagram.locator('g[data-type]:not([data-type="purpose"])').evaluateAll(ns=>ns.map(n=>n.dataset.id));
  for(const id of old) {
    await app.locator('button[data-action=toggleVisibility][data-id="'+id+'"]').evaluate(n=>n.click());
    await app.waitForTimeout(40);
  }
  await app.locator('#purposeText').fill('Trace each specimen');
  async function take(frame,expectedNodes,expectedLinks) {
    assert.equal(await diagram.locator('g[data-id]').count(),expectedNodes);
    assert.equal(await diagram.locator('path[marker-end]').count(),expectedLinks);
    snapshots.push({frame,svg:await diagram.evaluate(s=>s.outerHTML)});
  }
  const ids={};
  async function add(type,label,description) {
    const button='#add'+type[0].toUpperCase()+type.slice(1)+'Btn';
    await app.waitForTimeout(40);
    await app.locator(button).evaluate(n=>n.click());
    const node=diagram.locator('.svg-node.selected');const id=await node.getAttribute('data-id');
    assert.equal(await node.getAttribute('data-type'),type);
    await app.locator('[data-field="label"][data-id="'+id+'"]').first().fill(label);
    await app.locator('[data-field="text"][data-id="'+id+'"]').first().fill(description);
    assert.ok((await node.textContent()).includes(label));
    ids[label]=id;
  }
  async function connect(kind,child,parent) {
    await diagram.locator('[data-id="'+ids[child]+'"]').evaluate(e=>e.dispatchEvent(new MouseEvent('click',{bubbles:true})));
    const key=kind==='discoverable'?'objective_ids':'discoverable_ids';
    const box=app.locator('input[data-link="'+key+'"][data-id="'+ids[child]+'"][value="'+ids[parent]+'"]');
    await box.evaluate(n=>n.click());
    const collection=kind==='discoverable'?'discoverables':'activities';
    const accepted=await app.evaluate(({collection,id})=>window.poda.getState().poda[collection].find(x=>x.id===id),{collection,id:ids[child]});
    assert.ok(accepted[key].includes(ids[parent]));
  }
  await take(0,1,0);
  await add('objective','Trace handoffs','Identify who released and received each specimen.'); await take(18,2,1);
  await add('objective','Verify identity','Compare the recorded specimen identity with the specimen label.'); await take(40,3,2);
  await add('discoverable','Custody log','The transfer record identifies the sender, receiver and handoff time.'); await take(62,4,2);
  await add('discoverable','Label mismatch','Show where the scanned label and the expected identity differ.'); await take(83,5,2);
  await add('activity','Audit a transfer','Read the transfer record with the receiving team.'); await take(102,6,2);
  await add('activity','Rescan a label','Compare the second read with the stored specimen identifier.'); await take(120,7,2);
  await connect('discoverable','Custody log','Trace handoffs'); await take(140,7,3);
  await connect('discoverable','Label mismatch','Verify identity'); await take(155,7,4);
  await connect('activity','Audit a transfer','Custody log'); await take(172,7,5);
  await connect('activity','Rescan a label','Label mismatch'); await take(190,7,6);
  await app.close();
  const fps=30,frames=240;
  async function film(portrait) {
    const size=portrait?{width:1080,height:1350}:{width:1920,height:1080};
    const name=portrait?'poda-four-columns-portrait':'poda-four-columns';
    const page=await browser.newPage({viewport:size});
    await page.setContent('<style>*{box-sizing:border-box}html,body{margin:0;overflow:hidden;background:#0b1929}svg{display:block;font-family:system-ui,sans-serif}</style><main></main>');
    await page.evaluate(async ({snapshots,portrait,size,geometryURL})=>{
      const {diagramArrowPath}=await import(geometryURL);
      const ns='http://www.w3.org/2000/svg',make=(tag,attrs)=>{const el=document.createElementNS(ns,tag);for(const [key,value]of Object.entries(attrs))el.setAttribute(key,value);return el};
      const w=size.width,h=size.height,pad=portrait?27:90,gap=portrait?49:68,cw=(w-2*pad-3*gap)/4,ch=portrait?188:142;
      const colors=['#5EE2CF','#FFD65D','#9CB0FF','#FF8F73'],inks='#142332',bg='#0b1929';
      const titles=['Purpose','Objectives','Discoverables','Activities'];
      const X=i=>pad+i*(cw+gap),base=portrait?335:445,rise=portrait?107:25,spacing=ch+(portrait?44:45);
      const stage=document.querySelector('main');
      const layers=snapshots.map((s,index)=>{
        const doc=new DOMParser().parseFromString(s.svg,'text/html');
        const svg=document.importNode(doc.querySelector('svg'),true);
        Object.entries({width:w,height:h,viewBox:'0 0 '+w+' '+h}).forEach(([k,v])=>svg.setAttribute(k,v));
        svg.style.cssText='position:absolute;inset:0;';
        const background=svg.querySelector(':scope > rect');
        for(const [k,v]of Object.entries({x:0,y:0,width:w,height:h,rx:0,fill:bg}))background.setAttribute(k,v);
        const baseG=make('g',{});background.after(baseG);
        for(let x=0;x<w;x+=44)baseG.append(make('path',{d:'M'+x+' 0V'+h,stroke:'#6A9DAB','stroke-opacity':'.055'}));
        for(let y=0;y<h;y+=44)baseG.append(make('path',{d:'M0 '+y+'H'+w,stroke:'#6A9DAB','stroke-opacity':'.055'}));
        const label=make('text',{x:pad,y:portrait?188:245,fill:'#ecf5f7','font-size':portrait?94:106,'font-weight':780,'letter-spacing':-5});
        label.textContent='PODA';baseG.append(label);
        const yTitle=portrait?292:365;
        const hs=[...svg.querySelectorAll(':scope > text')];
        hs.forEach((el,i)=>{
          el.textContent=titles[i];
          for(const [k,v]of Object.entries({x:X(i),y:yTitle,fill:colors[i],'font-size':portrait?29:39,'font-weight':740,'letter-spacing':-.8}))el.setAttribute(k,v);
          baseG.append(make('path',{d:'M'+X(i)+' '+(yTitle+20)+'h'+cw,stroke:colors[i],'stroke-width':portrait?5:6}));
          baseG.append(make('path',{d:'M'+X(i)+' '+(yTitle+29)+'V'+(base+3*rise+spacing+ch+42),stroke:colors[i],'stroke-width':1.5,'stroke-opacity':'.22','stroke-dasharray':'2 9'}));
        });
        const positions=new Map(), counts=new Map();
        const nodes=[...svg.querySelectorAll('g[data-id]')];
        for(const n of nodes) {
          const col=['purpose','objective','discoverable','activity'].indexOf(n.dataset.type);
          const row=counts.get(col)||0;counts.set(col,row+1);
          const x=X(col),y=base+col*rise+row*spacing;
          const rect=n.querySelector('rect'),oldx=+rect.getAttribute('x'),oldy=+rect.getAttribute('y');
          positions.set(oldx+','+oldy,{x,y,col,id:n.dataset.id});
          for(const [k,v]of Object.entries({x,y,width:cw,height:ch,rx:portrait?13:16,fill:colors[col],stroke:bg,'stroke-width':2.5})) rect.setAttribute(k,v);
          const words=[...n.querySelectorAll('text')],status=words.shift();
          for(const [k,v]of Object.entries({x:x+16,y:y+30,fill:inks,'font-size':portrait?19:23,'font-weight':630}))status.setAttribute(k,v);
          const title=words.map(el=>el.textContent).join(' ');let lines=[''];
          const limit=portrait?11:18;
          for(const word of title.split(' ')){let i=lines.length-1;const next=[lines[i],word].filter(Boolean).join(' ');if(lines[i]&&next.length>limit)lines.push(word);else lines[i]=next;}
          words.forEach(el=>el.remove());
          lines.forEach((line,i)=>{
            const el=make('text',{x:x+16,y:y+75+i*(portrait?40:43),fill:inks,'font-size':portrait?33:41,'font-weight':740,'letter-spacing':-1.1});
            el.textContent=line;n.append(el);
          });
        }
        const defs=svg.querySelector('defs');
        defs.querySelector('marker').remove();
        const edges=[...svg.querySelectorAll(':scope > path[marker-end]')];
        for(const [edgeIndex,path] of edges.entries()){
          // The native graph owns the relationship. Anchor the filmed arrow to the new card bounds.
          const coords=path.getAttribute('d').match(/-?\d+(?:\.\d+)?/g).map(Number);
          const a=positions.get((coords[0]-285)+','+(coords[1]-48)),b=positions.get(coords.at(-2)+','+(coords.at(-1)-48));
          if(!a||!b)throw Error('Source edge did not resolve against the native card positions');
          const lowerBranch=b.y-a.y>spacing;
          const start=lowerBranch?[a.x+cw*.83,a.y+ch]:[a.x+cw,a.y+ch*.66];
          const end=[b.x-1,b.y+ch*.40];
          const control1=lowerBranch?[start[0],end[1]]:[start[0]+gap*.52,start[1]];
          const control2=[end[0]-gap*.58,end[1]];
          const outline=diagramArrowPath({start,end,control1,control2,shaftWidth:portrait?4.5:5,
            headLength:portrait?15:17,headWidth:portrait?15:17});
          path.removeAttribute('marker-end');
          path.setAttribute('d',outline);
          path.setAttribute('stroke','none');
          path.setAttribute('fill','#E6FCF3');
          path.dataset.key=a.id+'~'+b.id;
          // Reveal the complete silhouette in drawing order, including the join at its neck.
          const clip=make('clipPath',{id:'edge-reveal-'+index+'-'+edgeIndex,clipPathUnits:'userSpaceOnUse'});
          const reveal=make('rect',{x:start[0]-4,y:0,width:end[0]-start[0]+8,height:h});
          clip.append(reveal);defs.append(clip);
          path.setAttribute('clip-path','url(#'+clip.id+')');
          path.reveal={rect:reveal,width:end[0]-start[0]+8};
        }
        stage.append(svg);svg.style.display='none';return {svg,frame:s.frame,nodes,edges};
      });
      let current=-1;
      window.seekPoda=f=>{
        let index=layers.findLastIndex(layer=>layer.frame<=f),layer=layers[index];
        if(current!==index){if(current>=0)layers[current].svg.style.display='none';layer.svg.style.display='block';current=index;}
        const t=Math.min(1,(f-layer.frame)/10),ease=1-Math.pow(1-t,3);
        const before=layers[index-1];
        for(const n of layer.nodes)if(before&&!before.nodes.some(p=>p.dataset.id===n.dataset.id)){
          n.style.opacity=String(ease);n.setAttribute('transform','translate(0 '+((1-ease)*20)+')');
        }
        for(const edge of layer.edges)if(before&&!before.edges.some(p=>p.dataset.key===edge.dataset.key)){
          edge.reveal.rect.setAttribute('width',String(edge.reveal.width*ease));
        }
      };
    },{snapshots,portrait,size,geometryURL});
    const encoder=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0','-an',
      '-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-threads','2','-preset','fast','-movflags','+faststart',resolve(out,name+'.mp4')],{stdio:['pipe','inherit','inherit']});
    const done=once(encoder,'close'),cdp=await page.context().newCDPSession(page);
    try {
      for(let f=0;f<frames;f++){
        await page.evaluate(f=>window.seekPoda(f),f);
        const shot=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:94});
        if(!encoder.stdin.write(Buffer.from(shot.data,'base64')))await once(encoder.stdin,'drain');
      }
    }finally{encoder.stdin.end();await page.close();}
    assert.equal((await done)[0],0);console.log(name,size,frames+' native-state animation frames');
  }
  await Promise.all([film(false),film(true)]);
} finally {await browser.close();}
