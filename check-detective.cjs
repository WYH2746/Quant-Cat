// node check-detective.cjs [index.html | dist/Quant-Cat.html]
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href;
const errors=[];
async function open(browser,width,height){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:width<800,locale:'zh-CN',reducedMotion:'reduce'});
 p.on('pageerror',e=>errors.push(e.message));
 p.on('requestfailed',r=>errors.push(r.url().slice(0,90)));
 p.setDefaultTimeout(15000);await p.goto(url);
 return p;
}
async function tap(browser,w,h){
 const p=await open(browser,w,h);
 const click=s=>p.locator(s).tap();
 const pick=async coins=>{
  await p.locator('.choice').filter({hasText:coins+' 枚'}).tap();
  await click('[data-action="check"]');
 };
 await click('.place[data-ch="2"]');await click('.item[data-q="2-1"]');
 await pick(29);assert.match(await p.locator('.clueNow').innerText(),/两票/);
 const option=coins=>p.locator('.choice').filter({hasText:coins+' 枚'});
 const current=async coins=>{
  assert.equal(await p.locator('.wrong[aria-current=true]').count(),1);
  assert.equal(await option(coins).getAttribute('aria-current'),'true');
  assert.match(await p.locator('.clueNow p').innerText(),new RegExp(coins+' 枚'));
  const letter=await option(coins).locator('b').innerText();
  assert.ok((await p.locator('[data-trail-wrong]').getAttribute('aria-label')).endsWith(letter));
 };
 assert.ok(await option(29).isDisabled());await current(29);
 await pick(27);await current(27);
 assert.ok(await option(29).isEnabled());
 await option(29).tap();await current(29);
 assert.ok(await p.locator('[data-action=check]').isDisabled());
 await option(28).tap();
 const submitTop=()=>p.locator('[data-action=check]').evaluate(el=>el.getBoundingClientRect().top+scrollY);
 const position=await submitTop();
 await click('[data-hint-box] summary');await click('[data-hint-box] .cpNext');
 assert.ok(await p.locator('#response').isHidden());
 await option(27).press('Enter');
 assert.ok(await p.locator('#response').isVisible());
 assert.ok(await p.locator('[data-hint-box] p').isHidden());
 assert.ok(Math.abs((await submitTop())-position)<1);await current(27);
 assert.equal(await option(28).getAttribute('aria-pressed'),'true');
 assert.ok(await p.locator('[data-action=check]').isEnabled());
 await click('[data-quiz-menu]');await click('#moreStudy [data-action=hide]');
 assert.ok(await p.locator('#topbar').isHidden());
 assert.ok(await p.locator('#options').isHidden());
 assert.ok(await p.locator('[data-action=check]').isDisabled());
 await click('[data-restore-options]');await current(27);
 assert.equal(await p.locator('[data-extra],.moreClue,.caseEntry,[data-trace],.clueNow strong').count(),0);
 assert.ok(await p.locator('[data-trail-wrong]').isVisible());
 assert.equal((await p.locator('[data-learn]').innerText()).trim(),'讲解');
 await click('[data-learn]');
 assert.ok(await p.locator('#inlineReading .reading').isVisible());
 assert.ok(await p.locator('#response').isHidden());
 assert.equal(await p.locator('.lessonMore,.reading .caseEntry,dialog[open]').count(),0);
 for(const tab of [0,1]){
  await click('#inlineReading [data-open-lesson="'+tab+'"]');
  assert.ok(await p.locator(tab?'dialog[open] .experimentPage':'dialog[open] .inkStory').isVisible());
  assert.equal(await p.locator('dialog[open] .storyNav,dialog[open] [data-strip]').count(),0);
  await click('dialog[open] .shut');
 }
 await option(29).press('Space');await current(29);
 assert.ok(await p.locator('#inlineReading').isHidden());
 assert.ok(await p.locator('#response').isVisible());
 assert.equal(await option(28).getAttribute('aria-pressed'),'true');
 await click('[data-action=check]');
 assert.equal(await p.locator('.choice:disabled').count(),4);
 assert.equal(await p.locator('.wrong[aria-controls],.wrong[aria-current]').count(),0);
 assert.equal(await p.locator('#response .caseEntry').count(),0);
 assert.ok(await p.locator('#moreStudy .caseEntry').isHidden());
 assert.equal(await p.locator('#response .answerMore,#response .caseLinks').count(),0);
 await click('[data-quiz-menu]');await click('#moreStudy .caseEntry');
 assert.equal(await p.locator('.suspectList small').count(),2);
 await click('[data-suspect="1"]');await click('[data-case-back]');
 assert.ok(await p.locator('[data-quiz-menu]').evaluate(el=>document.activeElement===el));
 await click('[data-quiz-menu]');await click('#moreStudy .caseEntry');
 for(const i of [2,3,1,0])await click('[data-suspect="'+i+'"]');
 assert.match(await p.locator('.caseSummary').innerText(),/结案/);
 assert.equal(await p.locator('[data-case-count]').count(),0);
 assert.ok(await p.locator('#moreStudy .caseEntry.closedCase').count());
 await p.reload();
 await click('nav [data-action="review"]');await click('.caseHistory');
 const trace=p.locator('.traceList summary');
 assert.deepEqual(await trace.allTextContents(),['29 枚','27 枚']);
 await trace.first().tap();
 assert.match(await p.locator('.traceList details[open] p').textContent(),/两票/);
 assert.ok(await p.locator('.traceQuestion').evaluate(el=>{
   const rgb=css=>css.match(/\d+/g).slice(0,3).map(x=>+x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
   const lum=css=>{const [r,g,b]=rgb(css);return r*.2126+g*.7152+b*.0722};
   const style=getComputedStyle(el);return (lum(style.backgroundColor)+.05)/(lum(style.color)+.05)>4.5;
 }));
 await click('[data-replay]');await pick(28);
 const state=await p.evaluate(()=>JSON.parse(localStorage.getItem('quant-cat.routes.v1')));
 assert.deepEqual(state.wrong,[]);assert.deepEqual(state.trails,{});
 assert.equal(await p.locator('#response .answerMore,#response .caseLinks,.caseEntry').count(),0);
 await p.reload();
 await p.evaluate(()=>{
  const name='quant-cat.routes.v1',obj=JSON.parse(localStorage.getItem(name));
  obj.wrong=['1-2','2-1'];obj.trails={'1-2':[null,0,9,'1',{},[],2,2,1],'7-4':[2],'2-1':{}};
  localStorage.setItem(name,JSON.stringify(obj));
 });
 await p.reload();await click('nav [data-action="review"]');await click('.caseHistory');
 assert.equal(await p.locator('.caseTitle option').count(),1);assert.equal(await trace.count(),2);
 await click('[data-replay]');await click('[data-learn]');
 assert.ok(await p.locator('.reading').isVisible());
 assert.equal(await p.locator('dialog[open],.storyNav,.lessonMore,.reading .caseEntry').count(),0);
 await click('[data-learn]');
 assert.ok(await p.locator('#inlineReading').isHidden());
 const correct=await p.evaluate(()=>JSON.parse(document.getElementById('bank').textContent).filter(q=>q.ch===1)[1].options[0]);
 const labels=await p.locator('.choice span').allTextContents();
 assert.ok(labels.includes(correct));
 await p.locator('.choice').nth(labels.indexOf(correct)).tap();await click('[data-action="check"]');
 await click('[data-quiz-menu]');await click('#moreStudy .caseEntry');assert.equal(await p.locator('[data-case-count]').count(),0);
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('quant-cat.detectives.v1'))),['2-1']);
 await click('[data-case-back]');
 await click('[data-quiz-menu]');await click('nav [data-action=home]');await click('.place[data-ch="3"]');await click('.item[data-q="3-27"]');
 const a=await p.evaluate(()=>JSON.parse(document.getElementById('bank').textContent).filter(q=>q.ch===3)[26].options[2]);
 const shown=await p.locator('.choice span').allTextContents();
 await p.locator('.choice').nth(shown.indexOf(a)).tap();await click('[data-action="check"]');
 const term=p.locator('.clueNow [data-cp-term]').filter({hasText:'方差'});
 await term.tap();assert.match(await p.locator('.clueNow .cpNote').innerText(),/平均/);
 await term.press('Enter');assert.ok(await p.locator('.clueNow .cpNote').isHidden());
 await click('[data-quiz-menu]');await click('nav [data-action=review]');await click('.caseHistory');
 const list=p.locator('.caseTitle select');
 const id=await list.locator('option').evaluateAll(opts=>opts.find(o=>o.textContent.startsWith('3-27 ')).value);
 await list.selectOption(id);
 await p.locator('.traceList summary').first().tap();
 await p.locator('.traceList [data-cp-term]').filter({hasText:'方差'}).tap();
 assert.match(await p.locator('.traceList .cpNote').innerText(),/平均/);
 await p.reload();await click('.place[data-ch="1"]');await click('.item[data-q="1-3"]');
 const clean=await p.evaluate(()=>JSON.parse(document.getElementById('bank').textContent).filter(q=>q.ch===1)[2].options[0]);
 const cleanOptions=await p.locator('.choice span').allTextContents();
 assert.ok(cleanOptions.includes(clean));
 await p.locator('.choice').nth(cleanOptions.indexOf(clean)).tap();await click('[data-action="check"]');
 assert.ok(await p.locator('#response .lnFull').isVisible());
 assert.equal(await p.locator('.caseEntry').count(),0);
 await p.close();console.log(w,'tap, replay, definitions, independent repair, reload and corrupt saves passed');
}
async function full(browser,w,h){
 const p=await open(browser,w,h);
 const totals=await p.evaluate(async()=>{
  const el=s=>document.querySelector(s),click=s=>el(s).click();
  const qs=JSON.parse(el('#bank').textContent),seq=Array(8).fill(0),issues=[],all=new Set(),faces=new Set(),orders=new Set();
  let cases=0,tries=0,terms=0,active='';
  const problem=msg=>{if(issues.length<10)issues.push(active+': '+msg)};
  const fits=root=>{
   if(root.scrollWidth-root.clientWidth>1)problem('overflow '+root.className);
   for(const x of root.querySelectorAll('button,.clueBalloon p,.clueBalloon strong,.caseSummary p,.traceQuestion')){
    if(x.clientWidth>0&&x.scrollWidth>x.clientWidth+2)problem('clip '+x.textContent.slice(0,40));
   }
  };
  click('.place[data-ch="1"]');click('.item[data-q="1-1"]');
  for(const q of qs){
   const k=active=q.key=q.ch+'-'+(++seq[q.ch]),row=CatClues[k];
   const labels=[...document.querySelectorAll('.choice span')].map(x=>x.textContent);
   const ids=labels.map(t=>q.options.indexOf(t));orders.add(ids.join(''));
   if(el('.question').textContent!==q.q||!row||row.length!==3||ids.includes(-1))throw Error(k+' wrong route or options');
   const choose=i=>{click('[data-choice="'+ids.indexOf(i)+'"]');click('[data-action=check]')};
   for(const i of [1,2,3]){
    choose(i);tries++;all.add(row[i-1]);
    if(!row[i-1].trim()||el('.clueNow p').textContent!==row[i-1]||el('.choice.wrong[aria-current=true] span')?.textContent!==q.options[i])problem('wrong clue '+i);
    if(el('.caseEntry,.choice.correct,[data-extra],.moreClue,[data-trace],.clueNow strong'))problem('unexpected wrong-answer controls');
    if(!!el('[data-trail-wrong]')!==['2-1','2-38','2-55'].includes(k))problem('wrong experiment link');
    const hintExpected=i<3&&!CatSkipHints.includes(k)&&!CatHintBeforeMiss.includes(k);
    if(!!el('[data-hint-box]')!==hintExpected)problem('superfluous or missing hint');
    if(!el('#response')?.checkVisibility()||!el('[data-learn]')?.checkVisibility())problem('missing advice');
    if(i===1)faces.add(getComputedStyle(el('.clueNow .sleuthArt')).backgroundPosition);
    const tip=el('.clueNow .cpClue');
    if(!tip)throw Error(k+' missing short feedback');
    const words=[...tip.querySelectorAll('[data-cp-term]')];
    if(words.length>2)problem('too many terms');
    for(const word of words){
     const saved=localStorage.getItem('quant-cat.routes.v1');
     word.click();terms++;
     const note=el('.clueNow .cpNote');
     if(!note || !note.checkVisibility() || !note.textContent.startsWith(word.textContent) ||
       word.getAttribute('aria-expanded')!=='true' || note.scrollWidth>note.clientWidth+2)problem('definition');
     word.click();
     if(!note.hidden || word.getAttribute('aria-expanded')!=='false' ||
       saved!==localStorage.getItem('quant-cat.routes.v1'))problem('progress changed');
    }
   }
   fits(el('.feedback'));fits(el('#options'));
   if(document.querySelectorAll('.choice.wrong:enabled').length!==3)problem('missing replay');
   for(const b of document.querySelectorAll('.choice.wrong')){
    b.click();if(el('.clueNow p').textContent!==row[ids[b.dataset.choice]-1])problem('wrong attempt');
    if(!b.matches('[aria-current=true]')||b.getAttribute('aria-controls')!==el('.clueNow').id)problem('replay state');
    if(!getComputedStyle(b,'::after').content.includes('×'))problem('wrong marker');
    if(!el('[data-action=check]').disabled||el('.choice.selected'))problem('replay chose an answer');
   }
   choose(0);
   if(el('.choice:enabled,.choice[aria-current],.choice[aria-controls]')||[...document.querySelectorAll('.choice.wrong')].some(b=>b.onclick))problem('stale replay');
   if(!el('.explanation').textContent.includes(CatPlain[k]))problem('missing explanation');
   if(CatStudy.briefOnly(q)){
    if(el('#response .lnFull,#response [data-z-quote]'))problem('duplicate short answer');
   }else if(!el('#response .lnFull')?.textContent.includes(q.explain))problem('missing proof');
   if(el('#response .answerMore,#response .caseLinks,#response .zkInvite'))problem('extra controls');
   if(el('.caseEntry')?.checkVisibility())problem('unnecessary case link');
   click('[data-quiz-menu]');
   if(!el('#moreStudy .caseEntry')?.checkVisibility())throw Error(k+' missing case link');
   click('#moreStudy .caseEntry');
   const d=el('dialog.caseDesk[open]');
   if(!d||d.querySelectorAll('.suspectList small').length!==3)throw Error(k+' lost records');
   if(d.querySelector('.caseAnalysis').childElementCount)problem('unexpected prompt before choosing');
   for(const [j,b] of [...d.querySelectorAll('[data-suspect]')].entries()){
    if(b.children[1].textContent!==labels[j])problem('order');
    b.click();
    const i=ids[j];
    if(!i)faces.add(getComputedStyle(d.querySelector('.caseAnalysis .sleuthArt')).backgroundPosition);
    if(i&&el('.caseAnalysis .clueBalloon p').textContent!==row[i-1])problem('review');
    if(!i&&el('.caseProof p').textContent!==q.explain)problem('proof');
    if((j===3)===el('.caseSummary').hidden)problem('unlock');
   }
   fits(d);
   if(!cases){const im=new Image();im.src=getComputedStyle(el('.caseDesk .sleuthArt')).backgroundImage.slice(5,-2);await im.decode();if(im.naturalWidth<960)problem('portrait sheet')}
   d.close();d.remove();cases++;
   if(cases<qs.length)click('[data-action="next"]');
  }
  const data=JSON.parse(localStorage.getItem('quant-cat.routes.v1')),solved=JSON.parse(localStorage.getItem('quant-cat.detectives.v1'));
  if(data.won.length!==qs.length||data.wrong.length!==qs.length||Object.values(data.trails).filter(a=>a.join('')==='123').length!==qs.length)problem('review persistence');
  if(solved.length!==qs.length||new Set(solved).size!==qs.length)problem('case count');
  return {cases,tries,terms,unique:all.size,portraits:faces.size,shuffles:orders.size,issues};
 });
 console.log(w,totals);assert.deepEqual(totals.issues,[]);assert.equal(totals.cases,464);assert.equal(totals.tries,1392);assert.ok(totals.terms>0);assert.equal(totals.unique,1392);assert.equal(totals.portraits,8);assert.ok(totals.shuffles>12);
 await p.reload();await p.locator('nav [data-action=review]').click();await p.locator('.caseHistory').click();assert.equal(await p.locator('.caseTitle option').count(),464);
 await p.locator('.caseTitle select').selectOption('463');assert.equal(await p.locator('.traceList summary').count(),3);
 await p.close();
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const [w,h] of [[320,640],[720,361],[1280,880]])await tap(browser,w,h);
  await full(browser,320,640);await full(browser,1280,880);
  assert.deepEqual(errors,[]);console.log('All detective checks passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

