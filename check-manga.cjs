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
 await click('#medalCase');await click('[data-open-album]');
 assert.match(await el('.emptyAlbum').textContent(),/第一张/);
 await click('.pocketAlbum .returnQ');await click('dialog[open] .shut');
 await click('.place[data-ch="2"]');await click('.item[data-q="2-1"]');
 await click('[data-learn]');
 assert.equal(await el('.inkPanel').count(),2);
 await click('[data-strip="1"]');await click('[data-turn="1"]');
 assert.equal(await el('[data-strip="1"]').getAttribute('aria-pressed'),'true');
 await click('[data-strip="0"]');
 await click('.storyOptions button:has-text("零枚")');
 assert.equal(await el('.rethink').count(),1);
 await click('[data-again]');await click('.storyOptions button:has-text("一枚")');
 await click('[data-album]');
 assert.equal(await el('dialog[open]').count(),2);
 assert.equal(await el('dialog[open]').evaluateAll(ds=>new Set(ds.map(d=>d.getAttribute('aria-labelledby'))).size),2);
 await click('.albumPrompt summary');await click('[data-flip]');
 assert.equal(await el('.albumPrompt').getAttribute('open'),'');
 assert.equal(await el('.postcard.backCard').count(),0);
 await click('.pocketAlbum .returnQ');await click('[data-verify]');
 await click('[data-strip="2"]');await click('dialog[open] .shut');
 await p.reload();
 const result=await p.evaluate(async()=>{
  const bank=JSON.parse(document.getElementById('bank').textContent),ids=Array(8).fill(0);
  const issues=[],art=new Set(),rows=Object.values(CatEpisodes);
  const route=()=>localStorage.getItem('quant-cat.routes.v1'),before=route();
  let count=0,left=0;
  for(const q of bank){
   q.n=++ids[q.ch];q.key=q.ch+'-'+q.n;
   const fail=reason=>issues.push(q.key+' '+reason);
   try{
    const row=CatEpisodes[q.key];
    if(row.length!==9||row.some(v=>!v.trim())||row[8]!==q.title||row[3]===row[4]||row[5]===row[6]||row[7].includes('临时预览'))fail('episode');
    CatStudy.lesson(q,null);
    const d=document.querySelector('dialog[open]');
    const one=s=>d.querySelector(s),tap=s=>one(s).click();
    const valid=()=>{
     if(d.scrollWidth>d.clientWidth+1)fail('horizontal scroll');
     if(!one('.answerKey').textContent.includes(q.options[0])||!one('.reading').textContent.includes(q.hint)||!q.explain.split(/\n+/).every(s=>one('.reading').textContent.includes(s)))fail('lost solution');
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
    const buttons=[...d.querySelectorAll('[data-say]')];
    const yes=buttons.find(e=>e.textContent.slice(1)===row[3]),no=buttons.find(e=>e.textContent.slice(1)===row[4]);
    if(yes===buttons[0])left++;
    no.click();
    if(one('.rethink .inkBalloon').textContent!==row[6]||one('.inkChalk')||one('[data-album]'))fail('incorrect choice');
    valid();
    tap('[data-again]');
    if(one('.inkReply'))fail('retry');
    yes.click();yes.click();
    if(one('.agree .inkBalloon').textContent!==row[5]||one('.inkChalk strong').textContent!==row[7]||!one('[data-album]'))fail('correct choice');
    valid();
    for(const n of [1,2,0]){
     const sel='[data-strip="'+n+'"]';tap(sel);
     if(one(sel).getAttribute('aria-pressed')!=='true')fail('jump '+n);
     if(n===0&&d.scrollTop>1)fail('return');
    }
    d.close();d.remove();count++;
   }catch(e){fail(String(e));document.querySelector('dialog[open]')?.remove()}
  }
  for(const src of art){const im=new Image();im.src=src;await im.decode();if(im.naturalWidth<500)issues.push('bad art')}
  const cards=JSON.parse(localStorage.getItem('quant-cat.cards.v1'));
  return {count,total:rows.length,unique:[1,2,5,6,7].map(i=>new Set(rows.map(r=>r[i])).size),left,art:art.size,cards:cards.length,distinct:new Set(cards).size,unchanged:before===route(),issues:issues.slice(0,10)};
 });
 console.log(width,result);assert.deepEqual(result.issues,[]);
 assert.deepEqual(result.unique,Array(5).fill(464));assert.equal(result.count,464);
 assert.equal(result.total,464);assert.equal(result.cards,464);assert.equal(result.distinct,464);
 assert.ok(result.left>150&&result.left<314);assert.equal(result.art,3);assert.ok(result.unchanged);
 await p.reload();await click('#medalCase');assert.match(await el('.albumDoor').textContent(),/464 \/ 464/);
 await click('[data-open-album]');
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
