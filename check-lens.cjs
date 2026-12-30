// node check-lens.cjs [index.html | dist/Quant-Cat.html]
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href;
const errors=[];
(async()=>{
 const br=await chromium.launch({channel:'chrome',headless:true});
 try{
 async function create(width,height){
  const ctx=await br.newContext({viewport:{width,height},hasTouch:true,isMobile:width<700,reducedMotion:'reduce'});
  await ctx.setOffline(true);
  const p=await ctx.newPage();p.setDefaultTimeout(30000);
  p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>errors.push(r.url().slice(0,100)));
  await p.goto(url);return p;
 }
 async function sweep(width){
  const p=await create(width,width<600?620:850);
  const data=await p.evaluate(async width=>{
   const ids=Object.keys(CatLensRows),ns=Array(8).fill(0),bank=JSON.parse(document.getElementById('bank').textContent);
   const route=()=>localStorage.getItem('quant-cat.routes.v1'),before=route(),issues=[];
   let parts=0,proofs=0,terms=0;
   for(const q of bank){
    const id=q.ch+'-'+ ++ns[q.ch],r=CatLensRows[id];
    const verify=(ok,msg)=>{if(!ok&&issues.length<10)issues.push(id+' '+msg)};
    CatLens.open(id);
    const d=document.querySelector('.lnDesk[open]'),one=s=>d.querySelector(s),all=s=>Array.from(d.querySelectorAll(s));
    const fit=tag=>{
     for(const el of [d,...all('.lnWrap,.lnTopic,.lnPaper,.lnBrief,.lnPlot,.lnChart,.lnLegend,.lnNodes,.lnReply,.lnEnd,.lnNote,button')]){
      if(el.clientWidth)verify(el.scrollWidth<=el.clientWidth+1,tag+' width '+el.className+' '+el.scrollWidth+'/'+el.clientWidth);
     }
    };
    const termsIn=scope=>{
     for(const b of all(scope+' [data-cp-term]')){
      const before=localStorage.getItem('quant-cat.lens.v1');
      b.click();
      const note=b.closest('.cpHint').nextElementSibling;
      verify(note?.checkVisibility()&&note.textContent.startsWith(b.textContent)&&
       note.clientWidth+1>=note.scrollWidth,'term '+b.textContent);
      b.click();terms++;
      verify(note.hidden&&before===localStorage.getItem('quant-cat.lens.v1'),'term changed progress');
     }
    };
    fit('initial');
    verify(one('.lnPrompt p').textContent===q.q&&one('.lnBrief b').textContent===r[2],'prompt');
    verify(all('[data-l-part]').length===r.length-5,'parts');
    const targets=r[3].split('').map(Number);
    const pick=n=>{
     const b=one('[data-l-part="'+n+'"]');
     const shape=one('[data-l-plot="'+n+'"]');
     if(shape&&width>600)shape.dispatchEvent(new MouseEvent('click',{bubbles:true}));
     else b.click();
     verify(one('.lnReply p')?.textContent===r[n+4][2],'part reason '+n);
     verify(b.getAttribute('aria-pressed')===String(targets.includes(n)),'state '+n);
     termsIn('.lnReply');
     parts++;
    };
    const rest=r.slice(5).map((_,i)=>i+1).filter(n=>!targets.includes(n));
    if(width<600){rest.forEach(pick);fit('wrong')}
    targets.reverse().forEach(pick);
    verify(!one('.lnEnd').hidden&&one('.lnNote p')?.textContent===r[4],'summary');
    verify(one('.lnNote b').textContent.includes('★')===(width>600),'star');
    if(width>600)rest.forEach(pick);
    termsIn('.lnNote');
    const details=all('.lnEnd details');
    verify(details.every(el=>!el.open),'details should start closed');
    details.forEach(b=>b.open=true);
    termsIn('.lnEnd li');
    verify(details[1]?.querySelector('p').textContent===q.explain,'proof');proofs++;
    verify(all('.lnEnd li').every((li,i)=>li.querySelector('p').textContent===r[5+i][2]),'notes');
    fit('done');
    d.close();d.remove();if(proofs%16===0)await new Promise(ok=>setTimeout(ok,0));
   }
   const flags=Object.values(JSON.parse(localStorage.getItem('quant-cat.lens.v1')));
   return {total:ids.length,parts,proofs,terms,scores:flags.filter(v=>v===(width<600?5:3)).length,stable:route()===before,issues};
  },width);
  console.log(width,data);
  assert.equal(data.total,464);assert.ok(data.terms>0);assert.equal(data.proofs,464);assert.equal(data.scores,464);assert.ok(data.stable);
  assert.deepEqual(data.issues,[]);await p.context().close();
 }
 async function play(){
  const p=await create(360,740),l=s=>p.locator(s),tap=s=>l(s).first().tap();
  const store=(k='routes')=>p.evaluate(name=>JSON.parse(localStorage.getItem('quant-cat.'+name+'.v1')),k);
  const solve=async v=>{await l('.choice').filter({hasText:v+'%'}).tap();await tap('[data-action=check]')};
  const retry=async()=>{await p.reload();await tap('nav [data-action=review]');await tap('.item[data-q="4-1"]')};
  await tap('.place[data-ch="4"]');await tap('.item[data-q="4-1"]');await solve(50);await retry();
  const before=await store();
  await tap('[data-quiz-menu]');
  assert.ok(await l('#topbar #moreStudy').isVisible());
  assert.equal(await l('#moreStudy [data-l-open]').count(),0);
  await tap('#medalCase');await tap('[data-l-album]');
  await l('[data-l-mode]').selectOption('wrong');
  assert.equal(await l('[data-l-row]').count(),1);
  await tap('[data-l-row="4-1"]');
  await tap('[data-l-pin]');await tap('[data-l-part="4"]');
  assert.equal(await l('.lnOops').count(),1);
  await tap('[data-l-part="2"]');assert.equal(await l('[data-l-sum]').textContent(),'8%');
  await tap('[data-l-draw]');await l('.drawing .inkBar:not([inert])').waitFor();
  assert.ok((await l('.mkScratch').textContent()).includes(await l('.lnBrief b').textContent()));await tap('.drawing .shut');
  await tap('[data-l-part="1"]');await l('[data-l-part="3"]').press('Space');
  assert.equal(await l('[data-l-sum]').textContent(),'42%');
  assert.equal((await store('lens'))['4-1'],13);
  await tap('[data-l-again]');await tap('[data-l-part="1"]');await tap('[data-l-part="2"]');await tap('[data-l-part="3"]');
  assert.equal((await store('lens'))['4-1'],11);assert.deepEqual(await store(),before);
  await tap('[data-l-back]');assert.ok(await l('[data-l-row="4-1"]').isVisible());
  await tap('.lnDesk .shut');
  await p.waitForFunction(()=>document.activeElement.hasAttribute('data-l-album'));
  await tap('.trophyRoom .shut');
  await solve(58);assert.deepEqual((await store()).wrong,['4-1']);
  const text=await p.evaluate(()=>CatPlain['4-1']);
  assert.equal(await l('#response .lnShort').textContent(),text);
  assert.ok(!await l('#response [data-z-source]').isVisible());
  await tap('.lnFull summary');await tap('#response [data-z-quote]');await tap('.zkDesk .shut');
  await p.evaluate(()=>CatLens.open('4-1'));await tap('[data-l-show]');
  assert.equal((await store('lens'))['4-1'],11);
  await tap('.lnDesk .shut');
  await retry();await tap('[data-learn]');
  assert.equal(await l('dialog[open] [data-l-open],.lessonMore').count(),0);
  assert.equal(await l('.reading .lnPlain').textContent(),text);
  await tap('[data-learn]');
  await retry();await solve(58);assert.deepEqual((await store()).wrong,[]);
  await tap('[data-quiz-menu]');await tap('#medalCase');await tap('[data-l-album]');
  await l('[data-l-mode]').selectOption('pin');
  assert.equal(await l('[data-l-row]').count(),1);
  await tap('[data-l-row="4-1"]');await tap('[data-l-pin]');await tap('[data-l-menu]');await tap('[data-l-reset]');
  await tap('[data-l-page="1"]');assert.match(await l('.lnPages span').textContent(),/2 \/ 58/);
  await l('[data-l-find]').fill('谁能准时出港');await tap('[data-l-row="4-1"]');
  await tap('[data-l-menu]');await l('[data-l-type]').selectOption('line');await tap('[data-l-reset]');
  const b=await p.context().newPage();await b.goto(url);
  await b.evaluate(()=>localStorage.setItem('quant-cat.lens.v1',JSON.stringify({'1-1':8})));
  await p.waitForFunction(()=>document.querySelector('[data-l-row="1-1"]').textContent.includes('◆'));
  await tap('[data-l-row="1-1"]');assert.equal(await l('[data-l-pin]').getAttribute('aria-pressed'),'true');
  await b.evaluate(()=>localStorage.removeItem('quant-cat.lens.v1'));
  await l('[data-l-pin][aria-pressed=false]').waitFor();
  await p.context().close();
  console.log('PASS tap, keyboard, drawing, short and full readings, retry, review, filters, two tabs and reload');
 }
 async function practical(){
  const p=await create(320,640),click=s=>p.locator(s).first().evaluate(b=>b.click());
  async function task(id){
   const result=await p.evaluate(id=>{
    const key='quant-cat.'+(id.startsWith('lab')?'routes':'harbor')+'.v1',before=localStorage.getItem(key);
    const r=CatLensExtra[id];
    document.querySelector('[data-l-extra]').click();
    const d=document.querySelector('.lnDesk[open]'),one=s=>d.querySelector(s);
    for(const n of r[3])one('[data-l-part="'+n+'"]').click();
    const ok=d.scrollWidth<=d.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1&&one('.lnBrief b').textContent===r[2]&&
      one('.lnNote p').textContent===r[4]&&one('.lnEnd details:last-of-type p').textContent.length>5&&
      JSON.parse(localStorage.getItem('quant-cat.lens.extra.v1'))[id]===3&&before===localStorage.getItem(key);
    d.close();d.remove();return ok;
   },id);
   assert.ok(result,id);
  }
  for(let n=0;n<6;n++){
   const labs=p.locator('nav [data-action=labs]'),menu=p.locator('[data-site-menu]');
   if(await labs.isHidden()&&await menu.isVisible())await menu.tap();
   await labs.tap();
   await p.locator('.item[data-lab="'+n+'"]').tap();
   await task('lab-'+(n+2));
  }
  await p.goto(url.endsWith('index.html')?new URL('lab.html',url).href:url+'#lab');
  await p.locator('#tradePaper').waitFor();
  await p.evaluate(()=>localStorage.setItem('quant-cat.harbor.v1',JSON.stringify({done:Array.from({length:12},(_,i)=>i)})));
  await p.reload();await p.locator('#tradePaper').waitFor();
  for(let j=0;j<12;j++){
   await click('#map');await click('.leveltile[data-go="'+j+'"]');await task('trade-'+j);
   await click('.toggle');await task('trade-'+(j+12));
  }
  await p.context().close();console.log('PASS all 30 practical diagrams offline, regular and bonus, scores unchanged');
 }
 await practical();await play();await sweep(320);await sweep(1280);
 assert.deepEqual(errors,[]);console.log('All lens checks passed');
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
