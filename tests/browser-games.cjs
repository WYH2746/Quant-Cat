// node tests/browser-games.cjs [index.html | dist/Quant-Cat.html | URL]
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path');
const target=process.argv[2]||path.resolve(__dirname,'../index.html');
const url=/^(https?|file):/.test(target)?target:require('node:url').pathToFileURL(path.resolve(target)).href;
const errors=[];
async function open(b,width,motion='reduce'){
 const p=await b.newPage({viewport:{width,height:820},isMobile:width<600,hasTouch:width<600,reducedMotion:motion,locale:'zh-CN'});
 p.on('pageerror',e=>errors.push(e.stack));
 p.on('console',msg=>{if(msg.type()==='error'&&!msg.text().startsWith('Failed to load resource'))errors.push(msg.text())});
 p.setDefaultTimeout(8000);
 await p.goto(url,{timeout:65000});
 return p;
}
async function enter(p,id){
 if(await p.locator('[data-quiz-menu]').count()){
  await p.click('[data-quiz-menu]');await p.click('#topbar [data-action=home]');
 }
 await p.click('.place[data-ch="'+id[0]+'"]');await p.click('.item[data-q="'+id+'"]');
 assert.equal(await p.locator('.gameBoard').getAttribute('data-game',{timeout:30000}),id);
}
async function scan(p){
 const result=await p.evaluate(async()=>{
  const ids=CatGames.keys(),bad=[];
  const click=s=>document.querySelector(s).click();
  function mounted(id){
   const find=()=>document.querySelector('.gameBoard[data-game="'+id+'"]');
   if(find())return find();
   return new Promise(resolve=>{
    const finish=root=>{observer.disconnect();clearTimeout(timer);resolve(root)};
    const observer=new MutationObserver(()=>{if(find())finish(find())});
    const timer=setTimeout(()=>finish(null),30000);
    observer.observe(document.body,{childList:true,subtree:true});
   });
  }
  for(const id of ids){
   click('.place[data-ch="'+id[0]+'"]');click('.item[data-q="'+id+'"]');
   const root=await mounted(id);
   if(!root||root.dataset.game!==id||root.nextElementSibling.id!=='options'){bad.push(id+' missing game');break}
   if(document.querySelectorAll('.choice').length!==4||document.querySelectorAll('.gameBoard').length!==1)bad.push(id+' missing options or duplicate games');
   const r=root.getBoundingClientRect();
   for(const el of root.querySelectorAll('button,input,select')){
    const rect=el.getBoundingClientRect();
    if(rect.width&&(rect.left<r.x-1||rect.right>r.right+1))bad.push(id+' overflow '+el.outerHTML.slice(0,75));
   }
   const first=root.querySelector('button:not(:disabled)');
   first?.click();
   if(document.querySelector('.choice.selected')||!document.querySelector('[data-action=check]').disabled)bad.push(id+' choice changed by game');
   if(document.documentElement.scrollWidth>document.documentElement.clientWidth+1)bad.push(id+' document overflow');
   click('[data-quiz-menu]');click('#topbar [data-action=home]');
   if(root.isConnected)bad.push(id+' failed to exit');
  }
  return {ids,bad};
 });
 assert.deepEqual(result.bad,[]);
 for(const id of ['2-1','2-3','2-7','2-14','2-40','2-48','2-52','2-60','3-16','4-50','5-17','6-12','7-12','7-61','1-3','2-28','3-43','4-96','5-40','6-81','7-2','7-63'])assert.ok(result.ids.includes(id),id);
 console.log('checked',result.ids.length,'playable questions on',p.viewportSize().width,'px');
}
async function crossing(p){
 const tap=s=>p.locator(s).tap(),cat=i=>'[data-cross-cat="'+i+'"]';
 const cross=async(...who)=>{for(const i of who)await tap(cat(i));await tap('[data-cross]')};
 const time=async t=>assert.equal(await p.textContent('.crossTime'),t+' 分钟');
 await enter(p,'2-3');
 await tap(cat(2));await tap(cat(2));assert.ok(await p.isDisabled('[data-cross]'));
 await tap(cat(0));await tap(cat(1));
 assert.ok(await p.isDisabled(cat(2)));await tap('[data-cross]');
 await time(3);assert.ok(await p.isDisabled(cat(2)));
 await cross(0,1);await time(6);await tap('.crossGame [data-undo]');await time(3);
 await tap('[data-learn]');await time(3);await tap('[data-learn]');
 for(const who of [[0],[2,3],[1],[0,1]])await cross(...who);
 await time(22);assert.match(await p.textContent('.crossGain'),/最快/);
 await tap('.crossTime');assert.equal(await p.locator('.crossLog li').count(),5);
 assert.equal(await p.locator('.choice.selected').count(),0);
 await tap('[data-cross]');await time(0);
 for(const who of [[0,2],[0],[0,3],[0],[0,1]])await cross(...who);
 await time(25);assert.match(await p.textContent('.crossGain'),/到岸/);
 await p.locator('.choice').filter({hasText:'22 分钟'}).tap();await tap('[data-action=check]');
 assert.equal(await p.locator('.choice.correct span').textContent(),'22 分钟');await time(25);
}
async function crew(p){
 await enter(p,'2-38');
 const tap=s=>p.locator(s).tap(),mate=i=>tap('[data-crew-mate="'+i+'"]');
 await mate(2);await tap('[data-vote]');assert.match(await p.textContent('.crewHead'),/未通过/);
 await tap('[data-next-captain]');assert.match(await p.textContent('.crewHead'),/乙当船长/);
 await tap('[data-crew-reset]');await mate(2);await mate(4);await tap('[data-vote]');
 assert.match(await p.textContent('.crewHead'),/38 枚.*3 票，通过/);
 await enter(p,'2-60');
 await p.selectOption('.towerGame select',{index:1});
 await p.evaluate(()=>{for(let j=0;j<9;j++)for(const i of [1,0])document.querySelector('[data-visit="'+i+'"]').click()});
 assert.match(await p.textContent('.towerGame .gameStatus'),/误报/);
 await tap('[data-backtrack]');assert.match(await p.textContent('.towerScene'),/8 次/);
 await enter(p,'2-40');
 const podium=await p.evaluate(()=>{
  const race=boats=>{
   for(const b of boats)document.querySelector('[data-boat="'+b+'"]').click();
   document.querySelector('[data-race]').click();
   return document.querySelector('.regatta .gameStatus').textContent;
  };
  const winners=Array.from({length:5},(_,i)=>Number(race([0,1,2,3,4].map(k=>k+i*5)).match(/场\s*(\d+)/)[1])-1);
  const first=Number(race(winners).match(/场\s*(\d+)/)[1])-1;
  return race(Array.from(document.querySelectorAll('[data-eliminated=false]'),b=>+b.dataset.boat).filter(x=>x!==first));
 });
 assert.match(podium,/前三名/);assert.match(await p.textContent('.crewHead'),/已赛 7 场/);
}
async function pier(p){
 await enter(p,'4-50');
 const red=p.locator('[data-crab="0"]');
 await red.tap();assert.equal(await red.getAttribute('data-dir'),'-1');
 const x=parseFloat(await red.evaluate(n=>n.style.left));
 const rect=await red.boundingBox(),cx=rect.x+rect.width/2,cy=rect.y+rect.height/2;
 await p.mouse.move(cx,cy);await p.mouse.down();await p.mouse.move(cx+29,cy,{steps:6});await p.mouse.up();
 assert.ok(parseFloat(await red.evaluate(n=>n.style.left))>x);
 assert.equal(await red.getAttribute('data-dir'),'-1');
 await p.tap('[data-run]');await p.waitForTimeout(110);await p.tap('[data-run]');
 assert.equal(await p.textContent('[data-run]'),'继续');await p.tap('[data-rewind]');
 assert.equal(await p.textContent('[data-run]'),'出发');
 await p.tap('[data-sample]');assert.match(await p.textContent('.pierMean output'),/1,000 次平均/);
 await p.tap('[data-run]');await enter(p,'2-3');
}
async function experiments(p){
 const trip=move=>p.tap('[data-trip="'+move+'"]'),step=move=>p.tap('[data-ap="'+move+'"]');
 const summary=()=>p.innerText('.gameBoard');
 await enter(p,'2-13');
 await trip('ask:0');await trip('road:0');assert.match(await summary(),/走到了断崖/);
 await trip('undo');await trip('ask:1');await trip('road:1');assert.match(await summary(),/到港了/);
 await enter(p,'4-54');
 await trip('jump:2');await trip('jump:2');assert.ok(await p.isDisabled('[data-trip="jump:2"]'));
 await trip('jump:1');await trip('next');
 for(const n of [2,2,1])await trip('jump:'+n);
 assert.match(await summary(),/已走出 1 种/);assert.match(await summary(),/走过了/);
 await enter(p,'4-86');
 for(const j of [1,2,2])await trip('leg:'+j);
 assert.ok(await p.isDisabled('[data-trip="leg:1"]'));
 await trip('leg:0');assert.match(await summary(),/共走出 1 种/);
 await trip('undo');await trip('leg:2');assert.match(await summary(),/共走出 1 种/);
 await enter(p,'5-16');await trip('port:1');await trip('arrive');assert.match(await summary(),/3 ＋ 2 ＝ 5 币/);
 await enter(p,'7-6');
 await step('insert:1');assert.match(await summary(),/右移 0 次/);
 for(let j=1;j<8;j++)await step('insert:0');
 assert.match(await summary(),/右移 28 次/);
 await enter(p,'7-7');for(let i=0;i<4;i++)await step('level');assert.match(await summary(),/写入 64 次/);
 await enter(p,'7-31');await step('step');
 assert.match(await summary(),/左边使中间降温 1 度，右边使中间降温 2 度/);
 await enter(p,'7-62');await step('day:1');await step('day:1');assert.match(await summary(),/最高 −2 币/);
 assert.equal(await p.locator('.choice.selected').count(),0);
}
async function animate(p){
 await enter(p,'2-3');
 await p.click('[data-cross-cat="0"]');await p.click('[data-cross-cat="3"]');
 await p.click('[data-cross]');await p.click('.crossGame [data-undo]');
 await p.click('[data-cross-cat="2"]');await p.click('[data-cross]');
 await p.waitForSelector('[data-cross-cat="2"]:enabled');
 assert.equal(await p.textContent('.crossTime'),'8 分钟');
 assert.ok(await p.isDisabled('[data-cross-cat="3"]'));
 await p.focus('[data-cross-cat="2"]');await p.keyboard.press('Space');
 await p.focus('[data-cross]');await p.keyboard.press('Enter');
 await p.waitForSelector('[data-cross-cat="0"]:enabled');
 assert.equal(await p.textContent('.crossTime'),'16 分钟');
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const phone=await open(b,320);await scan(phone);await crossing(phone);await crew(phone);await pier(phone);await experiments(phone);await phone.close();
  const desk=await open(b,1200,'no-preference');await scan(desk);await animate(desk);await desk.close();
  assert.deepEqual(errors,[]);console.log('browser-games PASS');
 }finally{await b.close()}
})().catch(e=>{console.error(e,errors.slice(0,2));process.exitCode=1});
