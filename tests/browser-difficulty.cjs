'use strict';
// node tests/browser-difficulty.cjs [index.html | Quant-Cat.html | https://...]
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const target=process.argv[2]||'index.html';
const url=new URL(/^https?:/.test(target)?target:require('node:url').pathToFileURL(require('node:path').resolve(target)));
const sets={all:[1,2,3,4],skip:[2,3,4],advanced:[3,4],1:[1],2:[2],3:[3],4:[4]};
const errors=[];
async function extraPractice(p,byId){
 const click=s=>p.locator(s).first().click();
 await click('[data-practice-hub]');
 for(const [door,sel,ch,reset] of [
   ['.mailDoor','data-letter','data-island','data-all'],
   ['.classDoor','data-teach-q','data-teach-ch','data-class-all'],
   ['.chalkDoor','data-chalk-pick','data-chalk-ch','data-chalk-reset'],
   ['.pressDoor','data-news-key','data-news-island','data-news-reset'],
   ['.reelDoor','data-stage-key','data-stage-ch','data-stage-all']]){
  await click(door);
  await p.locator('dialog[open] ['+sel+']').first().waitFor();
  const ids=()=>p.locator('dialog[open] ['+sel+'] option').evaluateAll(xs=>xs.map(x=>x.value).filter(k=>/^\d+-\d+$/.test(k)));
  const filtered=await ids();assert.ok(filtered.length>0,door+' has no matching cards');
  assert.ok(filtered.every(id=>byId(id).degree===4),door+' difficulty lost');
  await p.locator('dialog[open] ['+ch+']').first().selectOption('1');
  assert.deepEqual(await ids(),[],door);
  await click('dialog[open] ['+reset+']');
  assert.deepEqual(await ids(),filtered,door);
  await p.keyboard.press('Escape');
 }
 await click('.duDoor');await click('[data-duet-list]');
 const pairs=await p.locator('[data-duet-id] small').allTextContents();assert.ok(pairs.length);
 for(const pair of pairs)assert.ok(pair.match(/\d+-\d+/g).some(k=>byId(k)?.degree===4));
 await p.keyboard.press('Escape');await click('#medalCase');
 for(const [door,row] of [['data-zoom-album','data-z-id'],['data-l-album','data-l-row']]){
  await click('['+door+']');
  await p.locator('dialog[open] ['+row+']').first().waitFor();
  const ids=await p.locator('dialog[open] ['+row+']').evaluateAll((ns,a)=>ns.map(n=>n.getAttribute(a)),row);
  assert.ok(ids.length>0&&ids.every(id=>byId(id)?.degree===4),door+' '+ids);
  await p.keyboard.press('Escape');
 }
 await p.keyboard.press('Escape');
 console.log('PASS practice modes and empty chapter recovery');
}
async function exercise(browser,width){
 const p=await browser.newPage({viewport:{width,height:830},isMobile:width<600,hasTouch:width<600,reducedMotion:'reduce',locale:'zh-CN'});
 p.setDefaultTimeout(8000);
 p.on('pageerror',e=>errors.push(e.message));
 const go=link=>p.goto(link.href,{timeout:95000});
 await go(url);
 const bank=await p.evaluate(()=>{
  const seq={};
  return JSON.parse(document.querySelector('#bank').textContent).map(q=>{
   const key=q.ch+'-'+(seq[q.ch]=(seq[q.ch]||0)+1);
   return {ch:q.ch,sec:q.sec,key,title:q.title,degree:q.difficulty,answer:q.options[0]};
  });
 });
 assert.equal(bank.length,464);
 assert.ok(bank.every(q=>[1,2,3,4].includes(q.degree)));
 const byId=id=>bank.find(q=>q.key===id);
 const eligible=plan=>bank.filter(q=>sets[plan].includes(q.degree));
 const first=s=>p.locator(s).first();
 const tap=s=>first(s).click(),pick=plan=>first('[data-difficulty]').selectOption(plan);
 const action=s=>tap('[data-action="'+s+'"]');
 const entered=()=>first('.sidebar h2').textContent();
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('quant-cat.routes.v1')));
 const items=()=>p.locator('.item[data-q]').evaluateAll(xs=>xs.map(x=>x.dataset.q));
 const noOverflow=async where=>{
  const bad=await p.evaluate(()=>[...document.querySelectorAll('.dock > *, .sectionPicker > *, .item[data-q], .qLevel, .quizRoute, .chapterHead > *, .levelPick')].filter(n=>{
   const r=n.getBoundingClientRect();return r.width&&(r.left< -1||r.right>innerWidth+1||n.scrollWidth>n.clientWidth+2);
  }).map(n=>n.className+' '+n.textContent.slice(0,20)));
  assert.deepEqual(bad,[],where);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),where);
 };
 async function answer(q){
  assert.equal(await entered(),q.title,q.key);
  assert.equal(await first('.quizRoute .qLevel').getAttribute('data-level'),String(q.degree));
  await p.locator('#options[data-game-pending]').waitFor({state:'detached'});
  const options=await p.locator('.choice span').allTextContents();
  await p.locator('.choice').nth(options.indexOf(q.answer)).click({force:true});
  await first('[data-action="check"]').click({force:true});
  assert.ok(await first('.explanation').isVisible(),q.key);
  await first('[data-action="next"]').click({force:true});
 }
 await noOverflow('map');
 if(width===320){
  for(const [plan,grades] of Object.entries(sets)){
   await pick(plan);
   const pool=eligible(plan);
   assert.equal(await first('.brief [data-q]').getAttribute('data-q'),pool[0].key);
   if(plan!=='all')assert.equal(await first('.gamebar p').textContent(),'0 / '+pool.length+' 题');
   await noOverflow(plan);
   for(let ch=1;ch<=7;ch++){
    await tap('.place[data-ch="'+ch+'"]');
    const rows=pool.filter(q=>q.ch===ch);
    assert.deepEqual(await items(),rows.map(q=>q.key));
    assert.deepEqual(await p.locator('.item .qLevel').evaluateAll(xs=>xs.map(x=>Number(x.dataset.level))),rows.map(q=>q.degree));
    assert.equal(await first('[data-difficulty]').inputValue(),plan);
    assert.equal(await p.locator('.chapterHead .cta').count(),rows.length?1:0);
    if(!rows.length)assert.match(await first('.empty').textContent(),/没有符合难度/);
    await noOverflow(plan+' '+ch);
    await action('home');
   }
  }
  console.log('PASS 464 rated questions across 7 filters × 7 chapters');
 }
 await pick('4');
 await p.reload({timeout:95000});
 assert.equal(await first('[data-difficulty]').inputValue(),'4');
 if(width===1200)await extraPractice(p,byId);
 await tap('.place[data-ch="4"]');
 await first('[data-section]').selectOption('4.6');
 assert.deepEqual(await items(),['4-49','4-50','4-76']);
 await tap('.chapterHead .cta');
 await noOverflow('quiz');
 for(const id of ['4-49','4-50','4-76'])await answer(byId(id));
 assert.equal(await first('[data-section]').inputValue(),'4.6');
 await action('home');
 await action('book');
 await first('#bookTerm').fill('2-9');
 assert.equal(await p.locator('[data-bq]').count(),0);
 await first('#bookTerm').fill('2-40');
 assert.deepEqual(await p.locator('[data-bq]').evaluateAll(xs=>xs.map(x=>x.dataset.bq)),['2-40']);
 await noOverflow('book');
 await action('readThrough');
 assert.equal(await first('.quizRoute .qLevel').textContent(),'挑战');
 await action('back');
 await action('home');
 await tap('#medalCase');await tap('[data-try]');
 assert.equal(await first('.quizRoute .qLevel').textContent(),'挑战');
 await tap('[data-quiz-menu]');await tap('[data-quiz-random]');
 assert.equal(await first('.quizRoute .qLevel').textContent(),'挑战');
 await tap('[data-quiz-menu]');await action('home');
 await tap('[data-practice-hub]');await action('treasure');await action('hunt');
 const hunt=(await state()).hunt;
 assert.equal(new Set(hunt.keys).size,3);
 assert.ok(hunt.keys.every(id=>byId(id).degree===4));
 await answer(byId(hunt.keys[0]));
 await tap('[data-quiz-menu]');await action('home');await pick('1');
 await tap('[data-practice-hub]');await action('treasure');await action('hunt');
 const resumed=(await state()).hunt;
 assert.equal(resumed.at,1);assert.equal(resumed.keys[0],hunt.keys[0]);
 assert.ok(resumed.keys.slice(1).every(id=>byId(id).degree===1));
 console.log('PASS sections, source index, medals, random and treasure at '+width);
 await p.evaluate(()=>{
  localStorage.setItem('quant-cat.routes.v1',JSON.stringify({wrong:['1-1','2-30','2-40'],last:'1-1',won:['1-1'],notes:{'1-1':'保留笔记'}}));
 });
 const shared=new URL(url);shared.searchParams.set('difficulty','advanced');await go(shared);
 assert.equal(await first('[data-difficulty]').inputValue(),'advanced');
 assert.equal(await first('.brief [data-q]').getAttribute('data-q'),'2-1');
 await action('review');
 assert.deepEqual(await items(),['2-30','2-40']);
 await tap('.reviewTitle .cta');await answer(byId('2-30'));await answer(byId('2-40'));
 assert.equal(await first('[data-difficulty]').inputValue(),'advanced');
 assert.deepEqual(await items(),[]);await pick('all');assert.deepEqual(await items(),['1-1']);
 assert.equal((await state()).notes['1-1'],'保留笔记');
 await p.reload({timeout:95000});
 assert.equal(await first('[data-difficulty]').inputValue(),'all');
 if(width===320){
  await p.evaluate(()=>localStorage.clear());
  await go(url);await pick('4');await tap('.brief [data-q]');
  for(const q of eligible('4'))await answer(q);
  assert.equal(await p.locator('.place.passed').count(),0);
  assert.match(await first('.mission h1').textContent(),/这组题刷完了/);
  assert.deepEqual((await state()).won,eligible('4').map(q=>q.key));
  await pick('all');
  assert.equal(await first('.brief [data-q]').getAttribute('data-q'),'6-85');
  assert.equal(await first('.gamebar p').textContent(),'20 / 464 题');
  console.log('PASS full challenge run with no false chapter or book awards');
 }
 await p.close();
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{for(const w of [320,1200])await exercise(browser,w);assert.deepEqual(errors,[]);console.log('PASS difficulty');}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
