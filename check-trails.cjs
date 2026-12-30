// node check-trails.cjs [index.html | dist/Quant-Cat.html]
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

async function sweep(w,h){
 const p=await page(w,h);
 const result=await p.evaluate(async()=>{
  const bank=JSON.parse(document.getElementById('bank').textContent),counts=Array(8).fill(0);
  const route=()=>localStorage.getItem('quant-cat.routes.v1'),before=route();
  const issues=[];
  for(const [index,q] of bank.entries()){
   q.n=++counts[q.ch];q.key=q.ch+'-'+q.n;
   // The experiment album can exercise every question even when the quiz is text-only.
   const d=CatStudy.lesson(q,null,{parts:'e',initial:1,worksheet:true});
   const $=s=>d.querySelector(s),tap=s=>$(s).click();
   function check(ok,reason){if(!ok)issues.push(q.key+' '+reason)}
   function fit(phase){
    check(d.scrollWidth<=d.clientWidth+1,'overflow '+phase);
    for(const el of d.querySelectorAll('.trailSheet button,.trailTask p,.trailResult,.trailLive,.trailClue,.trailFoot:not([hidden]) button')){
     check(el.clientWidth+1>=el.scrollWidth,phase+' overflow in '+el.textContent.slice(0,30));
    }
   }
   try{
    const [a,noteA,b,noteB,why]=CatTrails[q.key];
    const fig=CatFigures.data.get(q.key);
    check($('[data-strip="1"]').getAttribute('aria-pressed')==='true'&&$('[data-trail-start]').checkVisibility(),'experiment unavailable');
    tap('[data-trail-start]');
    for(const [i,x,prompt] of [[0,a,noteA],[1,b,noteB]]){
     const action='.trailSheet [data-trail-do]';
     check($('.trailTask p').textContent===prompt,'cue '+i);
     if(!$(action).classList.contains('trailReady'))tap(action);
     check($(action).classList.contains('trailReady'),'cannot reach '+x);
     if(fig?.type==='range')check(+$('.figRange input').value===x,'slider '+x);
     else if(fig)check(+$('.caseRow [aria-pressed="true"]').dataset.case===x,'case '+x);
     else if($('.comicPanel'))check($('.comicTop span').textContent.startsWith('第 '+x+' 幕'),'round '+x);
     else if($('.demoControl input'))check(+$('.demoControl input').value===x,'demo '+x);
     else if($('.runDays'))check([...d.querySelectorAll('[data-pos][aria-pressed="true"]')].map(e=>+e.dataset.pos).join()===(i?'2,3,4':'0,1,2,3,4'),'days');
     else check($('.demoControl button').getAttribute('aria-pressed')===String(!!x),'binary '+x);
     fit('cue '+i);
     if(i===0){tap('[data-trail-fold]');tap('[data-trail-start]')}
     tap(i?'.trailFoot [data-trail-do]':action);
    }
    check($('.trailResult').textContent===why,'conclusion');
    check(getComputedStyle($('.trailResult')).color==='rgb(58, 41, 67)','ink contrast');
    check(d.querySelectorAll('.trailPair button').length===2,'frames');
    check(!/NaN|undefined|Infinity|\[object Object\]/.test($('.trailPrint').textContent),'invalid reading');
    for(const [i,value] of [a,b].entries()){
     const frame=$('[data-trail-show="'+i+'"]');
     frame.click();
     check(frame.getAttribute('aria-pressed')==='true','revisit '+value);
     if(fig?.type==='range')check(frame.querySelector('b').textContent.endsWith($('.figY').textContent),'reading '+value);
     if(fig)check(frame.nextElementSibling.querySelector('p').textContent===$('.figNote').textContent,'observation '+value);
     frame.nextElementSibling.open=true;
    }
    fit('review');
    tap('[data-trail-proof]');
    const n=CatAnswerLines[q.key],answer=$('.answerKey');
    const normalize=s=>s.replace(/[\s／]/g,c=>c==='／'?'/':'');
    check(document.activeElement===$('.reading')&&answer.checkVisibility(),'proof');
    check(n?answer===d.querySelectorAll('.lnPlain>.cpLine')[n-1]:
     normalize(answer.textContent).includes(normalize(q.options[0])),'answer');
    check($('.cpStudyProof').open&&$('.cpStudyProof p').checkVisibility(),'explicit proof link');
    check(!$('.trailSheet').checkVisibility()&&$('[data-strip="2"]').getAttribute('aria-pressed')==='true','proof page');
    tap('[data-strip="1"]');
    check($('[data-trail-repeat]').checkVisibility()&&$('.trailResult').textContent===why,'lost experiment');
    tap('[data-trail-repeat]');
    check($('.trailTask p').textContent===noteA,'reset');
   }catch(err){issues.push(q.key+' '+err.message)}
   d.close();
   if(index%12===11)await new Promise(resolve=>setTimeout(resolve,0));
  }
  CatTrail.album();
  const album=document.querySelector('.trailAlbum');
  if(album.querySelector('.blankPhoto')||!album.querySelector('[data-trail-next]').hidden||album.scrollWidth>album.clientWidth+1)issues.push('album');
  const reward=album.querySelector('[data-trail-rainbow]');
  if(reward.disabled)issues.push('unearned rainbow');
  reward.click();
  if(!document.querySelector('.trailPostcard[open] .trailPaper p'))issues.push('reward letter');
  document.querySelector('.trailPostcard[open] [data-photo-back]').click();
  return {issues:issues.slice(0,20),unchanged:before===route(),completed:JSON.parse(localStorage.getItem('quant-cat.trails.v1')).length};
 });
 console.log(w+'px',result);
 assert.deepEqual(result,{issues:[],unchanged:true,completed:464});
 await p.close();
}
async function interactions(){
 const p=await page(390,844);
 const l=s=>p.locator(s),click=s=>l(s).tap();
 const act=()=>click('.trailSheet [data-trail-do]');
 const choose=async n=>{
  await l('.choice').filter({hasText:n+' 枚'}).tap();await click('[data-action="check"]');
 };
 await click('.place[data-ch="2"]');await click('.item[data-q="2-1"]');
 await choose(29);await choose(27);
 const checkExperiment=async()=>{
  assert.equal(await l('[data-strip="1"]').getAttribute('aria-pressed'),'true');
  assert.ok(await l('.trailSheet').isVisible());
  assert.ok(await l('.inkStory').isHidden()&&await l('.reading').isHidden());
 };
 await l('.choice.wrong').filter({hasText:'29 枚'}).tap();await click('[data-trail-wrong]');
 await checkExperiment();
 assert.match(await l('.trailClue summary').textContent(),/29 枚/);
 assert.match(await l('.trailClue p').textContent(),/两票/);
 await click('[data-practice]');
 assert.match(await l('.comicDesc').innerText(),/29 枚/);
 await act();assert.match(await l('.comicTop').innerText(),/第 4 幕/);
 await act();await click('[data-turn="1"]');
 assert.equal(await l('.trailSheet .trailReady').count(),1);
 await act();
 await click('.trailCaption [data-trail-zoom]');
 assert.match(await l('.trailPostcard .trailPaper p').textContent(),/金币/);
 await click('[data-photo-back]');await click('[data-trail-show="0"]');assert.match(await l('.comicTop').innerText(),/第 4 幕/);
 await click('[data-trail-proof]');assert.ok(await l('.cpStudyProof[open] p').first().isVisible());await click('.shut');
 assert.equal(await l('.choice.wrong').count(),2);
 const status=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('quant-cat.routes.v1')));
 assert.ok((await status()).wrong.includes('2-1'));
 await p.reload();await click('nav [data-action="review"]');await click('.caseHistory');
 await click('.traceList summary >> nth=1');await click('[data-check-clue] >> nth=1');
 await checkExperiment();
 assert.match(await l('.trailClue summary').innerText(),/27 枚/);
 await click('.hasEpisode .shut');await click('.caseDesk .shut');
 await p.reload();await click('#medalCase');
 await l('[data-trail-album]').press('Enter');
 assert.equal(await l('.trailAlbum [data-trail-count]').innerText(),'1 / 464');
 await click('[data-trail-island="2"]');
 await l('.trailAlbum select').selectOption('2-1');
 await click('.trailSaved summary');
 assert.match(await l('.trailSaved p').innerText(),/28 枚/);
 await click('.trailAlbum [data-trail-zoom]');
 await click('[data-photo-back]');
 await click('[data-trail-island="7"]');await l('.trailAlbum select').selectOption('7-48');
 await click('[data-trail-play]');
 for(const n of [0,4,2,4]){
  await l('[data-pos="'+n+'"]').press('Enter');
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.pos),String(n));
  if(n===4)await act();
 }
 assert.match(await l('.trailResult').innerText(),/9 币/);
 await click('.hasEpisode .shut');
 assert.equal(await l('.trailAlbum [data-trail-count]').innerText(),'2 / 464');
 await click('[data-trail-next]');assert.equal(await l('.trailAlbum select').inputValue(),'7-49');
 await click('[data-trail-island="3"]');await l('.trailAlbum select').selectOption('3-61');
 await click('[data-trail-play]');await act();
 const plot=await l('.mathGraph').boundingBox();
 await p.mouse.move(plot.x+.25*plot.width,plot.y+plot.height/2);await p.mouse.down();
 await p.mouse.move(plot.x+260/360*plot.width,plot.y+plot.height/2,{steps:6});await p.mouse.up();
 assert.equal(await l('.demoControl input').inputValue(),'1');
 await act();assert.match(await l('.trailResult').innerText(),/局部极大/);
 await click('.hasEpisode .shut');
 assert.deepEqual((await status()).wrong,['2-1']);
 await p.evaluate(()=>localStorage.setItem('quant-cat.trails.v1','{"bad":true}'));
 await p.reload();await click('#medalCase');await click('[data-trail-album]');
 assert.equal(await l('.trailAlbum [data-trail-count]').innerText(),'0 / 464');
 await p.evaluate(()=>{
  const original=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){if(k==='quant-cat.trails.v1')throw new DOMException('Test','QuotaExceededError');return original.call(this,k,v)};
 });
 await click('[data-trail-play]');
 await checkExperiment();
 await click('[data-case="0"]');await act();await click('[data-case="2"]');await act();
 assert.match(await l('.trailCaption').textContent(),/本次有效/);
 await click('.hasEpisode .shut');await click('.trailAlbum .shut');
 await click('[data-trail-album]');
 assert.equal(await l('.trailAlbum [data-trail-count]').innerText(),'1 / 464');
 await p.close();
 console.log('Touch, keyboard, wrong-choice replay, album and unavailable storage passed');
}
async function replayOnly(){
 const p=await page(320,640);
 const l=s=>p.locator(s),tap=s=>l(s).tap();
 await tap('.place[data-ch="1"]');await tap('.item[data-q="1-1"]');
 const answer=await p.evaluate(()=>JSON.parse(document.getElementById('bank').textContent)[0].options[1]);
 await l('.choice').filter({hasText:answer}).tap();await tap('[data-action="check"]');
 assert.ok(await l('.clueNow').isVisible());
 assert.equal(await l('[data-trail-wrong]').count(),0);
 await p.reload();await tap('nav [data-action="review"]');await tap('.caseHistory');
 await tap('.traceList summary');await tap('[data-check-clue]');
 assert.ok(await l('.trailSheet').isVisible());
 assert.equal(await l('[data-strip="1"]').getAttribute('aria-pressed'),'true');
 assert.ok((await l('.trailClue summary').innerText()).includes(answer));
 await tap('[data-strip="2"]');assert.ok(await l('.reading').isVisible());
 await tap('.hasEpisode .returnQ');assert.ok(await l('.caseDesk').isVisible());
 await p.close();
}
await interactions();
await replayOnly();
await sweep(320,640);
await sweep(1280,880);
assert.deepEqual(errors,[]);
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
