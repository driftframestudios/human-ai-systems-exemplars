import '../../../tools/node-runtime-admission.mjs';
import { chromium } from 'playwright';
import {createNativeAboutFixture} from '../../../tests/native-investment-studio/browser-fixture.mjs';
import { readFile,mkdir,writeFile } from 'node:fs/promises';
import {resolve,extname} from 'node:path';
const root=resolve(import.meta.dirname,'../../..');
const route='/context-canvas-project-surface/context-canvas/index.html';
import assert from 'node:assert/strict';
const destination=process.argv[2];
if(!destination) throw Error('Supply a temporary directory for captured frames.');
await mkdir(destination,{recursive:true});
const browser=await chromium.launch();
try {
const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1.5});
const fixture=createNativeAboutFixture(await readFile(resolve(root,'.'+route),'utf8'));
const types={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.svg':'image/svg+xml','.css':'text/css','.json':'application/json','.webp':'image/webp','.woff2':'font/woff2'};
await page.route('**/*',async req=>{const u=new URL(req.request().url());if(u.hostname!=='studio.local')return req.abort();try{await req.fulfill({body:u.pathname===route?fixture:await readFile(resolve(root,'.'+decodeURIComponent(u.pathname))),contentType:types[extname(u.pathname)]||'application/octet-stream'})}catch{await req.fulfill({status:404,body:''})}});
await page.goto('http://studio.local'+route);
await page.locator('[data-native-ready="true"]').waitFor();
await page.locator('[data-native-chapter=coordination]').click();
await page.getByRole('button',{name:'Sprint 2 Open sprint detail',exact:true}).click();
await page.getByRole('button',{name:/Prototype pairing, session 1, Sprint 2/}).first().click();
const editor=page.locator('[data-rack-editor-kind="session"]');
const title=editor.getByRole('heading',{name:'Session settings · Prototype pairing · Session 1'});
await title.waitFor();
await page.evaluate(()=>document.fonts.ready);
await page.waitForTimeout(450);
await editor.evaluate(n=>scrollTo({top:scrollY+n.getBoundingClientRect().top-210,behavior:'instant'}));
await page.waitForTimeout(300);
const choice=value=>editor.locator('[data-occurrence-field=periodId][value="period-'+value+'"]');
const hours=editor.getByRole('slider',{name:'Hours dial'});
const minutes=editor.getByRole('slider',{name:'Minutes dial'});
const dials=await editor.locator('.native-time__quantities').boundingBox();
const keys=await choice(2).locator('xpath=../..').boundingBox();
const heading=await title.boundingBox();
await writeFile(resolve(destination,'boxes.json'),JSON.stringify({dials,keys,heading}));
const save=(name,i)=>page.screenshot({path:resolve(destination,name+'-'+String(i).padStart(3,'0')+'.jpg'),type:'jpeg',quality:97});
async function twist(knob,from,to,steps,first){
  const box=await knob.boundingBox();
  const center=[box.x+box.width/2,box.y+box.height/2];
  const r=box.width*.32, max=Number(await knob.getAttribute('max'));
  for(let j=0;j<=steps;j++){
    const fraction=j/steps;
    const value=from+(to-from)*fraction;
    const angle=(-135+value*270/max)*Math.PI/180;
    await page.mouse.move(center[0]+Math.sin(angle)*r,center[1]-Math.cos(angle)*r);
    if(j===0) await page.mouse.down();
    await save('dials',first+j);
  }
  await page.mouse.up();
  assert.equal(Number(await knob.inputValue()),to);
}
assert.equal(await hours.inputValue(),'1');
assert.equal(await minutes.inputValue(),'0');
for(let i=0;i<6;i++) await save('dials',i);
await twist(hours,1,8,22,6);
for(let i=29;i<34;i++) await save('dials',i);
await twist(minutes,0,15,11,34);
await twist(minutes,15,0,12,46);
for(let i=59;i<66;i++) await save('dials',i);
assert.equal(await hours.inputValue(),'8');
assert.equal(await minutes.inputValue(),'0');
assert.ok(await choice(2).isChecked());
for(let i=0;i<48;i++){
  if(i===9 || i===30){
    const selected=i===9?3:2;
    await choice(selected).locator('..').click();
    assert.ok(await choice(selected).isChecked());
    assert.equal(await choice(selected===3?2:3).isChecked(),false);
  }
  await save('sprints',i);
}
} finally { await browser.close(); }
