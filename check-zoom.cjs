// node check-zoom.cjs dist/Quant-Cat.html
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
  const p=await ctx.newPage();p.setDefaultTimeout(30000);
  p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>errors.push(r.url().slice(0,100)));
  await p.goto(url);return p;
 }
 async function sweep(width){
  const p=await create(width,width<700?620:925);
  const r=await p.evaluate(async width=>{
   const bank=JSON.parse(document.getElementById('bank').textContent),ns=Array(8).fill(0);
   const route=()=>localStorage.getItem('quant-cat.routes.v1'),before=route();
   const host=document.createElement('div');host.className='explanation';
   host.style.cssText='position:absolute;left:0;top:0;width:min(680px,95vw)';document.body.append(host);
   const issues=[];
   let total=0,why=0,checks=0,terms=0;
   for(const q of bank){
    const k=q.key=q.ch+'-'+ ++ns[q.ch],row=CatZoomRows[k];
    const verify=(ok,s)=>{if(!ok&&issues.length<16)issues.push(k+' '+s)};
    const text=document.createElement('div');text.textContent=q.explain;host.replaceChildren(text);
    CatZoom.attach(text,q,true);
    verify(text.textContent===q.explain&&text.querySelector('[data-z-quote]').textContent===row[0],'link');
    verify(!host.querySelector('[data-z-open],.zkInvite'),'duplicate replay');
    text.querySelector('[data-z-quote]').click();
    const d=document.querySelector('.zkDesk[open]'),get=s=>d.querySelector(s),all=s=>[...d.querySelectorAll(s)],click=s=>get(s).click();
    const fit=phase=>{
     const ids=all('.zkFilm [data-cp-term]').map(btn=>btn.dataset.cpTerm);
     verify(new Set(ids).size===ids.length,phase+' duplicate definition');
     for(const el of [d,host,...all('.zkWrap,.zkScene,.zkScene>div,.zkFilm,.zkStep,.zkReply,.zkCheck,.zkActions,button')]){
      if(el.clientWidth)verify(el.scrollWidth<=el.clientWidth+1,phase+' overflow '+el.className);
     }
    };
    verify(get('.zkScene b').textContent===row[1]&&get('.zkGiven p').textContent===row[2],'opening');
    verify(get('.zkText mark').textContent===row[0]&&all('.zkText p')[1].textContent===q.explain,'full text');
    const pick=i=>all('[data-z-pick]').find(el=>el.querySelector('span').textContent===row[i]).click();
    const define=selector=>{
     for(const btn of all(selector+' [data-cp-term]')){
      const box=btn.closest('.cpHint'),source=box.textContent;
      const initial=localStorage.getItem('quant-cat.zoom.v1');
      btn.click();
      const note=box.nextElementSibling;
      verify(note?.classList.contains('cpNote')&&!note.hidden&&note.textContent.startsWith(btn.textContent),'open term');
      verify(btn.getAttribute('aria-expanded')==='true'&&box.textContent===source,'preserve step');
      verify(note&&note.scrollWidth<=note.clientWidth+1&&d.scrollWidth<=d.clientWidth+1,'definition width');
      btn.click();
      verify(note?.hidden&&btn.getAttribute('aria-expanded')==='false','close term');
      verify(initial===localStorage.getItem('quant-cat.zoom.v1'),'lookups changed progress');
      terms++;
     }
    };
    fit('start');define('.zkGiven');
    if(width<700){
     pick(4);verify(get('.zkMiss p').textContent===row[5]&&get('.zkStruck').disabled,'feedback');
     verify(document.activeElement.getAttribute('aria-describedby')===get('.zkMiss').id&&!!get('.zkMiss').id,'accessible retry');fit('retry');define('.zkMiss');
    }
    pick(3);verify(get('.zkRight').textContent===row[3]&&get('.zkGood p').textContent===row[5],'why');why++;define('.zkMethod');fit('why');
    click('[data-z-check]');verify(get('.zkCheck p').textContent===row[6],'verification');checks++;verify(!get('.zkComplete'),'unneeded status');fit('summary');define('.zkCheck');
    click('[data-z-fold]');verify(!get('.zkRight')&&!get('.zkGood')&&!!get('.zkCheck'),'hide only middle');fit('folded');
    click('[data-z-fold]');verify(get('.zkRight').textContent===row[3],'restore');
    d.close();d.remove();total++;if(total%16===0)await new Promise(ok=>setTimeout(ok,0));
   }
   const marks=Object.values(JSON.parse(localStorage.getItem('quant-cat.zoom.v1')));
   return {total,why,checks,terms,badges:marks.filter(s=>s===(width<700?5:3)).length,stable:before===route(),issues};
  },width);
  console.log(width,r);const {terms,...reading}=r;assert.ok(terms>0);assert.deepEqual(reading,{total:464,why:464,checks:464,badges:464,stable:true,issues:[]});await p.context().close();
 }
 async function routes(){
  const p=await create(360,740),l=s=>p.locator(s),tap=s=>l(s).first().tap();
  const home=async()=>{await tap('[data-quiz-menu]');await tap('nav [data-action=home]')};
  const enter=async()=>{await tap('.place[data-ch="4"]');await tap('.item[data-q="4-1"]')};
  const solve=async n=>{await l('.choice').filter({hasText:n+'%'}).tap();await tap('[data-action=check]')};
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('quant-cat.routes.v1')));
  const retry=async()=>{await p.reload();await tap('nav [data-action=review]');await tap('.item[data-q="4-1"]')};
  const total=async()=>p.evaluate(()=>JSON.parse(localStorage.getItem('quant-cat.zoom.v1'))['4-1']);
  const next=async()=>{const v=await p.evaluate(()=>CatZoomRows['4-1'][3]);await l('[data-z-pick]').filter({hasText:v}).press('Enter');await tap('[data-z-check]')};
  await enter();await solve(50);assert.deepEqual((await state()).wrong,['4-1']);await retry();
  await tap('[data-learn]');
  assert.ok(await l('.reading').isVisible());
  assert.ok(await l('.reading [data-z-quote]').isHidden());
  assert.equal(await l('.reading [data-z-open],.reading .zkInvite,.reading .lnTip,.lessonMore').count(),0);
  await tap('.reading .cpStudyProof summary');
  await l('.reading [data-z-quote]').press('Space');await tap('[data-z-pin]');assert.equal(await total(),8);
  await tap('.zkText summary');const intro=await l('.zkGiven p').textContent();await tap('[data-z-draw]');
  await l('.drawing .inkBar:not([inert])').waitFor();
  assert.ok((await l('.mkScratch').textContent()).endsWith(intro));await tap('.drawing .shut');
  await tap('[data-z-show]');
  const method=await l('.zkRight').textContent();await tap('[data-z-draw]');
  await l('.drawing .inkBar:not([inert])').waitFor();
  assert.ok((await l('.mkScratch').textContent()).endsWith(method));await tap('.drawing .shut');
  await tap('[data-z-check]');assert.equal(await total(),13);
  const check=await l('.zkCheck p').textContent();await tap('[data-z-draw]');
  await l('.drawing .inkBar:not([inert])').waitFor();
  assert.ok((await l('.mkScratch').textContent()).endsWith(check));await tap('.drawing .shut');
  await tap('[data-z-retry]');await next();assert.equal(await total(),11);
  await tap('[data-z-back]');assert.ok(await l('.reading [data-z-quote]').evaluate(n=>document.activeElement===n));
  await tap('[data-learn]');await solve(58);assert.deepEqual((await state()).wrong,['4-1']);
  assert.equal(await l('#response .answerMore,#response .caseLinks,#response [data-z-open]').count(),0);
  assert.ok(await l('#response [data-z-quote]').isHidden());
  await tap('#response .lnFull summary');await tap('#response [data-z-quote]');await tap('[data-z-show]');assert.equal(await total(),11);
  await tap('[data-z-menu]');await l('[data-z-mode]').selectOption('pin');assert.equal(await l('[data-z-id]').count(),1);
  await tap('[data-z-id="4-1"]');await tap('[data-z-pin]');assert.equal(await total(),3);
  await tap('[data-z-menu]');await tap('[data-z-clear]');await tap('[data-z-page="1"]');
  assert.match(await l('.zkPages span').textContent(),/2 \/ 47/);
  for(const query of ['8% 被算了两次',method,check]){
   await l('[data-z-search]').fill(query);assert.ok(await l('[data-z-id="4-1"]').isVisible());
  }
  await tap('.zkDesk .shut');await retry();await solve(58);assert.deepEqual((await state()).wrong,[]);
  await home();await tap('#medalCase');await tap('[data-puzzle-album]');
  await l('[data-proof-ch]').selectOption('4');await l('[data-proof-q]').selectOption('4-1');await tap('[data-start-puzzle]');
  while(await l('[data-proof-card]').count()){
   const i=await l('.proofSteps .placed').count();await tap('[data-proof-card="'+i+'"]');
  }
  await tap('.proofPrize [data-z-open]');await next();await tap('[data-z-back]');
  assert.ok(await l('.proofFinal').isVisible());
  await tap('[data-proof-exit]');await tap('[data-close-photo]');await tap('.trophyRoom .shut');
  await p.evaluate(()=>CatZoom.open());await l('[data-z-mode]').selectOption('star');assert.equal(await l('[data-z-id]').count(),1);
  await tap('.zkDesk .shut');await p.context().close();console.log('PASS mobile, keyboard, scratch, review, bookmarks, album, puzzle and reload');
 }
 async function tabs(){
  const p=await create(1120,740),ctx=p.context(),other=await ctx.newPage();await other.goto(url);
  await p.click('.place[data-ch="1"]');await p.click('.item[data-q="1-3"]');
  const answers=await p.evaluate(()=>JSON.parse(document.getElementById('bank').textContent).filter(q=>q.ch===1)[2].options);
  const labels=await p.locator('.choice span').allTextContents();
  for(const i of [1,0]){
   assert.ok(labels.includes(answers[i]));
   await p.locator('.choice').nth(labels.indexOf(answers[i])).click();await p.click('[data-action=check]');
  }
  await p.click('[data-quiz-menu]');
  assert.ok(await p.locator('#moreStudy [data-case-key="1-3"]').isVisible());
  await p.click('[data-quiz-menu]');
  await p.evaluate(()=>CatManga.album());
  const write=async value=>{
   await other.evaluate(v=>{for(const type of ['cards','photo','detectives']){
    const id='quant-cat.'+type+'.v1';if(v)localStorage.setItem(id,JSON.stringify(v));else localStorage.removeItem(id);
   }},value);
   await p.waitForFunction(v=>{
    const node=document.createElement('div');node.innerHTML=CatManga.cardButton()+CatPuzzle.door();
    const count=(v?1:0)+' / 464';
    return node.querySelector('[data-open-album]').textContent.includes(count)&&
     node.querySelector('[data-puzzle-album]').textContent.includes(count)&&
     document.querySelector('#moreStudy [data-case-key]').classList.contains('closedCase')===(v==='1-3')&&
     (v?document.querySelector('.pocketAlbum .postcardTop small')?.textContent===v:!!document.querySelector('.emptyAlbum'));
   },value?.[0]||null);
  };
  await write(['1-3']);await write(null);await write(['1-2']);
  await p.click('.pocketAlbum .shut');await p.click('#response .lnFull summary');await p.click('#response [data-z-quote="1-3"]');
  await other.evaluate(()=>localStorage.setItem('quant-cat.zoom.v1',JSON.stringify({'1-3':8})));
  await p.locator('[data-z-pin][aria-pressed=true]').waitFor();
  await p.click('[data-z-pin]');await other.waitForFunction(()=>localStorage.getItem('quant-cat.zoom.v1')==='{}');
  await p.click('[data-z-menu]');await p.locator('[data-z-id="1-1"]').focus();
  await other.evaluate(()=>localStorage.setItem('quant-cat.zoom.v1',JSON.stringify({'1-1':8})));
  await p.waitForFunction(()=>document.querySelector('[data-z-id="1-1"] i').textContent.includes('◆'));
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.zId),'1-1');
  await p.locator('[data-z-mode]').selectOption('pin');await p.locator('[data-z-id="1-1"]').focus();
  await other.evaluate(()=>localStorage.removeItem('quant-cat.zoom.v1'));
  await p.locator('[data-z-clear]').waitFor();
  assert.equal(await p.evaluate(()=>document.activeElement.className),'zkFound');
  await ctx.close();console.log('PASS album replacement, removal, two-tab bookmark sync and keyboard focus');
 }
 await tabs();await routes();await sweep(320);await sweep(1280);assert.deepEqual(errors,[]);console.log('All zoom checks passed');
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
