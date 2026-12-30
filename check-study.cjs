// Run with Playwright and Chrome. Pass dist/Quant-Cat.html to test the single file.
'use strict';
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const file = path.resolve(process.argv[2] || 'index.html');
const url = pathToFileURL(file).href;
const errors = [];
// Short landscape viewports can leave the focused answer below the fold,
// even though the dialog itself reports that the answer is visible.
async function checkLandscape(browser){
 const p=await browser.newPage({viewport:{width:667,height:320},isMobile:true,hasTouch:true,reducedMotion:'reduce',locale:'zh-CN'});
 p.setDefaultTimeout(6000);
 p.on('pageerror',err=>errors.push(String(err)));
 p.on('requestfailed',req=>errors.push(req.url()));
 const one=s=>p.locator(s),tap=s=>one(s).tap();
 const focused=async s=>assert.ok(await one(s).evaluate(el=>el===document.activeElement),'lost focus: '+s);
 await p.goto(url);
 await tap('.place[data-ch="2"]');await tap('.item[data-q="2-1"]');await tap('[data-learn]');
 assert.ok(await one('.reading').isVisible());
 await tap('[data-open-lesson="0"]');
 await one('[data-say]').filter({hasText:'零枚'}).tap();
 assert.equal(await one('[data-again]').count(),0);
 assert.ok(await one('.rethink').isVisible());
 assert.ok(await one('.storyOptions').evaluate(el=>{
  const d=el.closest('dialog'),rect=el.getBoundingClientRect();
  return rect.top>=d.querySelector('.studyHeading').getBoundingClientRect().bottom-1&&
   rect.bottom<=Math.min(innerHeight,d.getBoundingClientRect().bottom)+1;
 }),'retry must show both answers below the sticky heading');
 await one('[data-say]').filter({hasText:'一枚'}).tap();
 assert.ok(await one('.agree').isVisible());
 await p.keyboard.press('Escape');
 await one('.hasEpisode').waitFor({state:'detached'});
 await one('[data-open-lesson="0"]').focus();
 await p.keyboard.press('Tab');await focused('[data-open-lesson="1"]');
 await p.keyboard.press('Enter');await focused('.hasEpisode .shut');
 await tap('[data-turn="1"]');await focused('.comicPanel');
 await tap('[data-practice]');await focused('.comicPanel');
 assert.equal(await one('[data-exit-comic]').textContent(),'回到题目');
 await tap('[data-exit-comic]');
 assert.equal(await one('dialog[open]').count(),0);

 // The same pirate exercise lives inside a letter as well. Both exits should
 // name the actual destination and return to the original selected letter.
 await tap('[data-quiz-menu]');await tap('header nav [data-action="home"]');await tap('[data-practice-hub]');await tap('.mailDoor');
 await one('[data-island]').selectOption('2');await one('[data-letter]').selectOption('2-1');
 await tap('[data-reread]');await tap('[data-strip="1"]');await tap('[data-practice]');
 assert.equal(await one('.hasEpisode .returnQ').textContent(),'回到来信');
 assert.equal(await one('[data-exit-comic]').textContent(),'回到来信');
 assert.ok(await one('.hasEpisode .returnQ').isHidden(),'avoid two exits with identical labels');
 await tap('[data-exit-comic]');
 assert.equal(await one('dialog[open]').count(),1);
 assert.equal(await one('.mailDesk[open] [data-letter]').inputValue(),'2-1');
 await tap('[data-mail-close]');
 await p.close();
 console.log('667px landscape retry, focus and letter navigation passed');
}
async function check(browser,width,height){
 const mobile = width < 600;
 const p = await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce',locale:'zh-CN'});
 p.setDefaultTimeout(6000);
 p.on('pageerror',err=>errors.push(String(err)));
 p.on('requestfailed',req=>errors.push(req.url()));
 const el = selector=>p.locator(selector);
 const click = selector=>el(selector).click();
 const txt = selector=>el(selector).textContent();
 const capture = async label=>{
  const overflow=await el('dialog.study[open],body:not(:has(dialog[open])) #inlineReading:visible').evaluate(d=>[d.clientWidth,d.scrollWidth]);
  assert.ok(overflow[0]+1>=overflow[1],label+' overflow '+overflow);
  if(process.env.STUDY_SCREENSHOTS)await p.screenshot({path:path.join(process.env.STUDY_SCREENSHOTS,label+width+'.png')});
 };
 const question=async id=>{
  await click('[data-quiz-menu]');await click('header nav [data-action="home"]');
  await click('.place[data-ch="'+id.split('-')[0]+'"]');
  await click('.item[data-q="'+id+'"]');
 };
 await p.goto(url);
 await click('.place[data-ch="2"]');
 await click('.item[data-q="2-1"]');
 await el('.choice').filter({hasText:'27 枚'}).click();
 await click('[data-action=check]');
 const expectedClue=await p.evaluate(()=>{
  const entry=JSON.parse(document.querySelector('#bank').textContent).find(q=>q.ch===2);
  return window.CatClues['2-1'][entry.options.indexOf('27 枚')-1];
 });
 assert.ok(expectedClue && expectedClue.includes('27 枚'));
 assert.match(await txt('.choice.wrong[aria-current=true] span'),/27 枚$/);
 assert.equal(await txt('#response .clueNow p'),expectedClue);
 await click('[data-learn]');await click('[data-open-lesson="1"]');
 await el('.catVote').first().waitFor();
 const src=await el('.catVote .mate').first().evaluate(e=>getComputedStyle(e).backgroundImage.slice(5,-2));
 assert.ok(src && src!=='none');
 await p.evaluate(async s=>{const im=new Image();im.src=s;await im.decode()},src);
 await capture('intro');
 for(let i=2;i<=5;i++){
  await click('[data-turn="1"]');
  assert.equal(await el('.catVote').count(),i);
  assert.equal(await el('.inFavor').count(),Math.ceil(i/2));
 }
 const split=()=>el('.coinNum').evaluateAll(xs=>xs.map(x=>Number(x.textContent)));
 assert.deepEqual(await split(),[28,0,1,0,1]);
 await click('[data-mate="3"]');
 assert.match(await txt('.speech'),/下一轮更划算/);
 assert.equal(await el('.stripNav button').count(),2);
 await capture('vote');
 await click('[data-practice]');
 assert.deepEqual(await split(),[27,0,1,1,1]);
 assert.match(await txt('.speech'),/一样多/);
 assert.equal(await el('.stripNav button').count(),2);
 await capture('split');
 await click('[data-pay="3"][data-step="-1"]');
 assert.deepEqual(await split(),[28,0,1,0,1]);
 assert.match(await txt('.voteLine'),/最多/);
 await click('[data-preset="short"]');
 assert.match(await txt('.voteLine'),/否决/);
 await click('[data-preset="zero"]');
 await click('[data-pay="4"][data-step="1"]');
 await click('[data-pay="2"][data-step="1"]');
 assert.match(await txt('.voteLine'),/最多/);
 await click('.study .shut');
 assert.equal(await el('.choice.correct').count(),0);
 const openInk=async()=>{
  if(await el('#moreStudy').isHidden())await click('[data-quiz-menu]');
  await click('#moreStudy [data-draw]');
  await el('.inkBar:not([inert])').waitFor();
 };
 await openInk();
 const alpha = ()=>el('canvas').evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]);
 const draw=async(v=false)=>{
  const c=el('canvas');await c.scrollIntoViewIfNeeded();
  const {x,y,width:w,height:h}=await c.boundingBox();
  const from=[x+w*(v?.5:.2),y+h*(v?.2:.5)],to=[x+w*(v?.5:.8),y+h*(v?.8:.5)];
  await p.mouse.move(...from);await p.mouse.down();await p.mouse.move(...to,{steps:12});await p.mouse.up();
 };
 assert.equal(await alpha(),0);
 if(mobile){
  const r=await el('canvas').boundingBox();
  await p.touchscreen.tap(r.x+0.5*r.width,r.y+0.5*r.height);
  assert.ok(await alpha()>0,'tap');
  await click('[data-tool=undo]');
  assert.equal(await alpha(),0);
  await el('.inkFoot [role=status]').filter({hasText:'可以重做'}).waitFor();
  assert.ok(await el('[data-tool=undo]').isDisabled());
  assert.ok(await el('[data-tool=redo]').isEnabled());
  await click('[data-tool=redo]');assert.ok(await alpha()>0,'redo single tap');
  await click('[data-tool=undo]');assert.equal(await alpha(),0);
 }
 await click('[data-tool=size]');
 await draw();
 assert.ok(await alpha()>0,'pen');
 await click('[data-tool=erase]');await draw(true);
 assert.equal(await alpha(),0);
 await click('[data-tool=undo]');assert.ok(await alpha()>0);
 await click('[data-tool=redo]');assert.equal(await alpha(),0);
 await click('[data-tool=line]');await click('[data-color="1"]');await draw(true);
 assert.ok(await alpha()>0,'line');
 await click('[data-tool=clean]');assert.equal(await alpha(),0);
 await click('[data-tool=undo]');assert.ok(await alpha()>0,'undo clear');
 await el('[role=status]').filter({hasText:'已保存到本机'}).waitFor();
 await capture('paper');
 const download=p.waitForEvent('download');await click('[data-tool=image]');
 assert.equal((await download).suggestedFilename(),'Quant-Cat-2-1.png');
 await click('.drawing .studyGo');
 await p.reload();
 await click('.intro [data-q]');await openInk();assert.ok(await alpha()>0,'reload ink');
 await click('.drawing .shut');
 await question('2-55');await openInk();
 assert.equal(await alpha(),0,'different question');
 await click('.drawing .shut');
 await click('[data-learn]');await click('[data-open-lesson="1"]');await click('[data-practice]');await click('[data-preset="best"]');
 assert.deepEqual(await split(),[55,0,1,0,1,0,1,0,1,0,1]);
 await capture('eleven');await click('.study .shut');
 for(const id of ['1-4','4-16','3-61','4-18','4-57','5-11','6-80','7-48','7-10','2-38']){
  await question(id);
  if(id==='2-38'){
   // Captain keeps 38 in both plans. Parsing only the first number loses
   // exactly which cats were paid, so test all five amounts and the vote.
   const proposal=[38,1,0,1,0];
   await el('.choice').filter({hasText:proposal.join('、')}).click();
   await click('[data-action=check]');await click('[data-learn]');await click('[data-open-lesson="1"]');await click('[data-practice]');
   assert.deepEqual(await split(),proposal);
   assert.match(await txt('.voteLine'),/否决/);
   await click('[data-preset="best"]');
   assert.deepEqual(await split(),[38,0,1,0,1]);
   assert.match(await txt('.voteLine'),/最多/);
   await click('[data-preset="replay"]');
   assert.deepEqual(await split(),proposal);
   assert.match(await txt('.voteLine'),/否决/);
   await capture(id);await click('.study .shut');continue;
  }
  await click('[data-learn]');
  assert.ok(await el('.reading').isVisible(),id);
  if(id==='7-10'){
   assert.equal(await el('.storyNav,.inkStory,.experimentPage').count(),0);
   assert.ok((await txt('.reading')).length>40);
  }else{
   await click('[data-open-lesson="1"]');
   const before=await txt('.demoView');
   if(id==='7-48'){await click('[data-pos="2"]');await click('[data-pos="4"]');assert.match(await txt('.demoView'),/＝ 9/)}
   else if(await el('[data-v]').count())await el('[data-v]').last().click();
   else await click('.demoControl button');
   assert.notEqual(before,await txt('.demoView'),id);
  }
  await capture(id);
  if(id==='7-10'){
   assert.equal(await el('dialog[open],#inlineReading .reading>.answerKey').count(),0);
   await click('[data-learn]');
   assert.ok(await el('#inlineReading').isHidden());
  }else await click('.study .shut');
 }
 await click('[data-quiz-menu]');
 for(let i=0;i<6;i++){
  await click('header nav [data-action="labs"]');await click('.item[data-lab="'+i+'"]');
  await click('[data-labpaper]');await el('canvas').waitFor();await click('.drawing .shut');
 }
 await p.goto(file.endsWith('index.html')?new URL('lab.html',url).href:url+'#lab');
 await click('#tradePaper');
 await el('.drawing canvas').waitFor();
 await capture('lab');
 await p.close();
 console.log(width+'px passed');
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  await checkLandscape(browser);
  for(const [w,h] of [[390,844],[1280,920],[320,680]])await check(browser,w,h);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
