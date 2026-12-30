// node check-classroom.cjs [index.html | dist/Quant-Cat.html]
'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const url=pathToFileURL(resolve(process.argv[2]||'index.html')).href,errors=[];
async function page(ctx,width,height){
 const p=await ctx.newPage();
 await p.setViewportSize({width,height});
 p.setDefaultTimeout(15000);
 p.on('pageerror',e=>errors.push(String(e)));
 p.on('requestfailed',r=>errors.push(r.url().slice(0,110)));
 await p.goto(url);
 return p;
}
async function tour(browser,width){
 const ctx=await browser.newContext({hasTouch:true,isMobile:width<600,reducedMotion:'reduce',locale:'zh-CN'});
 const p=await page(ctx,width,width<600?640:870);
 await p.locator('[data-practice-hub]').tap();
 const result=await p.evaluate(async()=>{
  const get=s=>document.querySelector(s);
  const bank=JSON.parse(get('#bank').textContent),seq=Array(8).fill(0);
  const url=get('.classDoor .pupil')&&getComputedStyle(get('.classDoor .pupil')).backgroundImage.slice(5,-2);
  const art=new Image();art.src=url;await art.decode();
  if(art.naturalWidth<500||art.naturalWidth!==art.naturalHeight)throw Error('missing art');
  const progress=()=>['routes','cards','detectives','post','photo'].map(k=>localStorage.getItem('quant-cat.'+k+'.v1')).join('|');
  const before=progress();
  let n=0,ranges=0,cases=0;
  for(const q of bank){
   q.key=q.ch+'-'+(++seq[q.ch]);q.n=seq[q.ch];q.index=n;
   const problem=(ok,what)=>{if(!ok)throw Error(q.key+' '+what)};
   CatClassroom.open(q.key);
   const fits=d=>{
    problem(d.scrollWidth<=d.clientWidth+1,'dialog overflow '+d.className);
    for(const el of d.querySelectorAll('.classAsk p,.classReply p,.figQuiz,.casePair,.casePair>div,.figPick button,.classEnd button,.classSteps button,.classRates button')){
     if(el.clientWidth)problem(el.scrollWidth<=el.clientWidth+2,'overflow '+el.className);
    }
   };
   const desk=get('.classroom[open]'),find=s=>desk.querySelector(s),hit=s=>find(s).click();
   const [ask,hint,reply]=CatTeach[q.key];
   problem(find('.classStem p').textContent===q.q&&find('.classAsk p').textContent===ask,'context');
   problem(!find('[data-rate]')&&!find('.classReply')&&find('.classHint').hidden,'premature answer');
   hit('[data-class-hint]');fits(desk);
   problem(!find('.classHint').hidden&&find('.classHint p').textContent===hint,'wrong hint');
   if(n%2){
    const field=find('textarea');field.value='小鱼 < 3 & > 1';field.dispatchEvent(new Event('input'));
   }
   hit('[data-class-show]');fits(desk);
   problem(find('.classHint').hidden&&find('[data-class-hint]').getAttribute('aria-expanded')==='false','stale hint');
   problem(desk.querySelectorAll('.classReply .cpLine').length>=2,'steps');
   for(const word of desk.querySelectorAll('.classReply [data-cp-term],.classAsk [data-cp-term]')){
    word.click();
    const note=word.closest('.cpBrief,.cpHint').nextElementSibling;
    problem(note?.classList.contains('cpNote')&&!note.hidden&&note.textContent.startsWith(word.textContent),'term');
    problem(desk.scrollWidth<=desk.clientWidth+1,'term overflow');
    word.click();problem(note.hidden,'term not closed');
   }
   problem(find('.classReply p').textContent===reply&&find('.classTry').hidden===!(n%2),'reply');
   hit('[data-rate=again]');hit('[data-rate=clear]');hit('[data-rate=clear]');
   problem(find('[data-class-status]').textContent.includes('已讲清'),'badge');
   problem(find('[data-rate=clear]').getAttribute('aria-pressed')==='true','rating');
   hit('[data-class-back]');desk.remove();
   // Every experiment is available from the album, even if the main lesson is text only.
   const room=CatTrail.launch(q);
   const one=s=>room.querySelector(s),tap=s=>one(s).click();
   problem(one('.comicPanel,.experimentBox').checkVisibility(),'hidden experiment');
   const d=CatFigures.data.get(q.key);
   if(d?.type==='range'){
    const slide=v=>{
     const el=one('.figRange input');el.value=v;el.dispatchEvent(new Event('input'));
    };
    if(q.key==='3-11'){
     slide(.05);tap('[data-compare]');slide(1.95);
     problem(one('.figDelta').textContent.endsWith('不变'),'roundoff at symmetric points');
    }
    if(q.key==='3-33'){
     slide(5);tap('[data-compare]');slide(6);
     problem(one('.figDelta').textContent.includes('增加'),'small tail lost');
    }
    if(q.key==='2-59'){
     slide(8);
     const sides=[...room.querySelectorAll('.extraFig circle')].map(c=>c.getAttribute('fill'));
     problem(sides.length===16&&sides.slice(0,8).every((s,i)=>s!==sides[i+8]),'coin did not flip');
    }
    if(q.key==='3-12'){slide(2.5);problem(one('.extraFig').textContent.includes('99.99963%'),'false 100%')}
    tap('[data-origin]');tap('[data-predict]');
    problem(!one('.figSurface').getClientRects().length&&one('.figPick').children.length===3,'answer visible');
    tap('[data-give-up]');problem(!one('.guessing')&&Number(one('output').textContent)===d.start,'cancel');
    for(const correct of [true,false]){
     tap('[data-predict]');fits(room);
     const x=+one('.figQuiz b').textContent.split(' → ').at(-1);
     const from=+one('output').textContent;
     problem(Number.isFinite(x)&&x!==from,'target');
     const a=d.fn(from),b=d.fn(x),change=Number(b.toPrecision(10))-Number(a.toPrecision(10));
     const dec=change===0?0:Math.sign(change),answer=correct?dec:dec===1?-1:1;
     tap('[data-guess="'+answer+'"]');fits(room);
     problem(one(correct?'.figQuiz.hit':'.figQuiz.miss')&&Number(one('output').textContent)===x&&!one('.figDelta').hidden,'guess '+from+' to '+x);
     problem(one('.figNote').textContent===d.note(x),'note');
     tap('[data-origin]');problem(one('.figGuess').hidden&&one('.figDelta').hidden,'reset');
    }
    ranges++;
   }else if(d){
    tap('[data-pin-case]');problem(one('[data-case="0"]').classList.contains('referenceCase'),'pin');
    for(let i=1;i<d.cases.length;i++){
     tap('[data-case="'+i+'"]');fits(room);
     const read=[...room.querySelectorAll('.casePair p')].map(x=>x.textContent);
     problem(read[0]===d.cases[0][2]&&read[1]===d.cases[i][2],'paired notes');
    }
    tap('[data-pin-case]');problem(one('.casePair').hidden&&!one('.figNote').hidden,'unpin');
    cases++;
   }else if(q.key==='4-57'){
    const slider=one('.demoControl input');
    for(let j=18;j<=21;j++){
     slider.value=j;slider.dispatchEvent(new Event('input'));
     const prob=parseFloat(one('.demoView b').textContent);
     problem(j===21?prob===100:prob<100&&prob>99.99,'birthday tail '+j);
    }
   }
   room.close();room.remove();n++;
   if(n%40===0)await new Promise(resolve=>setTimeout(resolve,0));
  }
  return {n,ranges,cases,stable:before===progress(),stars:Object.keys(JSON.parse(localStorage.getItem('quant-cat.teach.v1'))).length};
 });
 console.log(width,result);
 assert.deepEqual(result,{n:464,ranges:293,cases:160,stable:true,stars:464});
 await p.reload();await p.locator('[data-practice-hub]').tap();
 assert.match(await p.locator('.classDoor').innerText(),/464 \/ 464/);
 await p.locator('.classDoor').tap();await p.locator('[data-teach-mode]').selectOption('new');
 assert.ok(await p.locator('.classEmpty').isVisible());
 await p.locator('[data-class-all]').tap();await p.locator('[data-teach-ch]').selectOption('7');
 assert.equal(await p.locator('[data-teach-q] option').count(),67);
 await ctx.close();
}
async function flows(browser){
 const ctx=await browser.newContext({isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const p=await page(ctx,390,844),b=await page(ctx,667,320);
 await p.bringToFront();
 const tap=s=>p.locator(s).tap(),select=(s,v)=>p.locator(s).selectOption(v);
 await p.evaluate(()=>localStorage.setItem('quant-cat.teach.v1','{"bogus":"clear","1-4":7}'));
 await p.reload();await tap('[data-practice-hub]');await tap('[data-class-door]');await select('[data-teach-ch]','2');
 await select('[data-teach-q]','2-1');
 await p.locator('.classroom textarea').fill('先算票数，<b>我的想法</b>');
 await tap('[data-class-manga]');
 assert.ok(await p.locator('.inkStory').isVisible());
 await tap('[data-strip="1"]');await tap('[data-practice]');
 assert.equal(await p.locator('[data-exit-comic]').innerText(),'回到小猫举爪');
 await tap('[data-exit-comic]');await tap('[data-class-hint]');await tap('[data-class-show]');await tap('[data-rate=again]');
 await tap('[data-class-repeat]');
 assert.equal(await p.locator('.classReply').count(),0);
 assert.ok(await p.locator('.classHint').isHidden());
 assert.equal(await p.locator('.classroom textarea').inputValue(),'先算票数，<b>我的想法</b>');
 assert.ok(await p.locator('.classroom textarea').isVisible());
 await tap('[data-class-show]');
 assert.equal(await p.locator('[data-rate=again]').getAttribute('aria-pressed'),'true');
 await tap('[data-class-next]');assert.equal(await p.locator('.classroom textarea').inputValue(),'');
 await select('[data-teach-mode]','again');
 assert.match(await p.locator('.classroom textarea').inputValue(),/我的想法/);
 await b.bringToFront();await b.locator('[data-practice-hub]').tap();
 await b.locator('[data-class-door]').tap();await b.locator('[data-teach-mode]').selectOption('again');
 assert.equal(await b.locator('[data-teach-q]').inputValue(),'2-1');
 await b.locator('[data-class-hint]').tap();await b.locator('[data-class-show]').tap();
 await b.locator('[data-rate=clear]').tap();
 await p.bringToFront();await p.waitForFunction(()=>document.querySelector('[data-class-status]').textContent.includes('已讲清'));
 assert.match(await p.locator('.classroom textarea').inputValue(),/我的想法/);
 await tap('[data-class-next]');assert.ok(await p.locator('.classEmpty').isVisible());
 await tap('.classroom .shut');
 await tap('.place[data-ch="2"]');await tap('.item[data-q="2-1"]');
 const pick=async v=>{await tap('.choice:has-text("'+v+' 枚")');await tap('[data-action=check]')};
 await pick(27);
 const retry=async()=>{await tap('[data-quiz-menu]');await tap('nav [data-action=review]');await tap('.item[data-q="2-1"]')};
 await retry();await tap('[data-quiz-menu]');
 assert.ok(await p.locator('#topbar #moreStudy').isVisible());
 assert.equal(await p.locator('#moreStudy [data-teach]').count(),0);
 await tap('[data-quiz-menu]');
 await p.evaluate(()=>CatClassroom.open('2-1'));
 await tap('[data-class-show]');await tap('[data-class-back]');await pick(28);
 const wrong=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('quant-cat.routes.v1')).wrong);
 assert.deepEqual(await wrong(),['2-1']);await retry();await pick(28);assert.deepEqual(await wrong(),[]);
 await p.reload();await tap('[data-practice-hub]');await tap('.classDoor');await select('[data-teach-q]','2-1');
 assert.equal(await p.locator('.classroom textarea').inputValue(),'');
 assert.ok(!await p.evaluate(()=>JSON.stringify(localStorage).includes('我的想法')));
 await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('quota')}});
 await tap('[data-class-show]');await tap('[data-rate=again]');
 assert.match(await p.locator('.classMeta').innerText(),/本页/);
 await ctx.close();console.log('PASS mobile, nested lesson, independent repair, privacy, storage failure and tab sync');
}
async function mentor(browser){
 const ctx=await browser.newContext({isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const p=await page(ctx,320,640);
 async function check(id){
  const ok=await p.evaluate(k=>{
   const one=s=>document.querySelector(s);
   const before=JSON.stringify(localStorage);
   one('[data-mentor]').click();
   const d=one('.mentor[open]'),sel=s=>d.querySelector(s);
   const [ask,hint,answer]=CatMentor[k];
   if(!d||sel('.mentorLine p').textContent!==ask||!sel('.tipLine').hidden||!sel('.reply').hidden)throw Error(k+' initial');
   sel('[data-mentor-hint]').click();
   if(sel('.tipLine').hidden||sel('.tipLine').textContent!==hint)throw Error(k+' hint');
   const [yes,no,rethink]=CatMentorChoices[k],picks=[...d.querySelectorAll('[data-mentor-pick]')];
   const choose=text=>picks.find(b=>b.querySelector('span').textContent===text).click();
   if(picks.length!==2||yes===no||!sel('.mentorClue').hidden)throw Error(k+' reply choices');
   choose(no);
   if(sel('.mentorClue').hidden||!sel('.reply').hidden||sel('.mentorClue').textContent!==rethink||!sel('.mentorMiss'))throw Error(k+' missed hint');
   if(d.scrollWidth>d.clientWidth+1)throw Error(k+' hint overflow');
   if(k.startsWith('lab')||parseInt(k.split('-')[1])%2===0)choose(yes);
   else sel('[data-mentor-show]').click();
   if(!sel('.mentorHit')||sel('.mentorHit span').textContent!==yes||!picks.every(b=>b.disabled))throw Error(k+' resolution');
   if(sel('.reply').hidden||sel('.reply p').textContent!==answer)throw Error(k+' answer');
   const raw=sel('.promptBox p').textContent;
   if(k==='lab-7'&&!raw.includes('-4、-2、5'))throw Error('missing daily series');
   if(k==='trade-11'&&(!raw.includes('已有合约')||!raw.includes('跌至 8')))throw Error('missing hedge table');
   if(d.scrollWidth>d.clientWidth+1||getComputedStyle(sel('.pupil')).backgroundImage==='none')throw Error(k+' layout or art');
   if(!sel('.tipLine').hidden||!sel('.mentorClue').hidden||d.querySelectorAll('.reply .cpLine').length<2)throw Error(k+' steps');
   sel('[data-mentor-repeat]').click();
   if(!sel('.reply').hidden||sel('.mentorActions').hidden||sel('.mentorHit,.mentorMiss')||
      picks.some((b,i)=>b.disabled||b.getAttribute('aria-pressed')!=='false'||b.querySelector('b').textContent!=='AB'[i]))throw Error(k+' repeat');
   choose(yes);
   if(sel('.reply').hidden||!sel('.mentorHit')||!sel('.mentorClue').hidden)throw Error(k+' second answer');
   sel('[data-mentor-back]').click();d.remove();
   return JSON.stringify(localStorage)===before;
  },id);
  assert.ok(ok,id);
 }
 for(let i=0;i<6;i++){
  const labs=p.locator('nav [data-action=labs]'),menu=p.locator('[data-site-menu]');
  if(await labs.isHidden()&&await menu.isVisible())await menu.tap();
  await labs.tap();
  await p.locator('.item[data-lab="'+i+'"]').tap();
  await check('lab-'+(2+i));
 }
 const lab=url.endsWith('index.html')?new URL('lab.html',url).href:url+'#lab';
 await p.goto(lab);await p.locator('#tradePaper').waitFor();
 await p.evaluate(()=>localStorage.setItem('quant-cat.harbor.v1',JSON.stringify({done:Array.from({length:12},(_,i)=>i)})));
 await p.reload();await p.locator('#tradePaper').waitFor();
 for(let j=0;j<12;j++){
  await p.locator('#map').evaluate(b=>b.click());
  await p.locator('.leveltile[data-go="'+j+'"]').evaluate(b=>b.click());
  await check('trade-'+j);
  await p.locator('.toggle').evaluate(b=>b.click());
  await check('trade-'+(j+12));
 }
 await p.locator('#tradePaper').tap();
 assert.match(await p.locator('.drawing .promptBox p').textContent(),/涨至 18/);
 await ctx.close();console.log('PASS all 30 lab and trading follow-ups, no change to scores, data in drawing prompt');
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  await mentor(browser);
  await flows(browser);
  for(const width of [320,1280])await tour(browser,width);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
