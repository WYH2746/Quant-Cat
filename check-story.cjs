// node check-story.cjs (Playwright + Chrome). Isolate the two studios so a
// delayed chapter or a failed image can be reproduced without a live server.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const bank=JSON.parse(html.split('<script id="bank" type="application/json">')[1].split('</script>')[0]);
const sample=[1,2,7].map(ch=>({...bank.find(q=>q.ch===ch),key:ch+'-1'}));
const scripts=['study','front-page','edit-123','edit-67','stage-123','stage-67','stage-book','stage-ticket','stage','press'];
const pageBody='<!doctype html><meta charset="utf-8">'+
 ['study','stage','press'].map(f=>'<link rel="stylesheet" href="'+f+'.css">').join('')+
 '<body>'+scripts.map(f=>'<script src="'+f+'.js"></script>').join('');

async function check(){
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const requests=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  let release;
  const hold=new Promise(resolve=>{release=resolve});
  await page.route('http://story.test/**',async route=>{
   const file=new URL(route.request().url()).pathname.slice(1);
   if(!file)return route.fulfill({body:pageBody,contentType:'text/html'});
   if(file.startsWith('web/story/')){
    const id=path.basename(file,'.js');
    requests.push(id);
    if(id==='stage-1')await hold;
    // One transient error, then an outage that outlasts the automatic retry.
    const count=requests.filter(x=>x===id).length;
    if((id==='stage-7'&&count===1)||(id==='stage-2'&&count<=2))return route.abort();
   }
   if(/^(?:press-art.js|stage-art.js|director.webp)$/.test(file))errors.push(file);
   return route.fulfill({path:path.join(__dirname,file)});
  });
  await page.goto('http://story.test/');
  await page.evaluate(q=>{
   window.questions=q;
   for(const studio of [CatStage,CatPress])studio.start(q,()=>{},()=>[]);
  },sample);
  assert.deepEqual(requests,[]);
  await page.evaluate(()=>{
   CatStage.open('1-1').close();
   CatStage.open('7-1');
  });
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('.reelDesk[open] .reelArt'),'::before').backgroundImage!=='none');
  release();
  const scene=await page.evaluate(async()=>{
   await CatPaper.picture('stage-1');
   const current=document.querySelector('.reelDesk[open] .reelArt');
   const bitmap=await CatPaper.picture('stage-7');
   const ticket=await CatTicket.draw(questions[2],1,false);
   return getComputedStyle(current,'::before').backgroundImage.includes(bitmap.src)&&ticket.toDataURL().startsWith('data:image/png');
  });
  assert.ok(scene,'late chapter image must not overwrite the current scene');
  assert.deepEqual(requests.sort(),['director-0','stage-1','stage-7','stage-7']);
  await page.evaluate(()=>{
   document.querySelector('.reelDesk[open]').close();
   CatStage.open('2-1');
   return CatPaper.picture('stage-2').then(()=>false,()=>true);
  }).then(failed=>assert.ok(failed));
  await page.click('[data-stage-show]');
  assert.ok(await page.locator('.reelReply p').isVisible(),'can study without a picture');
  await page.evaluate(()=>{
   document.querySelector('.reelDesk[open]').close();
   CatStage.open('2-1');
  });
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('.reelDesk[open] .reelArt'),'::before').backgroundImage!=='none');
  assert.equal(requests.filter(id=>id==='stage-2').length,3);
  await page.evaluate(()=>{
   document.querySelector('.reelDesk[open]').close();
   CatPress.open('1-1');
  });
  await page.waitForFunction(()=>[...document.querySelectorAll('.newsPortrait .newsCat')].every(el=>getComputedStyle(el).backgroundImage!=='none'));
  const press=()=>requests.filter(id=>id.startsWith('press-')).sort();
  assert.deepEqual(press(),['press-0-0','press-1-0','press-2-0']);
  assert.ok(await page.evaluate(async()=>{
   const versions=await Promise.all([true,false].map(key=>CatPaper.draw(questions[0],[1,0,2],key)));
   return versions.every(p=>p.toDataURL().startsWith('data:image/png'));
  }));
  assert.deepEqual(press(),['press-0-0','press-0-2','press-1-0','press-1-2','press-2-0','press-2-2']);
  const all=[];
  for(let i=0;i<9;i++)all.push('press-'+Math.floor(i/3)+'-'+i%3);
  for(let i=1;i<=8;i++)all.push('stage-'+i);
  for(let i=0;i<4;i++)all.push('director-'+i);
  await page.evaluate(names=>Promise.all(names.map(async name=>{await CatPaper.picture(name)})),all);
  assert.deepEqual([...new Set(requests)].sort(),all.sort());
  assert.deepEqual(errors,[]);
  console.log('21 pictures decoded. Lazy requests, cache, switching, retry and PNG export passed.');
 }finally{await browser.close()}
}
check().catch(error=>{console.error(error);process.exitCode=1});
