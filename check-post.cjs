// node check-post.cjs [index.html | dist/Quant-Cat.html] with Playwright and Chrome
'use strict';
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const url=pathToFileURL(resolve(process.argv[2]||'index.html')).href;
const errors=[];
async function page(ctx){
 const p=await ctx.newPage();
 p.setDefaultTimeout(10000);
 p.on('pageerror',err=>errors.push(String(err)));
 p.on('requestfailed',req=>errors.push(req.url().slice(0,120)));
 await p.goto(url);
 return p;
}
const route=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('quant-cat.routes.v1')));
const play=(p,key,wrong=false,enter=true)=>p.evaluate(([id,bad,go])=>{
 const [ch,n]=id.split('-');
 if(go){
  document.querySelector('.place[data-ch="'+ch+'"]').click();
  document.querySelector('.item[data-q="'+id+'"]').click();
 }
 const q=JSON.parse(document.querySelector('#bank').textContent).filter(x=>x.ch==ch)[n-1];
 [...document.querySelectorAll('.choice')].find(e=>e.querySelector('span').textContent===q.options[+bad]).click();
 document.querySelector('[data-action=check]').click();
},[key,wrong,enter]);
async function note(p,text){
 const field=p.locator('#qDraft textarea');
 if(await field.isHidden()){
  if(await p.locator('#moreStudy').isHidden())await p.locator('[data-quiz-menu]').click();
  await p.locator('#moreStudy [data-show-panel="qDraft"]').click();
 }
 await field.fill(text);
}
async function sync(browser){
 const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const a=await page(ctx),b=await page(ctx);
 await play(a,'1-1');await play(b,'2-1',true);
 await note(a,'先看人数');await note(b,'提案者也投票');
 await play(b,'2-1',false,false);
 let data=await route(a);
 assert.deepEqual(data.won,['1-1','2-1']);assert.deepEqual(data.wrong,['2-1']);
 assert.deepEqual(data.notes,{'1-1':'先看人数','2-1':'提案者也投票'});
 await b.evaluate(()=>localStorage.setItem('quant-cat.cards.v1',JSON.stringify([['2-1'],{},null,'bad','2-1'])));
 await b.reload();
 await b.locator('.place[data-ch="2"]').click();await b.locator('.item[data-q="2-1"]').click();
 await b.locator('[data-quiz-menu]').click();await b.locator('#medalCase').click();await b.locator('[data-open-album]').click();
 assert.equal(await b.locator('.pickCard option').count(),1);
 await b.locator('[data-flip]').click();await b.locator('.pocketAlbum .returnQ').click();
 await b.locator('dialog[open] .shut').click();await play(b,'2-1',false,false);
 assert.deepEqual((await route(a)).wrong,['2-1']);
 await b.reload();await play(b,'2-1');await note(a,'重新计算');
 data=await route(b);
 assert.deepEqual(data.wrong,[]);assert.equal(data.notes['2-1'],'提案者也投票');
 for(const [p,key] of [[a,'3-33'],[b,'6-21']])await p.evaluate(k=>{
  CatMail.open(k);
  [...document.querySelectorAll('[data-answer]')].find(e=>e.querySelector('span').textContent===CatLetters[k][1]).click();
  document.querySelector('[data-mail-close]').click();
 },key);
 await a.reload();await a.click('[data-practice-hub]');
 assert.match(await a.locator('.mailDoor').innerText(),/2 \/ 464/);
 assert.deepEqual((await route(a)).won,['1-1','2-1']);
 // Sync into a live empty queue, then keep the open reply and nested passport stable.
 await a.locator('.mailDoor').click();
 await a.locator('[data-scope]').selectOption('retry');
 await a.locator('.mailDone').waitFor();
 await a.locator('[data-scope]').focus();
 const send=async i=>b.evaluate(n=>{
  CatMail.open('1-1');
  [...document.querySelectorAll('dialog.mailDesk[open] [data-answer]')].find(el=>el.querySelector('span').textContent===CatLetters['1-1'][n]).click();
  document.querySelector('dialog.mailDesk[open] [data-mail-close]').click();
 },i);
 await send(2);
 await a.locator('.mailSeal:has-text("待重试")').waitFor();
 assert.equal(await a.locator('[data-scope]:focus').count(),1);
 assert.equal(await a.locator('[data-letter] option').count(),1);
 await a.evaluate(()=>[...document.querySelectorAll('[data-answer]')].find(el=>el.querySelector('span').textContent===CatLetters['1-1'][2]).click());
 const reply=await a.locator('.mailExplain').innerText();
 await a.locator('[data-stamp-book]').click();await a.locator('[data-travel="4"]').focus();
 await send(1);
 await a.locator('[data-travel="1"].lit').waitFor();
 assert.equal(await a.locator('[data-travel="4"]:focus').count(),1);
 await a.locator('[data-book-back]').click();
 assert.match(await a.locator('.mailTotal b').innerText(),/3 \/ 464/);
 assert.equal(await a.locator('.mailSeal.received').count(),1);
 assert.equal(await a.locator('.mailExplain').innerText(),reply);
 await a.locator('[data-next-mail]').click();await a.locator('.mailDone').waitFor();
 await ctx.close();console.log('Two tabs, notes, mistakes, cards and stamps passed');
}
async function ink(b){
 const t=await b.newContext(),abc=await Promise.all([t.newPage(),t.newPage(),t.newPage()]);
 const [a,p,c]=abc;
 const open=(page,key='2-1')=>page.evaluate(id=>{window.CatStudy.draw({key:id,title:'a',q:'b'})},key);
 const close=async page=>{await page.click('.study .shut');await page.waitForSelector('dialog',{state:'detached'})};
 const ready=page=>page.waitForSelector('canvas:not([inert])');
 const dot=(page,frac)=>page.evaluate(f=>{
   const canvas=document.querySelector("canvas"),ctx=canvas.getContext('2d');
   return ctx.getImageData(Math.round(canvas.width*f),Math.round(canvas.height*.5),1,1).data[3]>0
 },frac);
 const mark=async(page,f)=>{const box=await page.locator('canvas').boundingBox();await page.mouse.click(box.x+box.width*f,box.y+box.height*.5)};
 await Promise.all(abc.map(async page=>{page.setDefaultTimeout(12000);page.on('pageerror',err=>errors.push(String(err)));await page.goto(url)}));
 await open(a);await ready(a);await mark(a,.2);assert.ok(await dot(a,.2));
 await open(c,'2-2');await ready(c);await close(c);
 await open(p);await p.waitForSelector('.inkFoot:has-text("另一页")');await close(p);await open(p);
 await p.waitForSelector('.inkFoot:has-text("另一页")');await close(a);await ready(p);
 assert.ok(await dot(p,.2));await mark(p,.5);await close(p);
 await open(a);await ready(a);assert.ok(await dot(a,.2));assert.ok(await dot(a,.5));await mark(a,.8);
 await close(a);await open(p);await ready(p);for(const f of [.2,.5,.8])assert.ok(await dot(p,f));
 await p.click('[data-tool=clean]');await close(p);await open(a);await ready(a);for(const f of [.2,.5,.8])assert.ok(!await dot(a,f));await close(a);
 await open(a,'2-5');await ready(a);await open(p,'2-5');await p.waitForSelector('.inkFoot:has-text("另一页")');await a.evaluate(()=>dispatchEvent(new Event("pagehide")));await ready(p);await close(p);
 console.log('PASS pagehide');
 console.log('PASS queued edit, cancellation, cross-tab handoff, parallel keys and clear');
 await a.evaluate(()=>{
   localStorage.setItem('quant-cat.sketch.v1.2-2',JSON.stringify({ratio:-1,strokes:[null,{}, {tool:'pen',pts:[]}, {tool:'pen',width:12,pts:[800,440],color:'#efa456'}, {tool:'line',width:3,pts:[20,10,5],color:'#000000'}]}));
 });
 await open(a,'2-2');await ready(a);assert.ok(await dot(a,.5));await a.click('[data-tool=undo]');assert.ok(!await dot(a,.5));await close(a);
 console.log('PASS invalid ratio, malformed strokes, undo');
 for(const page of [a,p])await page.evaluate(()=>Object.defineProperty(navigator,'locks',{value:undefined}));
 await open(a);await ready(a);await mark(a,.2);await a.waitForSelector('.inkFoot:has-text("已保存")');await close(a);
 await open(p);await ready(p);await mark(p,.5);await p.waitForSelector('.inkFoot:has-text("已保存")');await close(p);
 await open(a);await ready(a);assert.ok(await dot(a,.2));assert.ok(await dot(a,.5));await close(a);
 console.log('PASS no Web Locks fallback');
 await t.close();
}
async function walk(browser,width,height){
 const ctx=await browser.newContext({viewport:{width,height},isMobile:width<800,hasTouch:true,reducedMotion:'reduce',locale:'zh-CN'});
 const p=await page(ctx),one=s=>p.locator(s),tap=s=>one(s).tap(),select=(s,v)=>one(s).selectOption(v);
 await tap('[data-practice-hub]');await tap('.mailDoor');await tap('[data-stamp-book]');
 assert.equal(await one('.stampGrid .waiting').count(),7);
 await tap('[data-travel="2"]');assert.equal(await one('[data-island]').inputValue(),'2');
 await select('[data-letter]','2-1');
 await tap('[data-reread]');
 assert.equal(await one('dialog.hasEpisode[open] .inkPanel:visible').count(),2);
 assert.equal(await one('[data-post-tab]').count(),0);
 await tap('.hasEpisode .shut');
 await tap('[data-mail-draw]');await one('.drawing canvas').waitFor();
 const expectedPrompt=await p.evaluate(()=>CatLetters['2-1'][0]);
 assert.equal(await one('.drawing .promptBox p').textContent(),expectedPrompt);
 await tap('.drawing .shut');
 const reply=async index=>{
  const side=await p.evaluate(i=>[...document.querySelectorAll('[data-answer]')].findIndex(e=>e.querySelector('span').textContent===CatLetters['2-1'][i]),index);
  await tap('[data-answer="'+side+'"]');
 };
 await reply(2);await select('[data-scope]','retry');
 assert.equal(await one('[data-letter] option').count(),1);
 await reply(1);await tap('[data-next-mail]');assert.equal(await one('.mailDone').count(),1);
 await tap('[data-all]');await tap('[data-stamp-book]');assert.equal(await one('.stampGrid .lit').count(),1);
 await tap('[data-book-back]');await select('[data-scope]','todo');assert.equal(await one('[data-letter]').inputValue(),'2-2');
 await tap('[data-next-mail]');assert.equal(await one('[data-letter]').inputValue(),'2-3');
 await tap('[data-mail-close]');assert.equal(await one('dialog[open]').count(),0);
 await tap('.place[data-ch="2"]');await tap('.item[data-q="2-1"]');await tap('[data-learn]');
 assert.equal(await one('[data-post-tab]').count(),0);
 assert.ok(await one('.reading').isVisible());
 await tap('[data-open-lesson="0"]');
 await tap('.storyOptions button:has-text("一枚")');
 await tap('.hasEpisode .shut');await tap('[data-quiz-menu]');await tap('#medalCase');
 await tap('[data-open-album]');await tap('[data-flip]');
 assert.match(await one('.mailInvite.inAlbum strong').innerText(),/再练/);
 await tap('.mailInvite.inAlbum');
 assert.equal(await one('[data-mail-close]').innerText(),'回到卡册');
 await reply(1);
 assert.ok(await one('.mailYes').isVisible());
 await tap('[data-mail-close]');assert.equal(await one('.postcard.backCard').count(),1);
 assert.deepEqual((await route(p)).won,[]);
 await ctx.close();console.log('Tap flow passed at',width);
}
async function full(browser,width,height){
 const ctx=await browser.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600,reducedMotion:'reduce'});
 const p=await page(ctx);
 const result=await p.evaluate(async()=>{
  const ids=Array(8).fill(0),keys=JSON.parse(document.querySelector('#bank').textContent).map(q=>q.ch+'-'+(++ids[q.ch]));
  const issues=[],prompts=new Set(),why=new Set(),pictures=new Set();
  const route=()=>localStorage.getItem('quant-cat.routes.v1'),before=route();
  let left=0;
  const curve=k=>CatFigures.samples(CatFigures.data.get(k));
  if(curve('6-21')[0].y!==0||curve('6-21').at(-1).y!==0||curve('3-33').at(-1).y>=0)issues.push('curve endpoints');
  if(Object.keys(CatLetters).length!==keys.length)issues.push('deck length');
  const art=new Image();art.src=getComputedStyle(document.querySelector('.mailArt')).backgroundImage.slice(5,-2);
  await art.decode();if(art.naturalWidth<512)issues.push('stamp image');
  for(const k of keys){
   const fail=msg=>issues.push(k+' '+msg);
   const [prompt,correct,other,reason]=CatLetters[k];
   if(!CatEpisodes[k]||!prompt||!reason||!correct||!other||correct===other)fail('bad row');
   prompts.add(prompt);why.add(reason);
   CatMail.open(k);
   const d=document.querySelector('dialog.mailDesk[open]'),get=s=>d.querySelector(s);
   const option=label=>[...d.querySelectorAll('[data-answer]')].find(b=>b.querySelector('span').textContent===label);
   const fits=()=>{
    if(d.scrollWidth>d.clientWidth+1)fail('overflow');
    for(const e of d.querySelectorAll('.mailPrompt,.letterOptions button,.mailExplain p,.mailBy b')){
     if(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+2)fail('cut text '+e.textContent);
    }
   };
   pictures.add(getComputedStyle(get('.mailBy .mailArt')).backgroundPosition);
   if(get('.mailPrompt').textContent!==prompt)fail('prompt');
   if(option(correct).dataset.answer==='0')left++;
   option(other).click();fits();
   if(!get('.letterNo')||get('.mailNo p')?.textContent!==reason||CatMail.stamped(k))fail('wrong');
   get('[data-mail-retry]').click();
   if(get('.mailExplain'))fail('retry');
   option(correct).click();fits();
   if(!get('.letterYes')||!get('.mailSeal.received')||get('.mailYes p')?.textContent!==reason||!CatMail.stamped(k))fail('right');
   d.close();d.remove();
  }
  const data=JSON.parse(localStorage.getItem('quant-cat.post.v1'));
  return {count:keys.length,prompts:prompts.size,reasons:why.size,pictures:pictures.size,left,stamps:new Set(data.stamps).size,retry:data.retry.length,unchanged:route()===before,issues:issues.slice(0,8)};
 });
 console.log(width,result);assert.deepEqual(result.issues,[]);
 assert.equal(result.count,464);assert.equal(result.prompts,464);assert.equal(result.reasons,464);assert.equal(result.pictures,7);
 assert.ok(result.left>120&&result.left<344);assert.equal(result.stamps,464);assert.equal(result.retry,0);assert.ok(result.unchanged);
 await p.reload();await p.click('[data-practice-hub]');
 await p.locator('.mailDoor').click();await p.locator('[data-stamp-book]').click();
 assert.equal(await p.locator('.stampGrid .full').count(),7);
 assert.ok(await p.locator('.stampBook').evaluate(d=>d.clientWidth>=d.scrollWidth-1));await ctx.close();
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  await sync(browser);
  await ink(browser);
  for(const [w,h] of [[320,640],[720,361],[1280,880]])await walk(browser,w,h);
  for(const [w,h] of [[320,640],[1280,880]])await full(browser,w,h);
  assert.deepEqual(errors,[]);console.log('All mail checks passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
