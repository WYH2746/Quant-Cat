// node check-chalk.cjs [index.html | dist/Quant-Cat.html]
'use strict';
const assert=require('node:assert/strict');
const errors=[];
const {chromium}=require('playwright');
const url=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'index.html')).href;
(async()=>{
const br=await chromium.launch({channel:'chrome',headless:true});try{
const page=async(w=390,h=844)=>{
const p=await br.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:w<700,reducedMotion:'reduce'});
p.on('pageerror',e=>errors.push(e.message));
p.on('requestfailed',r=>errors.push('Failed '+r.url().slice(0,90)));
p.setDefaultTimeout(25000);await p.goto(url);
return p};

async function cover(w,h){
 const p=await page(w,h);
 const results=await p.evaluate(async()=>{
  const issues=[];
  const state=()=>localStorage.getItem('quant-cat.routes.v1'),initial=state();
  const questions=JSON.parse(document.getElementById('bank').textContent);
  const counts=Array(8).fill(0);
  let numbers=0,terms=0;
  for(const q of questions){
   const id=q.ch+'-'+(++counts[q.ch]);
   const row=CatChalkRows[id],board=CatChalk.open(id);
   const get=s=>board.querySelector(s),click=s=>get(s).click();
   const check=(ok,what)=>{if(!ok)issues.push(id+' '+what)};
   const validate=phase=>{
    check(board.clientWidth+1>=board.scrollWidth,'overflow '+phase);
    for(const e of board.querySelectorAll('.chalkStage button,.slateLine,.chalkReply p,.chalkSays b,.chalkPrompt p')){
     if(!e.offsetWidth)continue;
     check(e.clientWidth+2>=e.scrollWidth&&e.clientHeight+2>=e.scrollHeight,phase+' '+e.textContent.slice(0,20));
    }
    check(!/NaN|undefined|\[object Object\]/.test(board.textContent),'bad text');
   };
   const choices=()=>[...board.querySelectorAll('[data-chalk-word]')];
   const option=v=>choices().find(b=>b.textContent===v).click();
   try{
    const num=ChalkMath.numeric(row);
    if(num)numbers++;else terms++;
    check(get('.chalkPrompt p').textContent===q.q,'different prompt');
    check(get('.chalkReply').hidden&&get('.chalkTiles').hidden===num,'initial');
    check(choices().length===3,'choice count');
    check(getComputedStyle(get('.chalkFace')).backgroundImage!=='none','missing art');
    check(!get('.chalkNote')&&!get('[data-chalk-storage]').textContent,'unneeded status');
    validate('prompt');
    click('[data-chalk-tip]');
    check(get('.chalkReply p').textContent===row[4]&&get('.chalkFace.fur1'),'hint');
    if(num)click('[data-chalk-tiles]');
    option(row[3]);option(row[2]);
    check(get('.chalkReply.wrong p').textContent===row[4]&&get('.chalkFace.fur2'),'wrong');
    check(board.querySelectorAll('[data-chalk-word].miss').length===2,'wrong options');
    if(num)check(get('[data-chalk-input]').value===row[2],'tile did not replace stale input');
    validate('retry');
    option(row[1]);
    check(get('.slateBlank').textContent===row[1]&&get('.chalkReply p').textContent===row[5],'solution');
    check(JSON.parse(localStorage.getItem('quant-cat.chalk.v1'))[id]==='again','premature star');
    const lines=[...board.querySelectorAll('.chalkReply p .cpLine')];
    check(lines.length>=2&&lines.length<=3&&lines.map(l=>l.textContent).join('')===row[5],'lost explanation');
    check(lines.every(l=>getComputedStyle(l).display==='block'),'joined sentences');
    const term=get('.chalkReply [data-cp-term]');
    if(term){
     term.click();
     const definition=get('.chalkReply .cpNote');
     check(!definition.hidden&&definition.textContent.startsWith(term.textContent)&&term.getAttribute('aria-expanded')==='true','definition');
     validate('open definition');
     term.click();
     check(definition.hidden&&term.getAttribute('aria-expanded')==='false','hide definition');
    }
    validate('help');
    click('[data-chalk-redo]');
    if(num){
     const input=get('[data-chalk-input]');
     input.value=row[1].replace('-','−').replace('/','／')+(ChalkMath.isPercent(row[0])?'%':'');
     input.dispatchEvent(new Event('input',{bubbles:true}));
     input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
    }else option(row[1]);
    check(get('.chalkReply.good p').textContent===row[5]&&get('.chalkFace.fur3'),'not cleared');
    check(get('.chalkFriend .inkTile')&&get('.chalkInteract').hidden,'feedback panel');
    validate('cleared');
   }catch(e){issues.push(id+' '+e.message)}
   board.close();board.remove();
   if((numbers+terms)%20===0)await new Promise(resolve=>setTimeout(resolve,0));
  }
  const store=Object.values(JSON.parse(localStorage.getItem('quant-cat.chalk.v1')));
  return {numbers,terms,unchanged:initial===state(),stars:store.filter(v=>v==='star').length,issues:issues.slice(0,15)};
 });
 console.log(w,results);
 assert.deepEqual(results,{numbers:437,terms:27,unchanged:true,stars:464,issues:[]});
 await p.reload();
 await p.click('[data-practice-hub]');
 assert.match(await p.locator('.chalkDoor').innerText(),/464 \/ 464/);
 await p.locator('[data-chalk-door]').click();
 await p.locator('[data-chalk-filter]').selectOption('new');
 assert.ok(await p.locator('.chalkEmpty').isVisible());
 await p.locator('[data-chalk-reset]').click();
 await p.locator('[data-chalk-tip]').click();
 assert.match(await p.locator('[data-chalk-stats]').textContent(),/464 \/ 464.*再练 1/);
 await p.close();
}
async function flow(w,h){
 const ctx=await br.newContext({isMobile:w<700,viewport:{width:w,height:h},hasTouch:true,reducedMotion:'reduce'});
 const p=await ctx.newPage();
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(25000);
 const l=s=>p.locator(s).first(),tap=s=>l(s).tap();
 const choose=(s,x)=>l('[data-chalk-'+s+']').selectOption(x);
 const type=async v=>{await l('[data-chalk-input]').fill(v);await l('[data-chalk-input]').press('Enter')};
 const status=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('quant-cat.chalk.v1')||'{}'));
 const wrong=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('quant-cat.routes.v1')).wrong);
 const fit=async()=>assert.ok(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open]')].every(d=>d.scrollWidth<=d.clientWidth+1)));
 await p.goto(url);await fit();
 await tap('[data-practice-hub]');await fit();
 await tap('[data-chalk-door]');
 await choose('pick','1-3');
 for(const v of ['','0/0','-','a4','0.4.3']){
  await type(v);assert.match(await l('.chalkReply').innerText(),/检查写法/);
  assert.equal(await l('[data-chalk-input]').getAttribute('aria-invalid'),'true');
 }
 assert.deepEqual(await status(),{});
 await l('[data-chalk-input]').fill('1');
 await tap('[data-keypad="/"]');
 await l('[data-chalk-input]').press('2');await tap('[data-chalk-test]');
 assert.ok(await l('.chalkReply.good').isVisible());await fit();
 await choose('pick','4-1');await type('0.42');
 assert.match(await l('.chalkReply.wrong').innerText(),/乘 100/);
 await type('５０％');assert.match(await l('.chalkReply.wrong').innerText(),/同时出现/);
 assert.ok(await l('[data-chalk-percent]').isHidden());
 await type('４２％');assert.ok(await l('.chalkReply.good').isVisible());
 assert.ok(await l('[data-chalk-percent]').isVisible());
 await choose('pick','3-9');
 const term=l('.chalkPrompt [data-cp-term]');
 await term.tap();assert.ok(await l('.chalkPrompt .cpNote').isVisible());
 await term.tap();assert.ok(await l('.chalkPrompt .cpNote').isHidden());
 await tap('[data-chalk-answer]');await tap('.chalkReply [data-cp-term]');
 assert.ok(await l('.chalkReply .cpNote').isVisible());await fit();
 await tap('[data-chalk-redo]');assert.equal(await p.locator('.chalkReply .cpNote').count(),0);
 await choose('pick','7-48');
 await l('[data-chalk-input]').fill('3');await tap('[data-keypad=sign]');await tap('[data-chalk-test]');
 assert.ok(await l('.chalkReply.good').isVisible());
 await choose('pick','1-3');await type('0.500000');
 assert.match(await l('.chalkEquivalent').textContent(),/0.500000 ＝ 1\/2/);
 await choose('pick','2-1');await tap('[data-chalk-read]');
 assert.ok(await l('.inkStory').isVisible());
 await tap('[data-strip="1"]');
 await tap('[data-practice]');
 assert.equal(await l('[data-exit-comic]').textContent(),'回到黑板');
 await tap('[data-exit-comic]');await tap('[data-chalk-draw]');
 await l('.drawing .inkBar:not([inert])').waitFor();await tap('.drawing .shut');
 assert.equal((await status())['2-1'],'again');
 await choose('ch','1');await tap('[data-chalk-pack]');
 assert.equal(await p.locator('.chalkPack i').count(),5);
 assert.ok(await l('[data-chalk-next]').isDisabled());
 const ids=new Set();
 for(let n=0;n<5;n++){
  const id=(await l('.chalkPrompt summary').textContent()).split('　')[0];ids.add(id);
  if(n===1)await tap('[data-chalk-answer]');
  else await p.evaluate(id=>{
   const d=document.querySelector('.chalkDesk[open]'),v=CatChalkRows[id][1],input=d.querySelector('[data-chalk-input]');
   if(input){input.value=v;d.querySelector('[data-chalk-test]').click()}
   else [...d.querySelectorAll('[data-chalk-word]')].find(b=>b.textContent===v).click();
  },id);
  await fit();await tap('[data-chalk-next]');
 }
 assert.equal(ids.size,5);assert.match(await l('.chalkReport').innerText(),/4 \/ 5/);
 await tap('.chalkReport summary');await fit();
 await tap('[data-chalk-stop]');await tap('[data-chalk-close]');
 await tap('.place[data-ch="2"]');await tap('.item[data-q="2-1"]');
 const pick=async n=>{await tap('.choice:has-text("'+n+' 枚")');await tap('[data-action="check"]')};
 await tap('[data-learn]');
 assert.ok(await l('.reading').isVisible());
 assert.equal(await p.locator('dialog[open] [data-chalk-key],.lessonMore').count(),0);
 await tap('[data-learn]');
 await pick(29);
 const retry=async()=>{
  if(await l('[data-quiz-menu]').isVisible())await tap('[data-quiz-menu]');
  await tap('nav [data-action="review"]');await tap('.item[data-q="2-1"]');
 };
 await retry();
 assert.ok(await l('#moreStudy').isHidden());
 await tap('[data-quiz-menu]');await fit();
 assert.ok(await p.locator('#topbar #moreStudy').isVisible());
 assert.equal(await p.locator('#moreStudy [data-chalk-key]').count(),0);
 await tap('[data-quiz-menu]');
 await p.evaluate(()=>{CatChalk.open('2-1')});
 await fit();
 assert.equal(await l('[data-chalk-close]').innerText(),'回原题');
 assert.ok(await l('[data-chalk-read]').isVisible());
 await tap('[data-chalk-tip]');await tap('[data-chalk-close]');await pick(28);
 assert.deepEqual(await wrong(),['2-1']);
 await tap('[data-quiz-menu]');await tap('nav [data-action=home]');
 assert.ok(await l('#practiceHub').isHidden());
 await tap('[data-practice-hub]');await tap('[data-chalk-door]');await choose('filter','mistake');
 assert.equal(await p.locator('[data-chalk-pick] option').count(),1);
 await tap('[data-chalk-pack]');assert.equal(await p.locator('.chalkPack i').count(),1);
 await tap('[data-chalk-answer]');await tap('[data-chalk-next]');await fit();
 await tap('.chalkDesk .shut');await retry();await pick(28);assert.deepEqual(await wrong(),[]);
 await ctx.close();console.log(w,'touch, hints, pack, keyboard, drawing, manga and independent repair passed');
}
async function saves(){
 const ctx=await br.newContext({viewport:{width:390,height:820}});
 const [a,b]=await Promise.all([ctx.newPage(),ctx.newPage()]);
 await a.goto(url);
 await a.evaluate(()=>localStorage.setItem('quant-cat.chalk.v1','{"2-1":"star","1-2":"bad","no":"star","1-1":3}'));
 await a.reload();await b.goto(url);
 const tally=async(p,n)=>p.locator('[data-chalk-tally] strong').filter({hasText:'★ '+n+' / 464'}).waitFor({state:'attached',timeout:10000});
 await tally(a,1);
 const answer=(p,k)=>p.evaluate(k=>{
  const d=CatChalk.open(k);d.querySelector('[data-chalk-input]').value=CatChalkRows[k][1];
  d.querySelector('[data-chalk-test]').click();
  const txt=d.querySelector('[data-chalk-storage]').textContent;
  d.close();return txt;
 },k);
 await answer(a,'1-1');await tally(b,2);await answer(b,'1-3');await tally(a,3);
 await a.evaluate(()=>{
  const store=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){if(k==='quant-cat.chalk.v1')throw new DOMException('test','QuotaExceededError');return store.call(this,k,v)};
  window.resumeWrites=()=>Storage.prototype.setItem=store;
 });
 assert.match(await answer(a,'4-1'),/本页/);await tally(a,4);
 await answer(b,'4-2');await tally(a,5);
 await a.evaluate(()=>window.resumeWrites());await answer(a,'4-3');await tally(b,6);
 await a.reload();await tally(a,6);
 await ctx.close();console.log('Storage validation, failed write recovery and cross-tab sync passed');
}
await saves();await flow(320,680);await flow(667,320);await flow(1280,920);await cover(320,680);await cover(1280,920);assert.deepEqual(errors,[]); }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
