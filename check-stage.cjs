// node check-stage.cjs [index.html | dist/Quant-Cat.html] with Playwright and Chrome
'use strict';
const assert=require('node:assert/strict');
const errors=[];
const {chromium}=require('playwright');
const url=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'index.html')).href;
(async()=>{
const br=await chromium.launch({channel:'chrome',headless:true});try{
const page=async(w=390,h=844)=>{
const p=await br.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:w<700,reducedMotion:'reduce'});
p.on('pageerror',e=>errors.push(e.message));
p.on('requestfailed',r=>errors.push(r.url().slice(0,90)));
p.setDefaultTimeout(30000);await p.goto(url);
return p};

async function cover(w,h){
 const p=await page(w,h);
 const result=await p.evaluate(async()=>{
  const issues=[],state=()=>localStorage.getItem('quant-cat.routes.v1'),before=state();
  const bank=JSON.parse(document.getElementById('bank').textContent),ns=Array(8).fill(0);
  const ctx=document.createElement('canvas').getContext('2d');
  const saved=()=>JSON.parse(localStorage.getItem(CatStageBook.storage)).tickets;
  let endings=0,pairs=0,layouts=0,episodes=0;
  for(const q of bank){
   const id=q.key=q.ch+'-'+ ++ns[q.ch],row=CatStages[id];
   const d=CatStage.open(id),one=s=>d.querySelector(s),all=s=>[...d.querySelectorAll(s)],click=s=>one(s).click();
   const check=(ok,what)=>{if(!ok&&issues.length<20)issues.push(id+' '+what)};
   const fit=tag=>{
    check(d.scrollWidth<=d.clientWidth+1,tag+' dialog');
    for(const e of all('.reelText p,[data-stage-toggle],[data-stage-frame],[data-stage-guess],.reelReply,.reelPair>div>div,.reelLesson p,.reelNav')){
     if(!e.clientWidth)continue;
     check(e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1,tag+' clip '+e.textContent.slice(0,30));
    }
   };
   check(one('.reelText p').textContent===row[0],'script');
   let previous=0;
   for(const i of [0,1,3,2]){
    if(i!==0)click('[data-stage-toggle="'+(previous^i)+'"]');
    previous=i;
    const selected=one('[data-stage-frame][aria-pressed=true]');
    check(+selected.dataset.stageFrame===i,'frame');
    for(const a of [1,2]){
     const toggle=one('[data-stage-toggle="'+a+'"]');
     check(toggle.getAttribute('aria-checked')===String(!!(a&i)),'toggle');
     check(toggle.querySelector('span').textContent===row[a],'switch text');
    }
    check(selected.querySelector('b').textContent==='？','hidden key');
    const a=row[3+2*i],why=row[4+2*i];
    const buttons=()=>all('[data-stage-guess]');
    const unique=new Set([row[3],row[5],row[7],row[9]]);
    check(buttons().length===unique.size&&buttons().every(b=>unique.has(b.textContent)),'options');
    if(i===0){
     fit('question');
     buttons().find(b=>b.textContent!==a).click();
     check(one('.reelReply p').textContent===why&&one('.reelReply .mood2'),'wrong reply');
     click('[data-stage-redo]');
     check(!one('.reelReply strong')&&one('[data-stage-frame="0"] b').textContent==='？','retry hides');
    }
    if(i===1){
     click('[data-stage-show]');
     check(one('.reelReply p').textContent===why&&one('.reelStrip .retry'),'preview');
     click('[data-stage-redo]');
    }
    buttons().find(b=>b.textContent===a).click();
    check(one('.reelReply p').textContent===why&&one('.reelReply strong').textContent===a,'reply '+i);
    check(!one('.reelStrip .retry'),'stale marks');
    check(one('.reelCompare').hidden===(i!==2),'unlock');endings++;
   }
   check(one('.reelLesson p').textContent===row[11],'conclusion');
   for(const axis of [1,2]){
    click('[data-stage-axis="'+axis+'"]');
    const order=axis===1?[0,1,2,3]:[0,2,1,3];
    const boxes=all('.reelPair>div>div');
    check(boxes.length===4,'missing pair');
    boxes.forEach((e,j)=>{
     const m=order[j];
     check(e.querySelector('strong').textContent===row[3+2*m]&&e.querySelector('p').textContent===row[4+2*m],'comparison '+m);
    });
    fit('axis '+axis);pairs+=2;
    if(innerWidth>700)for(const blank of [true,false]){
     const plan=CatTicket.plan(q,axis,blank),texts=plan.list.filter(t=>t.type==='text');
     const words=texts.map(t=>t.s).join('').replace(/\s/g,'');
     for(const s of blank?row.slice(0,3):row)check(words.includes(s.replace(/\s/g,'')),'missing text '+s.slice(0,12));
     check(blank===!words.includes(row[11].replace(/\s/g,'')),'blank leak');
     for(const t of texts){
      ctx.font=CatPaper.font(t.size,t.bold);
      const len=ctx.measureText(t.s).width,x=t.align==='center'?t.x-len/2:t.align==='right'?t.x-len:t.x;
      check(x>=25&&x+len<=1054&&t.y+t.size*.3<plan.height-21,'ticket margin '+t.s);
      if(t.x===73)check(len<=438,'ticket column');
     }
     layouts++;
    }
   }
   d.close();d.remove();episodes++;
   if(episodes%12===0)await new Promise(resolve=>setTimeout(resolve,0));
  }
  const tickets=Object.values(saved());
  return {episodes,endings,pairs,issues,layouts,complete:tickets.filter(t=>t[0]===15&&t[1]===0).length,stable:before===state()};
 });
 console.log(w,result);
 assert.deepEqual(result,{episodes:464,endings:1856,pairs:1856,issues:[],layouts:w>700?1856:0,complete:464,stable:true});
 await p.reload();
 await p.click('[data-practice-hub]');
 assert.match(await p.locator('.reelDoor').innerText(),/1856 \/ 1856/);
 await p.click('[data-stage-door]');await p.selectOption('[data-stage-filter]','retry');
 assert.ok(await p.locator('.reelEmpty').isVisible());await p.click('[data-stage-all]');
 await p.selectOption('[data-stage-filter]','done');
 assert.equal(await p.locator('[data-stage-key] option').count(),464);
 await p.selectOption('[data-stage-ch]','5');
 assert.equal(await p.locator('[data-stage-key] option').count(),66);
 assert.ok(await p.locator('.reelCompare').isVisible());await p.close();
}
async function flow(w,h){
 const p=await page(w,h),l=s=>p.locator(s),tap=s=>l(s).tap();
 const fit=async()=>assert.ok(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open]')].every(d=>d.scrollWidth<=d.clientWidth+1)));
 await fit();await tap('[data-practice-hub]');await fit();await tap('[data-stage-door]');
 await p.selectOption('[data-stage-key]','1-3');
 await l('[data-stage-toggle="1"]').press('Space');await l('[data-stage-toggle="2"]').press('Enter');
 await l('[data-stage-guess]').filter({hasText:'27/128'}).tap();
 assert.equal(await l('.reelReply strong').innerText(),'27/128');
 await tap('[data-stage-more]');await tap('[data-stage-show]');await fit();
 await p.reload();await tap('[data-practice-hub]');await tap('[data-stage-door]');
 assert.equal(await l('[data-stage-key]').inputValue(),'1-3');
 await p.selectOption('[data-stage-filter]','retry');
 assert.equal(await l('[data-stage-frame][aria-pressed=true]').getAttribute('data-stage-frame'),'0');
 await l('[data-stage-guess]').filter({hasText:'1/2'}).tap();
 for(let i=1;i<=2;i++){
  await tap('[data-stage-more]');await l('[data-stage-guess]').filter({hasText:'3/8'}).tap();
 }
 await tap('[data-stage-compare]');await tap('[data-stage-axis="2"]');await fit();
 await tap('[data-stage-print]');await l('[data-save-paper]').waitFor();
 const save=async(blank)=>{
  const event=p.waitForEvent('download');await tap('[data-save-paper]');
  const file=await event;
  assert.equal(file.suggestedFilename(),'量化猫猫-平行剧场-1-3-B'+(blank?'-练习':'')+'.png');
  const bytes=require('node:fs').readFileSync(await file.path());
  assert.equal(bytes.readUInt32BE(16),1080);return bytes.readUInt32BE(20);
 };
 const h0=await save(false);
 await tap('[data-include-answer]');await l('[data-save-paper]').waitFor();
 assert.notEqual(await save(true),h0);await fit();
 await p.keyboard.press('Escape');
 await p.selectOption('[data-stage-filter]','all');await p.selectOption('[data-stage-key]','2-1');
 await tap('[data-stage-proof]');assert.ok(await l('.cpStudyProof[open] p').first().isVisible());await fit();
 assert.equal(await l('dialog[open] .returnQ').innerText(),'回到剧场');
 await tap('dialog[open] .returnQ');
 assert.equal(await l('[data-stage-key]').inputValue(),'2-1');
 await tap('[data-stage-back]');
 await tap('.place[data-ch="2"]');await tap('.item[data-q="2-1"]');
 await tap('[data-learn]');await fit();
 assert.ok(await l('.reading').isVisible());
 await tap('[data-open-lesson="0"]');
 assert.ok(await l('.inkStory').isVisible());
 assert.equal(await l('.lessonMore,[data-stage-lesson],[data-news-lesson]').count(),0);
 await tap('dialog[open] .shut');
 await p.evaluate(()=>{CatStage.open('2-1')});
 await tap('[data-stage-proof]');
 assert.ok(await l('.cpStudyProof[open] p').first().isVisible());
 await tap('dialog[open] .returnQ');
 await tap('[data-stage-back]');
 assert.equal(await l('dialog[open]').count(),0);
 await p.close();
}
async function sync(){
 const ctx=await br.newContext(),a=await ctx.newPage(),b=await ctx.newPage();
 await a.goto(url);await a.evaluate(()=>localStorage.setItem(CatStageBook.storage,'{oops'));
 await a.reload();await b.goto(url);
 await a.click('[data-practice-hub]');await b.click('[data-practice-hub]');
 await a.click('[data-stage-door]');await b.click('[data-stage-door]');
 await a.evaluate(()=>{window.original=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('quota')}});
 await a.click('[data-stage-show]');assert.match(await a.locator('[data-stage-save]').textContent(),/暂存/);
 await b.click('[data-stage-toggle="2"]');await b.click('[data-stage-show]');
 await a.waitForFunction(()=>document.querySelector('[data-stage-frame="2"] .retry'));
 await a.evaluate(()=>{Storage.prototype.setItem=window.original});
 await a.click('[data-stage-frame="1"]');await a.click('[data-stage-show]');
 await b.waitForFunction(()=>document.querySelectorAll('.reelStrip .retry').length===3);
 assert.deepEqual(await a.evaluate(()=>JSON.parse(localStorage.getItem(CatStageBook.storage)).tickets['1-1']),[7,7]);
 await ctx.close();
}
await flow(320,640);await flow(1024,700);await sync();
console.log('Touch, keyboard, ticket export, resume, nested manga, blocked storage and cross-tab updates passed');
await cover(320,640);await cover(1280,880);assert.deepEqual(errors,[]);
console.log('Stage and four-ending comparisons passed');
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
