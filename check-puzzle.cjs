// node check-puzzle.cjs [index.html | dist/Quant-Cat.html] with Playwright and Chrome
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(resolve(process.argv[2]||'index.html')).href;
const photo='quant-cat.photo.v1';
async function check(browser,width,height){
 const phone=width<600,errors=[];
 const p=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,reducedMotion:'reduce',locale:'zh-CN'});
 p.setDefaultTimeout(12000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('requestfailed',r=>errors.push(r.url().slice(0,90)));
 const el=s=>p.locator(s),click=s=>phone?el(s).tap():el(s).click();
 const album=async()=>{await click('#medalCase');await click('[data-puzzle-album]')};
 await p.goto(url);
 // Keep a real mistake and a shuffled, unanswered question during the entire run.
 await click('.place[data-ch="2"]');await click('.item[data-q="2-1"]');
 await click('.choice:has-text("27 枚")');await click('[data-action=check]');
 await p.evaluate(k=>localStorage.setItem(k,'{bad json'),photo);
 await p.reload();await click('nav [data-action="review"]');await click('.item[data-q="2-1"]');
 const result=await p.evaluate(key=>{
  const bank=JSON.parse(document.getElementById('bank').textContent),seq=Array(8).fill(0);
  const state=()=>['routes','post','cards','medals','detectives'].map(name=>localStorage.getItem('quant-cat.'+name+'.v1'));
  const before=JSON.stringify(state()),choices=()=>document.getElementById('options').innerHTML,order=choices();
  const done=new Set(),issues=[],sizes={};
  let count=0,shuffled=0,placed=0;
  if(document.querySelector('#moreStudy [data-story-puzzle]'))throw Error('duplicate quiz link');
  CatPuzzle.album();
  const book=document.querySelector('.photoAlbum[open]');
  const select=book.querySelector('[data-proof-q]'),go=book.querySelector('[data-start-puzzle]');
  if(book.querySelector('[data-proof-mode]').value!=='todo'||select.options.length!==bank.length)throw Error('missing unsolved puzzles');
  for(const q of bank){
   q.key=q.ch+'-'+(++seq[q.ch]);q.n=seq[q.ch];
   const expect=(ok,what)=>{if(!ok)throw Error(q.key+' '+what)};
   try{
    const parts=CatProofPieces(q),n=parts.length;
    expect(parts.join('')===q.explain,'altered source');
    expect(n>=2&&n<=6&&parts.every(s=>s.trim()),'bad split '+n);
    sizes[n]=(sizes[n]||0)+1;
    select.value=q.key;
    expect(book.open&&select.value===q.key&&!go.disabled,'wrong exercise');
    go.click();
    const d=document.querySelector('dialog.proofTable[open]');
    const one=s=>d.querySelector(s),all=s=>[...d.querySelectorAll(s)],tap=s=>one(s).click();
    const card=i=>'[data-proof-card="'+i+'"]';
    const deck=()=>all('[data-proof-card]').map(b=>Number(b.dataset.proofCard));
    const meter=i=>one('[data-step-count]').textContent===i+' / '+n+' 格'&&all('.proofMeters .lit').length===i;
    const fits=()=>d.scrollWidth<=d.clientWidth+1;
    const ids=deck();
    expect(new Set(ids).size===n&&ids.length===n&&ids.every(i=>one(card(i)).lastElementChild.textContent===parts[i]),'wrong deck');
    const mixed=ids.some((v,i)=>v!==i);
    if(mixed)shuffled++;
    expect(n===2||mixed,'not shuffled');
    expect(fits()&&meter(0)&&one('.proofQuestion p').textContent===q.q&&one('[data-proof-undo]').disabled,'initial state');
    const previous=localStorage.getItem(key);
    tap(card(n-1));
    expect(one('.proofAside')&&one(card(n-1)).classList.contains('later')&&meter(0)&&deck().length===n,'wrong pick');
    tap('[data-proof-hint]');
    expect(one('.proofCoach p').textContent===q.hint&&!one('.suggested'),'first hint');
    tap('[data-proof-hint]');
    expect(one(card(0)).classList.contains('suggested')&&meter(0),'second hint');
    tap(card(0));
    expect(meter(1)&&!one('.proofAside')&&!one('.suggested'),'first step');
    tap('[data-proof-undo]');
    expect(meter(0)&&deck().join()===ids.join()&&!one('.placed'),'undo');
    expect(previous===localStorage.getItem(key),'wrong pick, hints or undo changed the save');
    for(let i=0;i<n;i++){
     tap(card(i));placed++;
     expect(meter(i+1)&&deck().length===n-i-1&&all('.placed p')[i].textContent===parts[i],'step '+i);
     if(i<n-1)expect(previous===localStorage.getItem(key)&&!one('.proofFinal'),'premature completion');
    }
    expect(all('.placed p').map(x=>x.textContent).join('')===q.explain,'lost text in UI');
    expect(one('.proofFinal').textContent.endsWith(q.options[0])&&fits(),'reward');
    expect(book.querySelectorAll('.photoGrid i.lit').length===done.size+1,'album reward');
    expect(!select.querySelector('[value="'+q.key+'"]'),'completed puzzle still in todo list');
    done.add(q.key);
    const saved=JSON.parse(localStorage.getItem(key));
    expect(saved.length===done.size&&saved.includes(q.key)&&new Set(saved).size===done.size,'progress');
    if(q.n===1){
     tap('[data-remix]');
     expect(meter(0)&&!one('.proofFinal'),'reset');
     for(let i=0;i<n;i++)tap(card(i));
     expect(JSON.stringify(saved)===localStorage.getItem(key),'replay counted twice');
    }
    tap('[data-proof-exit]');d.remove();count++;
    const remaining=bank.length-count;
    expect(book.open&&select.querySelectorAll('option[value]').length===remaining,'album return');
    if(!remaining)expect(select.disabled&&go.disabled&&select.options.length===1&&select.options[0].textContent==='这一组暂时没有题目','empty album state');
   }catch(e){
    issues.push(String(e));document.querySelectorAll('dialog').forEach(d=>d.remove());
    break;
   }
  }
  return {count,placed,shuffled,sizes,unchanged:before===JSON.stringify(state())&&order===choices(),issues};
 },photo);
 console.log(width,result);
 assert.deepEqual(result.issues,[]);assert.equal(result.count,464);assert.ok(result.unchanged);
 await p.reload();await album();
 assert.equal(await el('.photoGrid i.lit').count(),464);
 assert.equal(await el('[data-proof-q] option').count(),464);
 assert.equal(await el('[data-proof-mode]').inputValue(),'done');
 await el('[data-proof-ch]').selectOption('5');assert.equal(await el('[data-proof-q] option').count(),66);
 await el('[data-proof-mode]').selectOption('todo');assert.ok(await el('[data-start-puzzle]').isDisabled());
 await el('[data-proof-mode]').selectOption('all');await el('[data-proof-q]').selectOption('5-11');
 await click('[data-start-puzzle]');
 assert.match(await el('.proofTable .proofTopic strong').innerText(),/^5-11 /);
 await click('[data-proof-exit]');
 await p.evaluate(k=>localStorage.setItem(k,JSON.stringify(['2-1','2-1',null,{},['1-2'],'3-999',42])),photo);
 await p.reload();await album();
 assert.equal(await el('.photoGrid i').count(),464);
 assert.equal(await el('.photoGrid i.lit').count(),1);
 assert.equal(await el('[data-proof-q] option').count(),463);
 await el('[data-proof-mode]').selectOption('done');assert.equal(await el('[data-proof-q]').inputValue(),'2-1');
 assert.deepEqual(errors,[]);await p.close();
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{await check(browser,320,640);await check(browser,1280,880)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
