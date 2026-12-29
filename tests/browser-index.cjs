'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),fs=require('node:fs');
const file=pathToFileURL(path.resolve(process.argv[2]||'index.html')).href;
const lines=fs.readFileSync(path.resolve(__dirname,'../book-map.tsv'),'utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split('\t'));
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const width of [320,390,1366]){
   const p=await browser.newPage({viewport:{width,height:width===320?690:845},isMobile:width<700,hasTouch:width<700,reducedMotion:'reduce'});
   const err=[];p.setDefaultTimeout(7000);
   p.on('pageerror',e=>err.push(String(e)));p.on('requestfailed',r=>err.push(r.url().slice(0,100)));
   const widthCheck=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'width '+width);
   const snap=async name=>{if(process.env.QC_PREVIEW)await p.screenshot({path:'.qa/'+name+width+'.png'});};
   await p.goto(file);await widthCheck();await snap('newhome');
   await p.locator('[data-action=book]').click();
   for(let c=1;c<=7;c++){
    await p.locator('[data-book="'+c+'"]').click();
    const ids=await p.locator('[data-bq]').evaluateAll(ns=>ns.map(n=>n.dataset.bq));
    assert.deepEqual(ids,lines.filter(l=>+l[1]===c).flatMap(l=>l[5].split(',')));
    await widthCheck();
   }
   await p.locator('#bookNum').fill('7');await p.locator('#bookFind button').click();
   assert.equal(await p.locator('[data-bq="2-39"]').count(),1);
   await snap('newbook');await widthCheck();
   await p.locator('#bookTerm').fill('十二枚不明砝码');
   assert.equal(await p.locator('.linkRow').count(),1);
   await p.locator('[data-bq="2-39"]').click();
   assert.match(await p.locator('.sidebar h2').textContent(),/十二枚/);
   await widthCheck();
   await p.locator('.route [data-action=back]').click();
   assert.equal(await p.locator('#bookTerm').inputValue(),'十二枚不明砝码');
   await p.locator('#bookTerm').fill('不存在的词qq');
   assert.equal(await p.locator('.empty').count(),1);
   if(width===390){
    const actual=await p.evaluate(()=>{
     const out=[];
     for(let n=1;n<=191;n++){
      const field=document.getElementById('bookNum');
      field.value=String(n);field.form.requestSubmit();
      const keys=[...new Set([...document.querySelectorAll('[data-bq]')].map(q=>q.dataset.bq))].join(',');
      out.push(keys||'-');
     }
     return out;
    });
    const expected=fs.readFileSync(path.resolve(__dirname,'../page-guide.tsv'),'utf8').trim().split(/\r?\n/).slice(1).map(r=>r.split('\t')[6]);
    assert.deepEqual(actual,expected);
   }
   for(const page of [104,170,191]){
    await p.locator('#bookNum').fill(String(page));await p.locator('#bookFind button').click();
    if(page!==191)assert.equal(await p.locator('.empty').count(),1);
    else assert((await p.locator('[data-bq]').count())>=2);
   }
   await p.locator('#bookFile').setInputFiles({name:'testing.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\n%%EOF')});
   await p.waitForSelector('#bookSummary a');
   assert.match(await p.locator('#bookSummary a').getAttribute('href'),/^blob:.*#page=96$/);
   await p.locator('#bookNum').fill('7');await p.locator('#bookFind button').click();
   await p.locator('#bookSummary [data-page="8"]').click();
   await p.locator('[data-bq="2-39"]').click();
   assert.match(await p.locator('.sidebar a').getAttribute('href'),/#page=5$/);
   await p.locator('.route [data-action=back]').click();
   assert.equal(await p.locator('#bookNum').inputValue(),'8');
   await p.locator('[data-book="1"]').click();
   await p.locator('[data-bq="1-1"]').click();
   const correct=await p.evaluate(()=>JSON.parse(document.getElementById('bank').textContent)[0].options[0]);
   await p.locator('.choice').filter({hasText:correct}).click();
   await p.locator('[data-action=check]').click();await p.locator('[data-action=next]').click();
   assert.equal(await p.locator('.sidebar h2').textContent(),'会做，还是会讲');
   await p.locator('.route [data-action=back]').click();
   assert.equal(await p.locator('[data-bq].done').count(),1);
   await p.locator('header nav [data-action=home]').click();
   await p.locator('.intro [data-q]').click();
   assert.equal(await p.locator('.sidebar h2').textContent(),'会做，还是会讲');
   if(width===390){
    const all=[...new Set(lines.flatMap(r=>r[5].split(',')))];
    assert.equal(all.length,450);
    const lastTwo=['3-59','7-58'];
    await p.evaluate(ids=>localStorage.setItem('quant-cat.routes.v1',JSON.stringify({won:ids,wrong:[]})),all.filter(k=>!lastTwo.includes(k)));
    await p.reload();await p.locator('[data-action=book]').click();
    assert.match(await p.locator('.bookShelf').textContent(),/对照练习 448 \/ 450 题/);
    await p.locator('#bookTerm').fill('2-3');
    assert.deepEqual(await p.locator('[data-bq]').evaluateAll(a=>a.map(b=>b.dataset.bq)),['2-3']);
    await p.locator('[data-action=readThrough]').click();
    for(const id of lastTwo){
     const q=await p.evaluate(id=>{const [ch,n]=id.split('-').map(Number);return JSON.parse(document.getElementById('bank').textContent).filter(q=>q.ch===ch)[n-1]},id);
     assert.equal(await p.locator('.sidebar h2').textContent(),q.title);
     const answers=await p.locator('.choice span').allTextContents();
     await p.locator('.choice').nth(answers.indexOf(q.options[0])).click();
     await p.locator('[data-action=check]').click();
     if(id==='7-58')assert.match(await p.locator('#response').textContent(),/全书通关/);
     await p.locator('[data-action=next]').click();
    }
    assert.match(await p.locator('.bookShelf').textContent(),/已完成 347 \/ 347 项/);
    assert.equal(await p.locator('[data-action=readThrough]').count(),0);
    assert.match(await p.locator('.bookShelf').textContent(),/对照练习 450 \/ 450 题/);
    await p.reload();
    assert.match(await p.locator('.intro h1').textContent(),/绿皮书全书通关/);
    assert.match(await p.locator('.gamebar p').textContent(),/450 \/ 464/);
    console.log('PASS book-order catch-up and 347/347 without extensions');
   }
   assert.deepEqual(err,[]);
   console.log('PASS book index at '+width+'px: all rows, search, PDF links, return, queue and progress');
   await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
