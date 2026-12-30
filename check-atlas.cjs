// node check-atlas.cjs [index.html | dist/Quant-Cat.html] • Playwright, installed Chrome
'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {data,samples}=require('./figures.js').CatFigures;
const url=pathToFileURL(resolve(process.argv[2]||'index.html')).href;
const invalid=/NaN|Infinity|undefined|\[object Object\]/;
let variations=0,groups=0,ranges=0;
for(const [key,d] of data){
 assert.ok(d.title,key);
 if(d.type==='range'){
  ranges++;
  const points=samples(d);
  assert.ok(points.length>=2&&points.at(-1).x===d.max&&points.some(p=>p.x===d.start),key);
  for(const {x,y} of points){
   const note=d.note(x);
   assert.ok(Number.isFinite(y)&&typeof note==='string'&&note.trim()&&!invalid.test(note),key+' '+x);
   variations++;
  }
 }else{
  assert.ok(['branch','flow','matrix','tiles','bars','plot','scale'].includes(d.type),key);
  assert.ok(d.cases.length>=2&&new Set(d.cases.map(c=>c[2])).size===d.cases.length,key);
  for(const [name,v,why] of d.cases){
   assert.ok(name&&why&&!invalid.test(why),key);
   if(d.type==='tiles')assert.ok(Number.isInteger(v)&&v>=0&&v<=25,key);
   if(['bars','scale','plot'].includes(d.type))assert.ok(Number.isFinite(v),key);
   if(d.type==='matrix')assert.ok(v.every(row=>row.length===v[0].length),key);
   groups++;
  }
 }
}
console.log({ranges,variations,groups});
async function medals(browser){
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(7000);
 const el=s=>p.locator(s),click=s=>el(s).click();
 await p.goto(url);
 await click('#medalCase');assert.equal(await el('.pinGrid .dimmed').count(),16);await click('.shut');
 // Restore an old save without manufacturing any achievement metadata.
 await p.evaluate(()=>localStorage.setItem('quant-cat.routes.v1',JSON.stringify({won:['1-1','1-2','1-3','1-4','1-5'],wrong:['2-1'],labs:[2,3,4,5,6,7],treasures:1,last:'2-1'})));
 await p.reload();await click('#medalCase');
 assert.equal(await el('.pinGrid button:not(.dimmed)').count(),4);
 await click('[data-pin="0"]');await click('[data-wear]');await click('[data-filter=lit]');
 assert.equal(await el('.pinGrid button').count(),4);
 await click('[data-filter=off]');assert.equal(await el('.pinGrid button').count(),12);
 await click('[data-try]');
 assert.equal(await el('.sidebar h2').textContent(),'五猫分赃');
 if(await el('#moreStudy').isHidden())await click('[data-quiz-menu]');
 await click('#moreStudy [data-draw]');await el('.inkBar:not([inert])').waitFor();
 const b=await el('canvas').boundingBox();await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
 await click('.drawing .studyGo');
 await click('[data-learn]');await click('[data-open-lesson="1"]');await click('[data-practice]');await click('.shut');
 await el('.choice').filter({hasText:'28 枚'}).click();await click('[data-action=check]');
 const route=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('quant-cat.routes.v1')));
 assert.deepEqual((await route()).wrong,['2-1']);
 await click('[data-quiz-menu]');await click('nav [data-action=review]');await click('.item[data-q="2-1"]');
 await el('.choice').filter({hasText:'28 枚'}).click();await click('[data-action=check]');
 assert.deepEqual((await route()).wrong,[]);
 await p.reload();assert.match(await el('#medalCase').getAttribute('title'),/橘港新星/);
 await click('#medalCase');assert.equal(await el('.pinGrid button:not(.dimmed)').count(),6);
 for(const id of [12,13])assert.equal(await el('[data-pin="'+id+'"].dimmed').count(),0);
 assert.match(await el('.pinTrip').textContent(),/1 \/ 464/);
 await click('.shut');await click('.place[data-ch="4"]');await click('.item[data-q="4-1"]');await click('[data-learn]');
 await click('[data-open-lesson="1"]');assert.equal(await el('[data-compare],[data-predict],[data-origin]:visible').count(),0);await click('[data-stepx="1"]');
 const surface=el('.touchPlot svg'),a=await surface.boundingBox();
 await p.touchscreen.tap(a.x+a.width*.8,a.y+a.height*.4);
 assert.ok(Number(await el('output').textContent())>12);
 await click('[data-origin]');assert.equal(await el('output').textContent(),'8');
 await click('.shut');await click('[data-quiz-menu]');await click('#medalCase');assert.match(await el('.pinTrip').textContent(),/2 \/ 464/);
 assert.deepEqual(errors,[]);await p.close();console.log('Medals, old progress, mistake repair, equip, reload, touch, compare and reset passed');
}
async function tour(browser,width){
 const p=await browser.newPage({viewport:{width,height:width<600?760:900},hasTouch:width<600,isMobile:width<600,reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('requestfailed',r=>errors.push(r.url().slice(0,120)));
 await p.goto(url);
 const result=await p.evaluate(()=>{
  const ids=Array(8).fill(0),bank=JSON.parse(document.getElementById('bank').textContent);
  let checked=0,scenes=0;
  const kinds={},issues=[];
  for(const q of bank){
   q.key=q.ch+'-'+(++ids[q.ch]);
   const bad=message=>issues.push(q.key+' '+message);
   try{
    const tools=document.createElement('div');
    tools.innerHTML=CatStudy.buttons(q);
    if(tools.querySelector('[data-learn]')?.textContent.trim()!=='讲解')bad('entry');
    // The atlas covers every experiment, including those outside the main quiz.
    const d=CatStudy.lesson(q,null,{parts:'ce',initial:1});
    const one=s=>d.querySelector(s),click=s=>one(s).click();
    const validate=()=>{
     if(d.scrollWidth>d.clientWidth+1)bad('overflow');
     if(/NaN|Infinity|undefined|\[object Object\]/.test(d.innerHTML))bad('invalid UI');
     if(!CatAnswerLines[q.key]&&!one('.answerKey').textContent.replace(/[\s／]/g,c=>c==='／'?'/':'').includes(q.options[0].replace(/[\s／]/g,c=>c==='／'?'/':'')))bad('answer');
    };
    if(one('[data-strip="1"]').getAttribute('aria-pressed')!=='true'||!one('.comicPanel,.experimentBox').checkVisibility())bad('hidden experiment');
    const def=CatFigures.data.get(q.key);
    const kind=def?.type||(one('.comicPanel')?'comic':'demo');kinds[kind]=(kinds[kind]||0)+1;
    if(def){
     if(!one('.figSurface svg,.matrixGrid,.tileSet'))bad('no drawing');
     const sc=one('.extraFig').innerHTML;
     if(sc)scenes++;
     const before=one('.figNote').textContent;
     if(kind==='range'){
      if(one('output').textContent!==String(def.start)&&Number(one('output').textContent)!==def.start)bad('wrong start');
      const slider=one('.figRange input');
      const move=v=>{slider.value=v;slider.dispatchEvent(new Event('input',{bubbles:true}))};
      click('[data-compare]');
      for(const v of [def.min,def.max]){
       move(v);
       if(!one('.figNote').textContent||one('.figDelta').hidden)bad('missing readout');
       if(Number(one('output').textContent)!==v)bad('mismatched parameter');
       validate();
      }
      click('[data-origin]');
      if(one('.figNote').textContent!==before||!one('.figDelta').hidden)bad('reset');
     }else{
      let i=0;
      for(const b of d.querySelectorAll('[data-case]')){
       b.click();
       if(b.getAttribute('aria-pressed')!=='true'||one('.figNote').textContent!==def.cases[i++][2])bad('case');
       validate();
      }
      if(before===one('.figNote').textContent||i!==def.cases.length)bad('inactive');
     }
    }else if(one('.comicPanel'))click('[data-practice]');
    else if(one('.demoControl input')){
      const s=one('.demoControl input');s.value=s.max;s.dispatchEvent(new Event('input',{bubbles:true}));
    }else click('.demoControl button');
    validate();if(!CatMedals.seen(q.key))bad('footprint');
    click('[data-strip="2"]');
    if(!one('.answerKey').checkVisibility())bad('hidden answer');
    validate();
    d.close();d.remove();checked++;
   }catch(e){bad(String(e));document.querySelector('dialog[open]')?.remove()}
  }
  return {checked,scenes,kinds,issues:[...new Set(issues)].slice(0,35)};
 });
 console.log(width,result);assert.deepEqual(errors,[]);assert.deepEqual(result.issues,[]);assert.equal(result.checked,464);
 await p.locator('#medalCase').click();
 assert.match(await p.locator('.pinTrip').textContent(),/464 \/ 464/);
 assert.equal(await p.locator('.pinGrid button:not(.dimmed)').count(),2,'exploring alone does not solve');
 await p.close();
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{await medals(b);for(const w of [320,1280])await tour(b,w)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
