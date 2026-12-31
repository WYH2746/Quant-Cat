// node build-web.cjs && node tests/browser-lazy.cjs
// Use a Pages-style subpath and bypass HTTP caching to test the app's own cache.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),base='https://local.test/Quant-Cat/';
const errors=[];
async function run(){
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>errors.push(e.stack));
  const requests=[],hold=new Map(),fail=new Set();
  const count=name=>requests.filter(n=>n===name).length;
  function pause(name){
   let resume;
   hold.set(name,new Promise(r=>resume=r));
   return ()=>{hold.delete(name);resume()};
  }
  await p.route('**/*',async route=>{
   const url=route.request().url().split('?')[0];
   if(!url.startsWith(base)){errors.push(url);return route.abort()}
   const name=url.slice(base.length)||'index.html';
   const local=path.resolve(root,name);
   if(!local.startsWith(root+path.sep)||!fs.existsSync(local)){errors.push(url);return route.abort()}
   requests.push(name);
   if(hold.has(name))await hold.get(name);
   if(fail.delete(name))return route.abort('failed');
   return route.fulfill({path:local});
  });
  const el=s=>p.locator(s),tap=s=>el(s).first().tap(),back=()=>tap('[data-action=back]');
  const game=key=>el('.gameBoard[data-game="'+key+'"]').waitFor();
  const enter=key=>tap('.item[data-q="'+key+'"]');
  fail.add('web/core.js');
  await p.goto(base+'?q=1-1');
  await p.getByText('重新加载',{exact:true}).tap();
  await el('.quiz').waitFor();
  assert.equal(await el('.quizRoute h2').textContent(),'橘港招聘日');
  requests.length=0;
  await p.goto(base);
  await el('.mapView').waitFor();
  assert.deepEqual(requests.filter(n=>!n.startsWith('assets/thumb/')).sort(),['index.html','web/core.js']);
  assert.ok(requests.length<=5,requests.join(' '));
  assert.equal(await p.evaluate(()=>CatGames.keys().length),410);
  console.log('Cold start:',requests.join(', '));
  await tap('[data-practice-hub]');
  assert.equal(await el('[data-pack]').count(),6);
  assert.equal(requests.filter(n=>n.startsWith('web/story/')).length,0);
  await tap('[data-practice-hub]');
  await tap('.place[data-ch="1"]');await enter('1-1');
  await el('.quiz').waitFor();
  assert.equal(await el('.gameBoard').count(),0);
  assert.deepEqual(requests.filter(n=>n.endsWith('.js')),['web/core.js']);
  // Make a single style request fail. The JS registration must not be duplicated.
  fail.add('bridge-game.css');
  await p.goto(base+'?q=2-3');
  await p.getByText('重试小游戏',{exact:true}).waitFor();
  await tap('.choice');
  await p.getByText('重试小游戏',{exact:true}).tap();
  await game('2-3');
  await tap('[data-cross-cat="0"]');await tap('[data-cross-cat="1"]');await tap('[data-cross]');
  assert.equal(await el('[data-undo]').isEnabled(),true);
  assert.equal(await el('.choice[aria-pressed=true]').count(),1);
  assert.equal(count('bridge-game.css'),2);assert.equal(count('bridge-game.js'),1);
  await back();await enter('2-3');await game('2-3');
  assert.equal(await el('[data-undo]').isEnabled(),false);
  assert.equal(count('bridge-game.js'),1);assert.equal(count('bridge-game.css'),2);
  // A slow old game must not mount on the new question.
  const resume=pause('web/games/2-6.js');
  await back();
  const incoming=p.waitForRequest('**/web/games/2-6.js*');
  await enter('2-6');await incoming;
  await back();await enter('2-3');await game('2-3');
  resume();
  await p.evaluate(()=>CatAssets.load(CatAssets.games['2-6']));
  assert.deepEqual(await el('.gameBoard').evaluateAll(xs=>xs.map(n=>n.dataset.game)),['2-3']);
  await back();await enter('2-6');await game('2-6');
  assert.equal(count('web/games/2-6.js'),1);
  assert.equal(count('web/manga.js'),0);
  await tap('[data-learn]');
  assert.equal(count('web/manga.js'),0);
  const comic='[data-open-lesson="0"]';
  fail.add('web/manga.js');
  await tap(comic);
  await el(comic+'[data-retry]').waitFor();
  const send=pause('web/manga.js');
  await tap(comic);await tap(comic);send();
  await el('dialog[open] .inkStory').waitFor();
  assert.equal(count('web/manga.js'),2);
  assert.equal(await el('dialog[open]').count(),1);
  await tap('dialog[open] .shut');await tap(comic);
  await el('dialog[open] .inkStory').waitFor();
  assert.equal(count('web/manga.js'),2);
  await tap('dialog[open] .shut');
  assert.equal(count('web/figure.js'),0);
  await tap('[data-quiz-menu]');await tap('[data-mark-open]');
  await el('.markDesk').waitFor();
  assert.deepEqual(requests.filter(n=>/^web\/mark-/.test(n)),['web/mark-2.js']);
  await tap('[data-mark-close]');
  await back();
  // Finish a download between pointerdown and pointerup on the same choice.
  const late=pause('web/games/2-1.js');
  await enter('2-1');
  const first=el('.choice').first();
  await first.scrollIntoViewIfNeeded();
  const rect=await first.boundingBox();
  await p.mouse.move(rect.x+15,rect.y+15);await p.mouse.down();
  const pressed=await first.boundingBox();
  late();await game('2-1');
  assert.equal((await first.boundingBox()).y,pressed.y);
  await p.mouse.up();
  assert.equal(await first.getAttribute('aria-pressed'),'true');
  await back();
  fail.add('web/games/2-8.js');
  await enter('2-8');await p.getByText('重试小游戏',{exact:true}).tap();await game('2-8');
  assert.equal(count('web/games/2-8.js'),2);
  assert.equal(count('web/games/workshop-logic.js'),1);
  assert.deepEqual(errors,[]);
  console.log('PASS lazy loading, direct link, recovery, reuse and navigation races');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
