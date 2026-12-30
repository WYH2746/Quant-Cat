// node check-press.cjs [index.html | dist/Quant-Cat.html] with Playwright and Chrome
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
p.setDefaultTimeout(25000);await p.goto(url);
return p};

async function cover(w,h){
 const p=await page(w,h);
 const result=await p.evaluate(async()=>{
  const issues=[],state=()=>localStorage.getItem('quant-cat.routes.v1'),before=state();
  const bank=JSON.parse(document.getElementById('bank').textContent),ns=Array(8).fill(0);
  let fixes=0,choices=0,printed=0,layouts=0,tallest=0;
  const ctx=document.createElement('canvas').getContext('2d');
  const saved=()=>JSON.parse(localStorage.getItem('quant-cat.press.v1')||'{}');
  for(const q of bank){
   const id=q.key=q.ch+'-'+ ++ns[q.ch],row=CatEdits[id];
   const d=CatPress.open(id),one=s=>d.querySelector(s),all=s=>Array.from(d.querySelectorAll(s)),click=s=>one(s).click();
   const check=(ok,what)=>{if(!ok&&issues.length<20)issues.push(id+' '+what)};
   const fit=phase=>{
    check(d.scrollWidth<=d.clientWidth+1,phase+' scroll');
    for(const el of all('.newsLine,[data-news-fix],.newsRuling,[data-news-test],.newsVerdict,.newsPrint ins,.newsPrint del')){
     if(!el.offsetWidth)continue;
     check(el.scrollWidth<=el.clientWidth+1,phase+' cut '+el.className);
     check(el.scrollHeight<=el.clientHeight+1,phase+' height '+el.className);
    }
   };
   const pick=n=>all('.newsLine').find(e=>e.textContent===row[n]).click();
   const mend=n=>all('[data-news-fix]').find(e=>e.textContent.slice(1)===row[n]).click();
   check(one('.newsPrompt p').textContent===q.q,'original');
   check(all('.newsLine').length===3&&all('.newsSeal').every(e=>!e.textContent),'spoiler');
   check(new Set(all('.newsPortrait b').map(e=>e.textContent)).size===3,'reporters');
   fit('start');
   for(const n of [0,2]){
    pick(n);check(one('.newsRuling').textContent.endsWith(row[n+1]),'reason');
    check(one('.newsCut').hidden&&saved()[id]==='again','early correction');
   }
   pick(4);
   check(all('.flagged').length===1&&!one('.newsCut').hidden,'identify');
   mend(6);check(one('.newsCut p').textContent.includes(row[7])&&!one('.newsCut p').hidden,'hint');
   check(one('.newsPrint').hidden,'early certificate');fit('retry');
   mend(5);fixes++;
   check(!one('.newsPrint').hidden&&saved()[id]==='review','assisted');
   check(one('.newsPrint del').textContent===row[4]&&one('.newsPrint ins').textContent===row[5],'comparison');
   check(!all('.newsLine').some(e=>e.textContent===row[4]),'stale line');
   pick(5);check(one('.newsRuling').textContent.endsWith(row[7]),'proof');
   click('.newsPrint details summary');click('.newsReview summary');
   for(const i of [3,2,1,0]){
    all('[data-news-test]').find(b=>b.querySelector('span').textContent===q.options[i]).click();
    check(one('.newsVerdict p').textContent===(i?CatClues[id][i-1]:q.explain),'reason '+i);choices++;
    if(i===0||i===3)fit('question '+i);
   }
   click('[data-news-reset-line]');pick(4);pick(2);mend(5);
   check(saved()[id]==='printed','independent');printed++;
   if(innerWidth>700){
    for(const answer of [false,true]){
     const plan=CatPaper.plan(q,[1,2,0],answer),blocks=plan.commands.filter(t=>t.type==='text');
     const words=blocks.map(t=>t.s).join('').replace(/\s+/g,'');
     for(const s of [q.q,row[0],row[1],row[2],row[3],row[5],row[7],...(answer?[q.explain,q.options[0]]:[])])check(words.includes(s.replace(/\s+/g,'')),'missing '+s.slice(0,8));
     for(const t of blocks){
      ctx.font=(t.bold?'700 ':'500 ')+t.size+'px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
      const len=ctx.measureText(t.s).width,x=t.align==='center'?t.x-len/2:t.align==='right'?t.x-len:t.x;
      check(x>=42&&x+len<=1038&&t.y+t.size*.3<=plan.height-28,'paper margin '+t.s.slice(0,10));
     }
     const header=blocks.filter(t=>[282,286].includes(t.y));
     check(header.map(t=>{ctx.font='700 '+t.size+'px "Microsoft YaHei"';return ctx.measureText(t.s).width}).reduce((a,b)=>a+b)<935,'title width');
     tallest=Math.max(tallest,plan.height);layouts++;
    }
   }
   d.close();d.remove();
   if(printed%12===0)await new Promise(resolve=>setTimeout(resolve,0));
  }
  return {issues,fixes,printed,choices,layouts,tallest,unchanged:before===state()};
 });
 console.log(w,result);
 assert.deepEqual(result.issues,[]);
 assert.equal(result.unchanged,true);assert.equal(result.fixes,464);assert.equal(result.choices,1856);
 assert.equal(result.printed,464);assert.equal(result.layouts,w>700?928:0);
 await p.reload();
 await p.click('[data-practice-hub]');
 assert.match(await p.locator('.pressDoor').textContent(),/464 \/ 464/);
 await p.click('[data-press-door]');await p.selectOption('[data-news-filter]','new');
 assert.ok(await p.locator('.newsBlank').isVisible());
 await p.click('[data-news-reset]');await p.selectOption('[data-news-filter]','printed');
 assert.ok(await p.locator('.newsPrint').isVisible());
 await p.selectOption('[data-news-island]','7');
 assert.equal(await p.locator('[data-news-key] option').count(),67);
 await p.close();
}
async function flow(w,h){
 const p=await page(w,h),l=s=>p.locator(s),tap=s=>l(s).tap();
 const fit=async()=>assert.ok(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open]')].every(d=>d.scrollWidth<=d.clientWidth+1)));
 await fit();await tap('[data-practice-hub]');await fit();
 await tap('[data-press-door]');await p.selectOption('[data-news-filter]','mistakes');
 await tap('[data-news-reset]');
 await p.selectOption('[data-news-key]','2-1');
 await tap('[data-news-proof]');assert.ok(await l('.cpStudyProof[open] p').first().isVisible());await fit();
 assert.equal(await l('dialog[open] .returnQ').textContent(),'回到报社');
 await tap('dialog[open] .returnQ');
 assert.equal(await l('[data-news-key]').inputValue(),'2-1');
 await tap('[data-news-back]');
 await tap('.place[data-ch="2"]');await tap('.item[data-q="2-1"]');
 await tap('[data-learn]');await fit();
 assert.ok(await l('.reading').isVisible());
 assert.equal(await l('.lessonMore,[data-news-lesson]').count(),0);
 await tap('[data-learn]');
 await l('.choice').filter({hasText:'29 枚'}).tap();await tap('[data-action="check"]');
 await tap('[data-quiz-menu]');await fit();
 assert.ok(await l('#topbar #moreStudy').isVisible());
 assert.equal(await l('#moreStudy [data-press-try]').count(),0);
 await tap('[data-quiz-menu]');
 await l('.choice').filter({hasText:'28 枚'}).tap();await tap('[data-action="check"]');
 assert.equal(await l('[data-press-try],.answerMore').count(),0);
 await p.evaluate(()=>{CatPress.open('2-1')});
 await fit();assert.equal(await l('[data-news-back]').textContent(),'回到原题');
 const row=await p.evaluate(()=>CatEdits['2-1']);
 await l('[data-news-frame]').filter({hasText:row[4]}).press('Enter');
 await l('[data-news-fix]').filter({hasText:row[5]}).tap();
 await fit();
 await tap('.newsReview summary');await tap('[data-news-test="0"]');await fit();
 await tap('[data-news-export]');await l('[data-save-paper]').waitFor();
 const base=await l('.newsPreview img').evaluate(async im=>{await im.decode();return im.naturalHeight});
 await tap('[data-include-answer]');
 await l('[data-save-paper]').waitFor();
 const height=await l('.newsPreview img').evaluate(async im=>{await im.decode();return im.naturalHeight});
 assert.ok(height>base);
 await fit();await tap('[data-zoom-paper]');await fit();
 const download=p.waitForEvent('download');await tap('[data-save-paper]');
 const file=await download;
 assert.equal(file.suggestedFilename(),'量化猫猫-橘港日报-2-1.png');
 const bytes=require('node:fs').readFileSync(await file.path());
 assert.equal(bytes.readUInt32BE(16),1080);assert.equal(bytes.readUInt32BE(20),height);
 await p.keyboard.press('Escape');await tap('[data-news-back]');
 await p.reload();await tap('[data-practice-hub]');
 await tap('[data-press-door]');await p.selectOption('[data-news-filter]','mistakes');
 assert.equal(await l('[data-news-key]').inputValue(),'2-1');
 await tap('[data-news-saved]');await fit();
 await p.close();
}
async function recovery(){
 const ctx=await br.newContext(),a=await ctx.newPage(),b=await ctx.newPage(),key='quant-cat.press.v1';
 await a.goto(url);
 await a.evaluate(key=>localStorage.setItem(key,'{bad json'),key);
 await a.reload();await b.goto(url);
 const issue=(p,id,i)=>p.evaluate(([id,i])=>{
  const d=CatPress.open(id);
  [...d.querySelectorAll('.newsLine')].find(b=>b.textContent===CatEdits[id][i]).click();
  d.close();
 },[id,i]);
 await issue(a,'2-1',0);
 await b.waitForFunction(()=>document.querySelector('[data-press-intro]').title.includes('1 篇'));
 await b.evaluate(()=>{window.orig=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('quota')}});
 await issue(b,'4-1',2);await issue(a,'1-1',0);
 await b.evaluate(()=>{Storage.prototype.setItem=window.orig});
 await issue(b,'5-2',0);
 assert.deepEqual(await b.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),{'2-1':'again','4-1':'again','1-1':'again','5-2':'again'});
 await ctx.close();
}
await flow(360,760);await flow(1024,600);await recovery();
await cover(320,640);await cover(1280,900);
assert.deepEqual(errors,[]);console.log('Press routes, proof, export, review, storage and all questions passed');
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
