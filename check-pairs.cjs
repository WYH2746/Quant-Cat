// node check-pairs.cjs dist/Quant-Cat.html
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2]||'index.html')).href;
const errors=[];
(async()=>{
const br=await chromium.launch({channel:'chrome',headless:true});try{
const page=async(w,h)=>{
 const p=await br.newPage({viewport:{width:w,height:h},isMobile:w<700,hasTouch:true,reducedMotion:'reduce'});
 p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>errors.push(r.url().slice(0,80)));
 await p.goto(url);return p;
};
async function sweep(width){
 const p=await page(width,width<700?660:870);
 const result=await p.evaluate(async width=>{
  const bank=JSON.parse(document.querySelector('#bank').textContent),ns=Array(8).fill(0),byKey=new Map();
  for(const q of bank)byKey.set(q.ch+'-'+ ++ns[q.ch],q);
  const main=()=>localStorage.getItem('quant-cat.routes.v1'),before=main();
  let groups=0,rounds=0,questions=0,clues=0;
  const issues=[];
  for(const row of CatPairs){
   const entry=row[width<700?1:0];
   CatPair.open(entry);
   const d=document.querySelector('dialog.duDesk[open]'),get=s=>d.querySelector(s),all=s=>[...d.querySelectorAll(s)],click=s=>get(s).click();
   const check=(ok,msg)=>{if(!ok&&issues.length<15)issues.push(entry+' '+msg)};
   const fit=where=>{
    for(const n of [d,...all('.duBody,.duBubble,.duPane,.duActions,.duSpread,.duSources,.duSlip,.duNote,.duTag,.duAnswers,.duQuiz,button')]){
     if(n.clientWidth)check(n.scrollWidth<=n.clientWidth+1,where+' overflow '+n.className);
    }
   };
   const card=i=>all('.duPane')[i];
   check(get('.duTitle').textContent===row[2],'pair title');
   check(get('.duBubble em').parentNode.textContent.includes(entry+' · '),'entry marker');
   click('.duSources summary');
   for(let i=0;i<2;i++){
    check(card(i).querySelector('.duBubble').textContent.endsWith(row[3+i]),'unchanged orientation');
    check(all('.duSources p')[i].textContent===byKey.get(row[i]).q,'canonical question');
   }
   fit('original');click('.duSources summary');
   for(let step=0;step<2;step++){
    const slot=groups%2,slip=all('.duSlip>div:first-child span')[slot].textContent;
    const cat=slip===row[5+step*2]?0:1;
    check(slip===row[5+step*2+cat],'slip');
    const assign=i=>click('[data-duet-slot="'+slot+'"][data-duet-cat="'+i+'"]');
    check(get('[data-duet-send]').disabled,'needs assignment');
    if(width<700){
     assign(1-cat);click('[data-duet-send]');
     check(!get('.duOops').hidden&&get('[data-duet-send]').disabled,'mistake state');fit('retry');
    }
    assign(cat);check(all('[data-duet-cat][aria-pressed="true"]').length===2,'paired assignment');
    click('[data-duet-send]');fit('delivered');
    for(let i=0;i<2;i++)check(card(i).querySelectorAll('.duTag span')[step].textContent===row[5+step*2+i],'belongs to right kitten');
    if(step===0)click('[data-duet-next]');rounds++;
   }
   check(get('.duNote p').textContent===row[9],'comparison');
   click('[data-duet-exam]');
   for(let i=0;i<2;i++){
    const q=byKey.get(row[i]);
    check(get('.duQuiz .duBubble').textContent.endsWith(q.q),'test question');
    const choices=all('[data-duet-answer]');
    const option=k=>choices.find(b=>b.querySelector('span').textContent===q.options[k]);
    check(choices.length===4,'options');fit('test');
    for(const k of [1,2,3]){
     option(k).click();check(get('.duVerdict').textContent.includes(CatClues[row[i]][k-1]),'specific clue');clues++;
    }
    option(0).click();check(get('.duYes span').textContent===q.options[0],'correct');
    check(get('.duOK p').textContent===row[7+i],'own method');fit('feedback');
    if(!i)click('[data-duet-second]');questions++;
   }
   check(get('.duOK').textContent.includes('0 / 2'),'first-try score');
   click('[data-duet-return]');check(get('.duNote p').textContent===row[9],'return');
   d.close();d.remove();groups++;
   if(groups%10===0)await new Promise(ok=>setTimeout(ok,0));
  }
  const flags=Object.values(JSON.parse(localStorage.getItem('quant-cat.pairs.v1')));
  return {groups,rounds,questions,clues,marks:flags.filter(n=>n===(width<700?1:2)).length,stable:before===main(),issues};
 },width);
 console.log(width,result);
 assert.deepEqual(result,{groups:232,rounds:464,questions:464,clues:1392,marks:232,stable:true,issues:[]});
 await p.close();
}
async function routes(){
 const p=await page(360,760),l=s=>p.locator(s),tap=s=>l(s).first().tap();
 const right=async()=>{
  const data=await p.evaluate(()=>{
   const row=CatPairs.find(r=>r.slice(0,2).includes('2-1'));
   return +!(row.indexOf(document.querySelector('.duSlip span').textContent)%2);
  });
  await l('[data-duet-slot="0"][data-duet-cat="'+data+'"]').press('Space');
  await tap('[data-duet-send]');
 };
 const full=async()=>{await right();await tap('[data-duet-next]');await right()};
 const pick=async n=>{await l('.choice').filter({hasText:n+' 枚'}).tap();await tap('[data-action=check]')};
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('quant-cat.routes.v1')));
 await tap('.place[data-ch="2"]');await tap('.item[data-q="2-1"]');
 await tap('[data-learn]');
 assert.equal(await l('.lessonMore,[data-duet-link]').count(),0);
 await tap('[data-learn]');
 await pick(29);
 await p.reload();await tap('nav [data-action=review]');await tap('.item[data-q="2-1"]');
 await p.evaluate(()=>CatPair.open('2-1'));
 await tap('[data-duet-list]');await l('[data-duet-mode]').selectOption('wrong');
 assert.equal(await l('[data-duet-id]').count(),1);
 await l('[data-duet-query]').fill('2-38');await tap('[data-duet-id]');
 assert.match(await l('.duBubble em').locator('..').textContent(),/2-38/);
 await tap('[data-duet-see]');assert.ok(await l('.duNote p').isVisible());assert.equal(await l('.duNote small').count(),0);
 await tap('[data-duet-restart]');await full();
 assert.match(await l('.duNote b').textContent(),/★/);
 const note=await l('.duNote p').textContent();
 await tap('[data-duet-proof="1"]');
 assert.ok(await l('dialog[open] .cpStudyProof[open] p').first().isVisible());
 assert.equal(await l('dialog[open] [data-duet-link]').count(),0);
 const back=l('dialog[open] .returnQ');assert.equal(await back.textContent(),'回到对照课');await back.tap();
 assert.equal(await l('.duNote p').textContent(),note);
 await tap('[data-duet-exam]');
 for(let i=0;i<2;i++){
  const match=await p.evaluate(i=>{
   const id=CatPairs.find(r=>r.slice(0,2).includes('2-1'))[i];
   const ns=Array(8).fill(0);
   const q=JSON.parse(document.getElementById('bank').textContent).find(q=>q.ch+'-'+ ++ns[q.ch]===id);
   return [...document.querySelectorAll('[data-duet-answer] span')].findIndex(s=>s.textContent===q.options[0]);
  },i);
  await tap('[data-duet-answer="'+match+'"]');if(!i)await tap('[data-duet-second]');
 }
 assert.match(await l('.duOK').textContent(),/2 \/ 2/);
 await tap('[data-duet-return]');await tap('.duDesk .shut');
 assert.equal(await l('[data-assisted]').count(),0);await pick(28);assert.deepEqual((await saved()).wrong,['2-1']);
 assert.equal(await l('#response .answerMore,#response [data-duet-link]').count(),0);
 await p.evaluate(()=>CatPair.open('2-1'));
 await tap('[data-duet-see]');assert.match(await l('.duNote b').textContent(),/重读/);
 await tap('.duDesk .shut');await p.reload();
 await tap('[data-practice-hub]');await tap('[data-duet-door]');await tap('[data-duet-list]');
 await l('[data-duet-mode]').selectOption('gold');assert.equal(await l('[data-duet-id]').count(),1);
 await l('[data-duet-mode]').selectOption('retry');assert.equal(await l('[data-duet-id]').count(),0);
 await tap('[data-duet-reset]');await tap('[data-duet-page="1"]');assert.match(await l('.duPages span').textContent(),/2 \/ 24/);
 await tap('[data-duet-lucky]');await tap('[data-duet-see]');await tap('[data-duet-more]');
 assert.equal(await l('.duSlip').count(),2);
 await tap('.duDesk .shut');await tap('nav [data-action=review]');await tap('.item[data-q="2-1"]');await pick(28);assert.deepEqual((await saved()).wrong,[]);
 await p.close();console.log('PASS touch, keyboard, filters, practice, review, nested lessons, retry and reload');
}
await routes();await sweep(320);await sweep(1280);
assert.deepEqual(errors,[]);console.log('All paired lessons passed.');
}finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

