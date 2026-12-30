// node check-sync.cjs [index.html | dist/Quant-Cat.html]
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href;
const click=(p,s)=>p.locator(s).first().evaluate(b=>b.click());
const state=(p,k='routes')=>p.evaluate(name=>JSON.parse(localStorage.getItem('quant-cat.'+name+'.v1')),k);
async function go(p){
 if(await p.locator('nav [data-action=home]').isHidden())await p.locator('[data-quiz-menu]').click();
 await p.locator('nav [data-action=home]').click();
 await click(p,'.place[data-ch="2"]');
 await click(p,'.item[data-q="2-1"]');
}
async function pick(p,n){
 await p.locator('.choice').filter({hasText:n+' 枚'}).evaluate(b=>b.click());
 await click(p,'[data-action=check]');
}
async function showNote(p){
 if(await p.locator('#qDraft textarea').isVisible())return;
 if(await p.locator('#moreStudy').isHidden())await p.locator('[data-quiz-menu]').click();
 await p.locator('#moreStudy [data-show-panel="qDraft"]').click();
 await p.locator('#qDraft textarea').waitFor();
}
async function write(p,value){
 await showNote(p);
 await p.locator('textarea').evaluate((field,v)=>{
  field.value=v;field.dispatchEvent(new Event('input',{bubbles:true}));
 },value);
}
async function check(ctx){
 const [a,b]=await Promise.all([ctx.newPage(),ctx.newPage()]);
 const errors=[];
 for(const p of [a,b])p.on('pageerror',e=>errors.push(e.message));
 await Promise.all([a.goto(url),b.goto(url)]);
 await Promise.all([go(a),go(b)]);
 await b.locator('[data-quiz-menu]').click();await b.locator('#medalCase').click();
 await pick(a,28);
 await a.locator('[data-quiz-menu]').click();await a.locator('#medalCase').click();
 await click(a,'[data-pin="7"]');
 await click(a,'[data-wear]');
 await b.waitForFunction(()=>document.querySelector('#medalCase').title.includes('扬帆啦'));
 assert.match(await b.locator('.pinRank').innerText(),/佩戴中/);
 for(const p of [a,b])await click(p,'.trophyRoom .shut');
 await b.locator('[data-learn]').click();
 assert.ok(await b.locator('.reading').isVisible());
 assert.equal(await b.locator('.lessonMore,[data-post-tab]').count(),0);
 await b.locator('[data-open-lesson="1"]').click();
 await b.locator('[data-turn="1"]').click();
 await click(b,'dialog[open] .shut');
 assert.equal((await state(b,'medals')).equipped,7);
 console.log('PASS wearing a badge survives an exploration in another tab');
 await write(a,'先数票数');
 await b.waitForFunction(()=>document.querySelector('textarea').value==='先数票数');
 // Simulate another renderer committing a stale snapshot with its own new note.
 await b.evaluate(()=>{
  const key='quant-cat.routes.v1',s=JSON.parse(localStorage.getItem(key));
  s.notes={'1-1':'另一页新题'};
  localStorage.setItem(key,JSON.stringify(s));
 });
 await b.waitForFunction(()=>JSON.parse(localStorage.getItem('quant-cat.routes.v1')).notes['2-1']==='先数票数');
 assert.deepEqual((await state(b)).notes,{'1-1':'另一页新题','2-1':'先数票数'});
 console.log('PASS independent notes survive a stale tab write');
 await showNote(b);
 await b.locator('textarea').evaluate(t=>t.dispatchEvent(new Event('compositionstart')));
 await write(b,'拼音还没选好');
 assert.equal((await state(b)).notes['2-1'],'先数票数');
 await write(a,'另一页新笔记');
 await write(b,'本页新笔记');
 await b.locator('textarea').evaluate(t=>t.dispatchEvent(new Event('compositionend')));
 assert.equal(await b.locator('[data-note-conflict]').getAttribute('hidden'),null);
 assert.equal((await state(b)).notes['2-1'],'另一页新笔记');
 await click(b,'[data-note-local]');
 await a.waitForFunction(()=>document.querySelector('textarea').value==='本页新笔记');
 assert.equal((await state(a)).notes['2-1'],'本页新笔记');
 await write(b,'');
 await a.waitForFunction(()=>document.querySelector('textarea').value==='');
 assert.deepEqual((await state(a)).notes,{'1-1':'另一页新题','2-1':''});
 console.log('PASS draft updates, IME conflicts and erasing notes');
 await pick(b,27);await b.locator('[data-quiz-menu]').click();await b.locator('nav [data-action=review]').click();
 await click(b,'.caseHistory');
 assert.equal(await b.locator('.traceList summary').innerText(),'27 枚');
 await go(a);await pick(a,28);
 await b.waitForSelector('[data-review-list] .empty');
 assert.equal(await b.locator('.caseHistory,dialog[open] [data-replay]').count(),0);
 assert.deepEqual((await state(b)).wrong,[]);
 assert.deepEqual((await state(b)).trails,{});
 await go(a);await pick(a,29);
 await b.waitForSelector('.caseHistory');
 await click(b,'.caseHistory');
 assert.equal(await b.locator('dialog[open] .traceList summary').innerText(),'29 枚');
 console.log('PASS live replay updates after a correction and another mistake');
 await write(a,'准备清除');
 await b.evaluate(()=>localStorage.removeItem('quant-cat.routes.v1'));
 await a.waitForFunction(()=>document.querySelector('textarea').value==='');
 await go(a);
 assert.deepEqual((await state(a)).notes,{});
 console.log('PASS removing the entire record does not restore old notes');
 await b.close();
 const recover=async o=>{
  await a.evaluate(value=>localStorage.setItem('quant-cat.routes.v1',JSON.stringify(value)),o);
  await a.reload();await go(a);return state(a);
 };
 const partial=await recover({won:['2-1','2-2'],wrong:null,labs:[3],notes:{'2-2':'草稿'}});
 assert.deepEqual(partial.won,['2-1','2-2']);
 assert.deepEqual(partial.labs,[3]);assert.deepEqual(partial.notes,{'2-2':'草稿'});
 const wrong=await recover({won:{},wrong:['1-4','2-1','x'],trails:{'1-4':[3,3,0],'2-1':[2]}});
 assert.deepEqual(wrong.wrong,['1-4','2-1']);assert.deepEqual(wrong.trails,{'1-4':[3],'2-1':[2]});
 const recovered=await recover({trails:{'1-4':[3,3],'2-1':[false],bad:[1]}});
 assert.deepEqual(recovered.wrong,['1-4']);assert.deepEqual(recovered.trails,{'1-4':[3]});
 assert.deepEqual(errors,[]);
 console.log('PASS partially damaged saves preserve intact progress, notes and trails');
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  ctx.setDefaultTimeout(8000);
  await check(ctx);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
