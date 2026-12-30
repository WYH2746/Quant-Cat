// node tests/browser-proof.cjs [index.html | dist/Quant-Cat.html]
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),vm=require('node:vm');
const url=pathToFileURL(resolve(process.argv[2]||resolve(__dirname,'../index.html'))).href;
const source=fs.readFileSync(resolve(__dirname,'../index.html'),'utf8');
const labs=vm.runInNewContext(source.match(/const labInfo=(\[[\s\S]*?\n\]);/)[1]);
const trade=['market','walk','hedge'].map(s=>require('../js/'+s+'.js'));
const extra=labs.map(row=>['lab-'+row[0],row[4]]);
for(let n=0;n<24;n++)extra.push(['trade-'+n,trade[Math.floor(n%12/4)].level(n%4,n>=12).explain]);
async function check(browser,width){
 const page=await browser.newPage({viewport:{width,height:790},isMobile:width<600,hasTouch:true,offline:true,reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(20000);
 await page.goto(url);
 const l=s=>page.locator(s),tap=s=>l(s).tap();
 await tap('.place[data-ch="3"]');await tap('.item[data-q="3-51"]');
 const correct=await page.evaluate(()=>JSON.parse(document.getElementById('bank').textContent).filter(q=>q.ch===3)[50].options[0]);
 const choices=await l('#options .choice span').allTextContents();
 await l('#options .choice').nth(choices.indexOf(correct)).tap();await tap('[data-action=check]');
 const proof='#response .lnFull',opener=proof+' summary',link=proof+' [data-z-quote]';
 assert.ok(await l(link).isHidden());
 const original=await l(proof+' [data-z-source]').textContent();
 await tap(opener);
 await l(proof+' .cpProofStep').first().waitFor();
 const first=l(proof+' [data-cp-term]').first();
 await first.tap();
 assert.ok(await l(proof+' .cpNote').isVisible());
 await tap(opener);await l(proof+' .cpNote').waitFor({state:'detached'});
 await tap(opener);assert.equal(await first.getAttribute('aria-expanded'),'false');
 assert.equal(await l(proof+' [data-z-source]').textContent(),original);
 await l(link).press('Enter');await tap('.zkText summary');
 await l('.zkText .cpProofStep').first().waitFor();
 assert.equal(await l('.zkText .cpProofBody').textContent(),original);
 await tap('[data-z-show]');await tap('[data-z-check]');await tap('[data-z-back]');
 await page.waitForFunction(sel=>document.activeElement===document.querySelector(sel),link);
 const result=await page.evaluate(extra=>{
   const qs=JSON.parse(document.getElementById('bank').textContent),seq=Array(8).fill(0);
   const host=document.querySelector('#response');
   const saved=()=>localStorage.getItem('quant-cat.routes.v1'),before=saved();
   let count=0,links=0,terms=0,steps=0;
   const issues=[];
   function examine(id,text,box){
     const check=(ok,msg)=>{if(!ok&&issues.length<10)issues.push(id+' '+msg)};
     const initial=box.querySelector('[data-z-quote]');
     // Exercise the same capture listener synchronously for the in-page sweep.
     const open=value=>{box.open=value;box.dispatchEvent(new Event('toggle'))};
     open(true);
     const row=box.querySelector('.cpProofBody'),list=box.querySelectorAll('.cpProofStep');
     check(row?.textContent===text,'source changed');
     check(list.length>=2&&[...list].every((s,i)=>Number(s.dataset.step)===i+1),'numbering');
     steps+=list.length;
     if(initial){
       links++;
       check(initial===box.querySelector('[data-z-quote]')&&initial.closest('.cpProofStep'),'lost anchor');
     }
     check(box.scrollWidth<=box.clientWidth+1&&[...list].every(s=>s.scrollWidth<=s.clientWidth+1),'overflow');
     const words=box.querySelectorAll('[data-cp-term]');
     check(words.length<=3,'too many terms');
     for(const b of words){
       b.click();terms++;
       const note=b.closest('.cpProofStep').querySelector('.cpNote');
       check(note?.checkVisibility()&&note.textContent.startsWith(b.textContent)&&note.scrollWidth<=note.clientWidth+1,'definition');
       b.click();
       check(note?.hidden&&row.textContent===text,'recovery');
     }
     open(false);open(true);
     check(list.length===box.querySelectorAll('.cpProofStep').length&&row.textContent===text,'toggle');
     count++;
   }
   for(const q of qs){
     q.key=q.ch+'-'+ ++seq[q.ch];
     host.innerHTML='<details class="lnFull"><summary>看完整推导</summary><div data-z-source></div></details>';
     const box=host.querySelector('details'),text=box.querySelector('[data-z-source]');
     box.dataset.cpProof=q.key;text.textContent=q.explain;
     CatZoom.attach(text,q,true);
     examine(q.key,q.explain,box);
   }
   for(const [id,text]of extra){
     host.innerHTML=CatPlainView.review(id,text,'cpProof');
     examine(id,text,host.querySelector('details'));
   }
   return {count,links,terms,steps,issues,unchanged:saved()===before};
 },extra);
 console.log(width,result);
 assert.deepEqual(result.issues,[]);assert.deepEqual(errors,[]);
 assert.equal(result.count,494);assert.equal(result.links,464);assert.ok(result.terms>0);assert.ok(result.unchanged);
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{for(const width of [320,1280])await check(browser,width)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
