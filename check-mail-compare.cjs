// node check-mail-compare.cjs [index.html | dist/Quant-Cat.html]
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(resolve(process.argv[2]||'index.html')).href;
const errors=[];
async function page(browser,width,height){
 const p=await browser.newPage({viewport:{width,height},isMobile:width<=480,hasTouch:true,reducedMotion:'reduce',locale:'zh-CN'});
 p.setDefaultTimeout(10000);
 p.on('pageerror',e=>errors.push(String(e)));
 p.on('requestfailed',r=>errors.push(r.url().slice(0,120)));
 await p.goto(url);
 return p;
}
async function everyLetter(browser,width,height){
 const p=await page(browser,width,height);
 const result=await p.evaluate(()=>{
  const counts=Array(8).fill(0),questions=JSON.parse(document.getElementById('bank').textContent);
  const original=()=>localStorage.getItem('quant-cat.routes.v1'),before=original();
  const errors=[],stamps=()=>localStorage.getItem('quant-cat.post.v1'),sprites=new Set(),twists=new Set();
  for(const q of questions){
   const k=q.ch+'-'+(++counts[q.ch]),letter=CatLetters[k],bad=counts[q.ch]%2===0;
   const fail=why=>errors.push(k+' '+why);
   CatMail.open(k);
   const d=document.querySelector('.mailDesk[open]'),one=s=>d.querySelector(s);
   if(one('[data-mail-compare]'))fail('visible before answer');
   [...d.querySelectorAll('[data-answer]')].find(el=>el.querySelector('span').textContent===letter[bad?2:1]).click();
   const toggle=one('[data-mail-compare]'),panels=one('.mailPair'),saved=stamps(),explanation=one('.mailExplain p');
   if(!toggle||!panels.hidden||toggle.getAttribute('aria-expanded')!=='false'||toggle.getAttribute('aria-controls')!==panels.id)fail('bad closed state');
   toggle.click();
   if(panels.hidden||toggle.getAttribute('aria-expanded')!=='true')fail('cannot reveal');
   const [left,right]=panels.querySelectorAll('.mailShot');
   const twist=right.querySelector('.mailCue b').textContent;
   if(!twist.trim()||twist==='这回怎么想？'||twists.has(twist))fail('missing or repeated caption');
   twists.add(twist);
   if(left.querySelector('.mailSpeech').textContent!==q.hint||left.querySelector('.mailCue b').textContent!==q.topic)fail('wrong original');
   if(right.querySelector('.mailSpeech p')!==explanation||explanation.textContent!==letter[3]||one('.mailExplain p'))fail('letter explanation lost or duplicated');
   if(panels.querySelectorAll('.inkTile').length!==2||panels.querySelector('.choice,[data-answer],.answerKey'))fail('missing portraits or extra answer');
   for(const el of panels.querySelectorAll('.inkTile')){
    const style=getComputedStyle(el);
    if(style.backgroundImage==='none'||el.clientWidth<30)fail('missing artwork');
    sprites.add(style.backgroundPosition+' '+el.className);
   }
   for(const [i,shot] of [left,right].entries()){
    const details=shot.querySelector('details');
    if(details.open||details.querySelector('p').textContent!==(i?letter[0]:q.q))fail('wrong prompt');
    details.querySelector('summary').click();
   }
   if(d.scrollWidth>d.clientWidth+1)fail('overflow');
   for(const el of d.querySelectorAll('.mailShot p,.mailCue b,.mailCompare button')){
    if(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+2)fail('text clipped');
   }
   toggle.click();
   if(!panels.hidden||one('.mailExplain p')!==explanation||explanation.previousElementSibling?.tagName!=='B')fail('feedback not restored');
   if(stamps()!==saved)fail('stamp changed');
   d.close();d.remove();
  }
  return {count:questions.length,art:sprites.size,unchanged:before===original(),errors:errors.slice(0,8)};
 });
 assert.deepEqual(result.errors,[]);
 assert.equal(result.count,464);assert.equal(result.art,8);assert.ok(result.unchanged);
 console.log(width,result);
 await p.close();
}
async function controls(browser,width,height){
 const p=await page(browser,width,height),find=s=>p.locator(s),press=k=>p.keyboard.press(k);
 await find('[data-practice-hub]').tap();
 await find('.mailDoor').tap();await find('[data-letter]').selectOption('2-1');
 const choose=idx=>p.evaluate(i=>[...document.querySelectorAll('[data-answer]')].find(el=>el.querySelector('span').textContent===CatLetters['2-1'][i]).dataset.answer,idx);
 await find('[data-answer="'+await choose(2)+'"]').tap();
 await find('[data-mail-compare]').tap();
 assert.ok(await find('.mailPair').isVisible());
 assert.ok(await find('[data-mail-retry]').isVisible());
 await find('[data-mail-retry]').tap();
 assert.equal(await find('.mailCompare').count(),0);
 await find('[data-answer="'+await choose(1)+'"]').tap();
 const button=find('[data-mail-compare]');
 await button.focus();await press('Enter');
 assert.equal(await button.getAttribute('aria-expanded'),'true');
 await press('Tab');
 assert.equal(await find('.mailShot:first-child summary:focus').count(),1);
 await press('Space');await press('Tab');await press('Enter');
 assert.equal(await find('.mailShot details[open]').count(),2);
 await find('[data-reread]').tap();
 await find('.hasEpisode .shut').tap();
 assert.equal(await find('.mailShot details[open]').count(),2);
 await button.focus();await press('Space');
 assert.ok(await find('.mailPair').isHidden());
 await find('[data-next-mail]').tap();assert.equal(await find('.mailCompare').count(),0);
 await find('[data-mail-close]').tap();await p.close();
 console.log('Tap, keyboard, retry, return and next passed at',width);
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  await controls(browser,320,640);await controls(browser,720,361);
  await everyLetter(browser,320,640);await everyLetter(browser,1280,880);
  assert.deepEqual(errors,[]);console.log('Mail comparison passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
