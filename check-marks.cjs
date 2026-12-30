// node check-marks.cjs [index.html | dist/Quant-Cat.html] with Chrome and Playwright.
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
p.on('requestfailed',r=>errors.push(r.url().slice(0,90)));
p.setDefaultTimeout(30000);await p.goto(url);
return p};

async function sweep(w,h){
 const p=await page(w,h);
 const result=await p.evaluate(async()=>{
  const issues=[],state=()=>localStorage.getItem('quant-cat.routes.v1'),before=state();
  const bank=JSON.parse(document.getElementById('bank').textContent),ns=Array(8).fill(0);
  const host=document.createElement('div');host.className='mainq';
  host.style.cssText='position:absolute;top:0;left:0;background:#192F4E;width:min(100%,690px)';
  document.body.append(host);
  let read=0,fill=0,done=0;
  for(const q of bank){
   const id=q.key=q.ch+'-'+ ++ns[q.ch],row=CatMarks[id];
   const one=s=>host.querySelector(s),all=s=>[...host.querySelectorAll(s)],click=s=>one(s).click();
   const check=(ok,what)=>{if(!ok&&issues.length<16)issues.push(id+' '+what)};
   const fit=step=>{
    check(one('.question').textContent===q.q,'stem '+step);
    for(const el of all('.markDesk,.mkControls,.mkLine,.question,.mkAsk,.mkNotes,.mkReply,.mkChoices button,.mkStart')){
     if(el.clientWidth)check(el.scrollWidth<=el.clientWidth+1,step+' overflow '+el.className);
    }
   };
   host.innerHTML='<div class="miniTrack">测试进度</div><div class="question"></div>';
   const stem=one('.question');stem.textContent=q.q;CatMark.attach(host,q);
   click('[data-mark-open]');
   const found=new Set();
   for(let i=0;i<3;i++){
    const prompt=one('.mkAsk b').textContent;
    const j=[0,3,6].find(n=>prompt===row[n+1]);
    check(j!==undefined&&!found.has(j),'order');found.add(j);
    const words=()=>all('[data-mark-part]');
    check(words().length===3,'mark count');fit('read');
    if(i===0){
     const other=words().find(b=>b.textContent!==row[j]);
     const pos=row.indexOf(other.textContent);
     other.click();
     check(one('.mkMiss span').textContent===row[pos+2]&&!one('[data-mark-next]'),'misread');
    }
    words().find(b=>b.textContent===row[j]).click();
    check(one('.mkGood span').textContent===row[j+2],'meaning');read++;
    click('[data-mark-next]');
   }
   fit('notes');check(one('.mkStart div span').textContent===row[9]&&all('.mkNotes>div').length===3,'first step');
   click('[data-mark-test]');
   for(let i=0;i<3;i++){
    const why=one('.mkAsk b').textContent;
    const j=[0,3,6].find(n=>why===row[n+2]);
    check(all('.mkCovered').length===3-i,'mask');
    check(one('.mkWanted [hidden]').textContent===row[j]&&!one('.mkWanted').innerText.trim(),'blank');
    const choice=all('[data-mark-pick]').find(e=>e.textContent===row[j]);
    check(choice&&all('[data-mark-pick]').length===3,'word bank');fit('recall');choice.click();
    check(one('.mkGood span').textContent===why&&all('.mkCovered').length===2-i,'matched');
    check(one('.mkAsk b').textContent===row[j+1],'recall follow-up');fill++;
    click('[data-mark-next]');
   }
   check(one('.mkLaunch').classList.contains('mkStar'),'star');
   check(one('[data-mark-score]').textContent==='圈题眼 '+(done+1)+' / 464 题　回忆星 '+(done+1)+' 颗','scores');
   click('[data-mark-return]');
   check(one('.question')===stem&&stem.textContent===q.q&&!stem.children.length,'restore');
   done++;
   if(done%15===0)await new Promise(r=>setTimeout(r,0));
  }
  const marks=Object.values(JSON.parse(localStorage.getItem('quant-cat.mark.v1')));
  return {done,read,fill,stars:marks.filter(v=>v===3).length,stable:before===state(),issues};
 });
 console.log(w,result);
 assert.deepEqual(result,{done:464,read:1392,fill:1392,stars:464,stable:true,issues:[]});
 await p.reload();await p.click('.place[data-ch="1"]');await p.click('.item[data-q="1-1"]');
 await p.click('[data-quiz-menu]');
 assert.ok(await p.locator('.mkLaunch.mkStar').isVisible());await p.close();
}
async function flow(w,h){
 const p=await page(w,h),l=s=>p.locator(s),tap=s=>l(s).first().tap();
 const tool=async selector=>{
  if(await l('#moreStudy').isHidden())await tap('[data-quiz-menu]');
  await tap('#moreStudy '+selector);
  assert.ok(await l('#topbar').isHidden());
 };
 const choose=async n=>{await l('.choice').filter({hasText:n+' 枚'}).tap();await tap('[data-action=check]')};
 const wrong=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('quant-cat.routes.v1')).wrong);
 const retry=async()=>{await p.reload();await tap('nav [data-action=review]');await tap('.item[data-q="2-1"]')};
 const fit=async()=>assert.ok(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open]')].every(e=>e.scrollWidth<=e.clientWidth+1)));
 await tap('.place[data-ch="2"]');await tap('.item[data-q="2-1"]');await choose(29);
 assert.deepEqual(await wrong(),['2-1']);
 await retry();assert.equal(await l('[data-assisted]').count(),0);
 await tap('[data-hint-box] summary');await tap('[data-hint-box] summary');
 assert.deepEqual(await wrong(),['2-1']);await choose(28);
 assert.equal(await l('[data-assisted]').count(),0);
 assert.deepEqual(await wrong(),['2-1']);
 await retry();
 assert.ok(await l('#moreStudy').isHidden());
 await tap('[data-quiz-menu]');assert.ok(await l('#topbar #moreStudy').isVisible());
 await tool('[data-show-panel="qDraft"]');await l('#qDraft textarea').fill('两票，还是三票？');
 await tap('[data-note-label]');await l('#qDraft').waitFor({state:'hidden'});
 const snapshot=()=>p.evaluate(()=>[document.querySelector('.question').textContent,document.querySelector('textarea').value,...[...document.querySelectorAll('.choice')].map(e=>[e.textContent,e.getAttribute('aria-pressed')])]);
 await l('.choice').filter({hasText:'28 枚'}).tap();
 const before=await snapshot();
 await tool('[data-mark-open]');await fit();assert.ok(await l('.mkAsk').isVisible());assert.deepEqual(await wrong(),['2-1']);
 for(let i=0;i<3;i++){
  const q=await l('.mkAsk b').textContent(),row=await p.evaluate(()=>CatMarks['2-1']);
  const word=row[row.indexOf(q)-1];
  if(!i)await l('[data-mark-part]').filter({hasText:word}).press('Enter');
  else if(i===1)await l('[data-mark-part]').filter({hasText:word}).press('Space');
  else await tap('[data-mark-help]');
  await tap('[data-mark-next]');
 }
 await fit();const tip=await l('.mkStart div span').textContent();
 await tap('[data-mark-draw]');await l('.drawing .inkBar:not([inert])').waitFor();
 assert.ok((await l('.mkScratch').textContent()).endsWith(tip));await fit();await tap('.drawing .shut');
 await tap('[data-mark-test]');await tap('[data-mark-help]');await tap('[data-mark-next]');
 await tap('[data-mark-close]');assert.deepEqual(await snapshot(),before);
 await tool('[data-mark-open]');assert.equal(await l('.mkCovered').count(),2);
 for(let i=0;i<2;i++){await tap('[data-mark-help]');await tap('[data-mark-next]')}
 assert.equal(await l('.mkStar').count(),0);
 await tap('[data-mark-return]');await tap('[data-action=check]');assert.deepEqual(await wrong(),['2-1']);
 assert.equal(await l('[data-learn]').count(),0);
 await tap('[data-open-lesson="0"]');
 assert.ok(await l('.inkStory').isVisible());
 assert.equal(await l('.storyNav,dialog .reading').count(),0);
 assert.equal(await l('.lessonMore,.readActions,.comicActions,[data-post-tab],.reading .lnTip,.reading .zkInvite').count(),0);
 await tap('.promptBox summary');await tap('.promptBox [data-mark-open]');
 await tap('.promptBox [data-mark-mode="recall"]');await tap('[data-mark-pick="2"]');await fit();
 await tap('[data-mark-close]');
 assert.ok(await l('.inkStory').isVisible());
 assert.ok(await l('.promptBox[open] [data-mark-open]').isVisible());
 await tap('.hasEpisode .shut');
 assert.ok(await l('#response .lnShort').isVisible());
 await retry();await tool('[data-show-panel="qDraft"]');assert.equal(await l('#qDraft textarea').inputValue(),'两票，还是三票？');
 await tool('[data-draw]');await l('.drawing .inkBar:not([inert])').waitFor();
 assert.equal(await l('.mkScratch').count(),0);await tap('.drawing .shut');
 assert.deepEqual(await wrong(),['2-1']);await choose(28);assert.deepEqual(await wrong(),[]);
 await p.close();console.log(w,'hint, independent retry, keyboard, lesson, paper, notes and selected answer passed');
}
await flow(320,660);await flow(770,350);
await sweep(320,660);await sweep(1280,890);
assert.deepEqual(errors,[]);console.log('All reading and recall tests passed');
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
