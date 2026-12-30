// node check-manga.cjs [index.html | dist/Quant-Cat.html] with Playwright and Chrome
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(resolve(process.argv[2]||'index.html')).href;
async function check(browser,width,height){
 const phone=width<600,errors=[];
 const p=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,reducedMotion:'reduce',locale:'zh-CN'});
 p.setDefaultTimeout(9500);
 p.on('pageerror',err=>errors.push(String(err)));
 p.on('requestfailed',r=>errors.push(r.url().slice(0,110)));
 const el=s=>p.locator(s);
 const click=s=>phone?el(s).tap():el(s).click();
 await p.goto(url);
 const toggle='button[data-practice-hub]',panel=el('#practiceHub');
 const activities=panel.locator('.afterSchool button,.duVenues button');
 assert.equal(await el(toggle).getAttribute('aria-controls'),'practiceHub');
 assert.equal(await el(toggle).getAttribute('aria-expanded'),'false');
 assert.ok(await panel.isHidden());
 assert.equal(await activities.count(),6);
 await click(toggle);
 assert.equal(await el(toggle).getAttribute('aria-expanded'),'true');
 assert.ok(await panel.isVisible());
 for(const activity of await activities.all()){
  assert.ok(await activity.isVisible());
  assert.doesNotMatch(await activity.innerText(),/0\s*\//);
 }
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
 await click(toggle);
 assert.equal(await el(toggle).getAttribute('aria-expanded'),'false');
 assert.ok(await panel.isHidden());
 await click('#medalCase');await click('[data-open-album]');
 assert.match(await el('.emptyAlbum').textContent(),/第一张/);
 await click('.pocketAlbum .returnQ');await click('dialog[open] .shut');
 await click('.place[data-ch="2"]');await click('.item[data-q="2-1"]');
 assert.equal((await el('[data-learn]').innerText()).trim(),'讲解');
 await click('[data-learn]');
 assert.equal(await el('dialog[open],.inkPanel,.storyNav').count(),0);
 assert.ok(await el('#inlineReading .lnPlain').isVisible());
 const open=async n=>{
  await click('[data-open-lesson="'+n+'"]');
  assert.equal(await el('.hasEpisode .reading,.storyNav,.trailSheet,[data-again],[data-verify]').count(),0);
  assert.equal(await el('.inkStory').count(),1-n);
  assert.equal(await el('.comicPanel').count(),n);
 };
 const close=async()=>{await click('.hasEpisode .shut');await el('.hasEpisode').waitFor({state:'detached'})};
 await open(1);await click('[data-turn="1"]');await close();
 await open(0);assert.equal(await el('.inkPanel').count(),2);
 await click('.storyOptions button:has-text("零枚")');
 assert.equal(await el('.rethink').count(),1);
 assert.equal(await el('.inkLinks').count(),0);
 await close();
 await open(1);assert.equal(await el('.catVote').count(),2);await close();
 await open(0);
 assert.ok(await el('.rethink').isVisible());
 assert.match(await el('[data-say][aria-pressed=true]').textContent(),/零枚/);
 await click('.storyOptions button:has-text("一枚")');
 assert.equal(await el('.inkLinks').count(),0);
 assert.ok(await el('.inkChalk').isVisible());await close();
 await click('[data-quiz-menu]');await click('#medalCase');await click('[data-open-album]');
 await click('[data-flip]');
 assert.equal(await el('dialog[open]').count(),2);
 assert.equal(await el('dialog[open]').evaluateAll(ds=>new Set(ds.map(d=>d.getAttribute('aria-labelledby'))).size),2);
 await click('.albumPrompt summary');
 assert.equal(await el('.albumPrompt .cardBrief').textContent(),await p.evaluate(()=>CatPlain['2-1']));
 assert.ok(await el('.albumPrompt').evaluate(e=>e.scrollHeight<=e.clientHeight+1));
 await click('[data-flip]');
 assert.equal(await el('.albumPrompt .cardBrief').count(),0);
 assert.equal(await el('.albumPrompt').getAttribute('open'),'');
 assert.equal(await el('.postcard.backCard').count(),0);
 await click('.pocketAlbum .returnQ');await click('dialog[open] .shut');
 await p.reload();
 const result=await p.evaluate(async()=>{
  const bank=JSON.parse(document.getElementById('bank').textContent),ids=Array(8).fill(0);
  const issues=[],art=new Set(),rows=Object.values(CatEpisodes);
  const route=()=>localStorage.getItem('quant-cat.routes.v1'),before=route();
  let count=0,left=0,terms=0;
  for(const q of bank){
   q.n=++ids[q.ch];q.key=q.ch+'-'+q.n;
   const fail=reason=>issues.push(q.key+' '+reason);
   try{
    const row=CatEpisodes[q.key];
    if(row.length!==9||row.some(v=>!v.trim())||row[8]!==q.title||row[3]===row[4]||row[5]===row[6]||row[7].includes('临时预览'))fail('episode');
    // Check the whole illustrated deck independently of what the quiz recommends.
    const d=CatStudy.lesson(q,null,{parts:'ce',initial:0});
    const one=s=>d.querySelector(s),tap=s=>one(s).click();
    const panels=[one('.inkStory'),one('.comicPanel,.experimentBox'),one('.reading')];
    const active=n=>{
     for(const [i,panel] of panels.entries()){
      if(panel.checkVisibility()!==(n===i)||one('[data-strip="'+i+'"]').getAttribute('aria-pressed')!==String(n===i))fail('wrong panel '+i+' on '+n);
     }
     if(one('.trailSheet'))fail('unexpected worksheet');
    };
    active(0);
    tap('[data-strip="2"]');active(2);
    const reading=one('.reading'),anchor=reading.querySelector('[data-z-quote]');
    if(anchor?.dataset.zQuote!==q.key||anchor.textContent!==CatZoomRows[q.key][0])fail('slow-motion quote');
    if(one('.lessonMore,.comicActions,.readActions,[data-post-tab],.lnTip,.zkInvite'))fail('redundant lesson tools');
    if(reading.querySelector('.lnPlain')?.textContent!==CatPlain[q.key])fail('missing or mismatched plain explanation');
    const details=reading.querySelector('.cpStudyProof');
    // A closed <details> can retain layout widths even when the proof is hidden.
    if(!details || details.open || anchor?.checkVisibility() || !reading.querySelector('.answerKey').checkVisibility())fail('initial reading state');
    details.querySelector('summary').click();
    if(!details.open || !anchor?.checkVisibility())fail('proof not available');
    const lines=[...details.querySelectorAll(':scope > p')].map(p=>p.textContent);
    details.querySelector('summary').click();
    if(details.open || anchor?.checkVisibility())fail('proof did not close');
    if(JSON.stringify(lines)!==JSON.stringify(q.explain.split(/\n+/).filter(Boolean)))fail('solution changed');
    tap('[data-strip="0"]');active(0);
    const valid=()=>{
     if(d.scrollWidth>d.clientWidth+1)fail('horizontal scroll');
     if(!CatAnswerLines[q.key]&&!one('.answerKey').textContent.replace(/[\s／]/g,c=>c==='／'?'/':'').includes(q.options[0].replace(/[\s／]/g,c=>c==='／'?'/':''))||!q.explain.split(/\n+/).every(s=>one('.reading').textContent.includes(s)))fail('lost solution');
     if(!one('.comicPanel,.experimentBox')||!one('.promptBox p').textContent.includes(q.q))fail('lost exercise');
     for(const e of d.querySelectorAll('.inkBalloon,.storyOptions button,.inkChalk strong')){
      // The balloon tail intentionally protrudes. Only measure actual text.
      const r=document.createRange(),box=e.getBoundingClientRect();
      r.selectNodeContents(e);
      const content=r.getBoundingClientRect();
      if(content.left<box.left-1||content.right>box.right+1||content.bottom>box.bottom+1)fail('truncated '+e.textContent);
     }
    };
    if(one('.firstFrame .inkBalloon').textContent!==row[1]||one('.nextFrame .inkBalloon').textContent!==row[2])fail('dialogue');
    if(!one('.inkCutaway .sheet-props')||one('.inkCutaway .sheet-props').style.getPropertyValue('--mx').startsWith('-'))fail('prop');
    if(q.n===1)for(const e of d.querySelectorAll('.inkTile'))art.add(getComputedStyle(e).backgroundImage.slice(5,-2));
    const checkTerms=scope=>{
     for(const word of d.querySelectorAll(scope+' [data-cp-term]')){
      const before=localStorage.getItem('quant-cat.cards.v1'),answer=one('[data-say][aria-pressed=true]');
      const box=word.closest('.cpHint');
      word.click();
      const note=box.nextElementSibling;
      if(!note?.classList.contains('cpNote')||!note.checkVisibility()||
         !note.textContent.startsWith(word.textContent)||word.getAttribute('aria-expanded')!=='true'||
         note.scrollWidth>note.clientWidth+1||d.scrollWidth>d.clientWidth+1)fail('definition '+word.textContent);
      word.click();
      if(!note.hidden||word.getAttribute('aria-expanded')!=='false'||
         answer!==one('[data-say][aria-pressed=true]')||localStorage.getItem('quant-cat.cards.v1')!==before)fail('definition changed answer');
      terms++;
     }
    };
    checkTerms('.inkSpread');
    const buttons=[...d.querySelectorAll('[data-say]')];
    const yes=buttons.find(e=>e.textContent.slice(1)===row[3]),no=buttons.find(e=>e.textContent.slice(1)===row[4]);
    if(yes===buttons[0])left++;
    no.click();
    if(one('.rethink .inkBalloon').textContent!==row[6]||one('.inkChalk')||one('[data-album]'))fail('incorrect choice');
    valid();
    checkTerms('.inkResult');
    tap('[data-again]');
    if(one('.inkReply'))fail('retry');
    yes.click();yes.click();
    if(one('.agree .inkBalloon').textContent!==row[5]||one('.inkChalk strong').textContent!==row[7]||!one('[data-album]'))fail('correct choice');
    valid();
    checkTerms('.inkResult');
    for(const n of [1,2,0]){
     const sel='[data-strip="'+n+'"]';tap(sel);
     if(one(sel).getAttribute('aria-pressed')!=='true')fail('jump '+n);
     active(n);
     if(n===0&&d.scrollTop>1)fail('return');
    }
    if(one('[data-say][aria-pressed=true]')!==yes||one('.agree .inkBalloon')?.textContent!==row[5])fail('answer lost on switch');
    d.close();d.remove();count++;
   }catch(e){fail(String(e));document.querySelector('dialog[open]')?.remove()}
  }
  for(const src of art){const im=new Image();im.src=src;await im.decode();if(im.naturalWidth<500)issues.push('bad art')}
  const cards=JSON.parse(localStorage.getItem('quant-cat.cards.v1'));
  return {count,terms,total:rows.length,unique:[1,2,5,6,7].map(i=>new Set(rows.map(r=>r[i])).size),left,art:art.size,cards:cards.length,distinct:new Set(cards).size,unchanged:before===route(),issues:issues.slice(0,10)};
 });
 console.log(width,result);assert.deepEqual(result.issues,[]);
 assert.ok(result.terms>0);assert.deepEqual(result.unique,Array(5).fill(464));assert.equal(result.count,464);
 assert.equal(result.total,464);assert.equal(result.cards,464);assert.equal(result.distinct,464);
 assert.ok(result.left>150&&result.left<314);assert.equal(result.art,3);assert.ok(result.unchanged);
 await p.reload();await click('#medalCase');assert.match(await el('.albumDoor').textContent(),/464 \/ 464/);
 await click('[data-open-album]');
 const album=await p.evaluate(()=>{
  const d=document.querySelector('.pocketAlbum[open]'),select=d.querySelector('.pickCard select');
  const ids=[...select.options].map(opt=>[opt.value,opt.textContent.split(' ')[0]]);
  const one=s=>d.querySelector(s),issues=[];
  const count=ids.length;let reads=0;
  for(const [val] of ids){
   select.value=val;select.dispatchEvent(new Event('change'));
   const id=one('.postcardTop small').textContent,episode=CatEpisodes[id];
   if(one('.cardBrief')||one('.backCard')||one('.cardLine')?.textContent!==episode[1])issues.push(id+' front');
   one('[data-flip]').click();
   const answer=one('.cardYes');
   if(one('.cardAsk')?.textContent!==episode[2]||answer?.textContent!=='✓ '+episode[3]||
      one('.cardLine')?.textContent!==episode[5]||one('.cardRule strong')?.textContent!==episode[7])issues.push(id+' answer');
   const prompt=one('.albumPrompt');prompt.open=true;
   if(one('.cardBrief')?.textContent!==CatPlain[id]||d.scrollWidth>d.clientWidth+1||
      prompt.scrollHeight>prompt.clientHeight+1||one('.postcard').scrollWidth>one('.postcard').clientWidth+1)issues.push(id+' reading');
   reads++;
  }
  return {count,reads,issues:issues.slice(0,5)};
 });
 assert.equal(album.count,464);assert.equal(album.reads,464);assert.deepEqual(album.issues,[]);
 await el('.albumTools select').selectOption('5');
 assert.equal(await el('.pickCard option').count(),66);
 await el('.pickCard select').selectOption('55');
 assert.equal(await el('.postcardTop small').textContent(),'5-11');
 await click('[data-flip]');assert.equal(await el('.backCard strong').textContent(),await p.evaluate(()=>CatEpisodes['5-11'][7]));
 await click('[data-shift="1"]');assert.equal(await el('.postcardTop small').textContent(),'5-10');
 assert.equal(await el('.postcard.backCard').count(),0);
 await click('[data-shift="-1"]');await click('.pocketAlbum .returnQ');
 assert.equal(await el('.pinGrid button:not(.dimmed)').count(),2);
 assert.deepEqual(errors,[]);await p.close();
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{await check(browser,320,640);await check(browser,1280,880)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
