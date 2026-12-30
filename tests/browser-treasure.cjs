'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const p=await browser.newPage({viewport:{width:375,height:760},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5000);
  const file=process.argv[2]||'index.html';
  await p.goto(pathToFileURL(path.resolve(file)).href);
  const bank=JSON.parse(await p.locator('#bank').textContent());
  const tally={},questions=new Map(bank.map(q=>[q.ch+'-'+(tally[q.ch]=(tally[q.ch]||0)+1),q]));
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('quant-cat.routes.v1')));
  const tap=action=>p.locator('[data-action="'+action+'"]').tap();
  const map=()=>p.locator('nav [data-action="home"]').tap();
  const treasure=async()=>{
   const hub=p.locator('#practiceHub');
   assert.ok(await hub.isHidden());
   await p.locator('[data-practice-hub]').tap();
   assert.ok(await hub.locator('[data-action="random"]').isVisible());
   await hub.locator('[data-action="treasure"]').tap();
  };
  const choose=async answer=>{
   const opts=await p.locator('.choice span').allTextContents();
   assert.ok(opts.includes(answer));
   await p.locator('.choice').nth(opts.indexOf(answer)).tap();await tap('check');
  }
  await tap('book');await tap('fresh');
  const fresh=await p.locator('[data-bq]').evaluateAll(a=>a.map(b=>b.dataset.bq));
  assert.equal(new Set(fresh).size,74);
  assert.ok(fresh.every(k=>questions.get(k).added));
  await p.locator('[data-bq="3-73"]').tap();
  await p.locator('[data-quiz-menu]').tap();
  await p.locator('[data-show-panel=qTerms]').tap();
  assert.match(await p.locator('.terms').innerText(),/半正定/);
  await p.locator('.route [data-action=back]').tap();
  assert.equal(await p.locator('#bookTerm').inputValue(),'本次新增');
  await map();await treasure();
  for(let lap=0;lap<7;lap++){
   await tap('hunt');
   const keys=(await state()).hunt.keys;
   assert.equal(new Set(keys).size,3);
   for(let i=0;i<3;i++){
    const q=questions.get(keys[i]);
    assert.equal(q.ch,lap+1);
    assert.equal(await p.locator('.question').textContent(),q.q);
    if(!lap&&!i){
     await choose(q.options[1]);
     assert.equal((await state()).hunt.at,0);
    }
    await choose(q.options[0]);
    if(i===0){
     await p.reload();await treasure();await tap('hunt');
     assert.equal((await state()).hunt.at,1);
    }else await tap('next');
   }
   assert.equal((await state()).hunt,null);
   assert.equal((await state()).treasures,lap+1);
   assert.equal(await p.locator('.found').count(),lap+1);
  }
  assert.equal((await state()).last,'3-73');
  assert.equal((await state()).won.length,21);
  assert.deepEqual(errors,[]);
  console.log('PASS 74 additions, glossary, 7 treasure voyages, 21 questions, recoveries, rewards and main story resume');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
