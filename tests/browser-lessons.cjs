'use strict';
// Exercise the normal question-specific views, without forcing any optional activity.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(resolve(process.argv[2]||'index.html')).href;
async function verify(browser,width){
 const errors=[];
 const page=await browser.newPage({viewport:{width,height:width<600?680:900},isMobile:width<600,hasTouch:width<600,reducedMotion:'reduce'});
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);
 // This exhaustive test calls lesson() directly, bypassing the UI's entry buttons.
 await page.evaluate(()=>Promise.all(['manga','figure'].map(key=>window.CatAssets?.load(key))));
 const result=await page.evaluate(()=>{
  const bank=JSON.parse(document.querySelector('#bank').textContent);
  const counts={'':0,c:0,e:0,ce:0},seq={},issues=[];
  let complete=0,withActivity=0,inText=0,curated=0,comparisons=0;
  for(const [index,q] of bank.entries()){
   q.index=index;q.n=seq[q.ch]=(seq[q.ch]||0)+1;q.key=q.ch+'-'+q.n;
   const views=CatStudy.parts(q);
   const check=(condition,label)=>{if(!condition)issues.push(q.key+' '+label)};
   counts[views]++;
   const inline=document.createElement('div');
   inline.id='inlineReading';inline.className='quiz';
   inline.style.cssText='position:fixed;top:0;left:0;width:min(610px,calc(100vw - 56px))';
   document.body.append(inline);
   const d=CatStudy.lesson(q,null,{inline}),get=s=>d.querySelector(s);
   try{
    const plain=get('.lnPlain');
    check(plain.checkVisibility()&&plain.textContent===CatPlain[q.key],'brief');
    check(!get('.lessonMore,.zkInvite,.lnTip,[data-post-tab],.returnQ'),'unneeded controls');
    check(d===inline&&!get('.inkStory,.experimentPage,.promptBox,.studyHeading,.storyNav')&&!document.querySelector('dialog[open]'),'extra view');
    check(d.querySelectorAll('[data-open-lesson]').length===views.length,'extra entry');
    const proof=get('.cpStudyProof');
    const parts=CatAnswerParts[q.key];
    const values=[...plain.querySelectorAll('.answerPart')].map(n=>n.textContent).join('');
    check(values===(parts||[]).join(''),'missing result or lost unit');
    if(CatStudy.briefOnly(q)){
     complete++;if(views)withActivity++;check(!proof&&!get('.reading>.answerKey'),'repeated steps');
    }else{
     const answer=get('.answerKey');
     const n=CatAnswerLines[q.key];
     check(answer?.checkVisibility()&&d.querySelectorAll('.answerKey').length===1,'single answer');
     if(parts){
      check(answer===plain.querySelector('.answerPart').closest('.cpLine'),'unmarked first result');
     }else if(n){
      check(plain.querySelectorAll(':scope > .cpLine')[n-1]===answer,'missing answer sentence');
      curated++;
     }else{
      const normalize=s=>s.replace(/[\s／]/g,c=>c==='／'?'/':'');
      check(normalize(answer.textContent).includes(normalize(q.options[0])),'exact answer');
     }
     if(plain.contains(answer))inText++;
     check(proof&&!proof.open,'initial proof');
     check([...proof.querySelectorAll(':scope > p')].map(p=>p.textContent).join('\n')===q.explain.split(/\n+/).filter(Boolean).join('\n'),'proof integrity');
    }
    check(d.scrollWidth<=d.clientWidth+1,'reading overflow');
    for(const [i,kind,s] of [[0,'c','.inkStory'],[1,'e','.experimentPage']]){
     const entry=get('[data-open-lesson="'+i+'"]');
     check(!!entry===views.includes(kind),'missing or redundant activity');
     if(!entry)continue;
     const activity=CatStudy.lesson(q,null,{activity:kind}),one=sel=>activity.querySelector(sel);
     try{
      check(one(s)?.checkVisibility(),'activity hidden');
      check(!one('.storyNav,.reading,.trailSheet,.trailFoot,[data-predict],.figGuess'),'duplicated lesson');
      check(one('.promptBox p').textContent===q.q,'question');
      check(!one(i?'.inkStory':'.experimentPage'),'unrequested activity');
      if(i===0){
       for(const choice of activity.querySelectorAll('[data-say]')){
        choice.click();
        check(one('.inkReply')&&!one('.inkLinks'),'extra comic controls');
       }
      }else if(one('.figApp')){
       const pin=one('[data-compare],[data-pin-case]');
       if(pin){comparisons++;pin.click()}
       const slider=one('.figRange input');
       if(slider){
        const initial=slider.value;
        check(one('[data-origin]').hidden,'unused reset');
        one('[data-stepx]:enabled').click();
        check(slider.value!==initial&&!one('[data-origin]').hidden,'slider');
        if(pin)check(one('.figDelta').checkVisibility(),'no comparison');
        one('[data-origin]').click();
        check(slider.value===initial&&one('[data-origin]').hidden,'reset');
       }else{
        for(const b of activity.querySelectorAll('[data-case]')){
         b.click();
         check(b.getAttribute('aria-pressed')==='true','case');
         check(activity.scrollWidth<=activity.clientWidth+1,'case overflow');
        }
        if(pin)check(one('.casePair').checkVisibility(),'no matrix comparison');
       }
      }
      check(activity.scrollWidth<=activity.clientWidth+1,'activity overflow');
     }finally{activity.close();activity.remove()}
    }
   }finally{inline.remove()}
  }
  return {counts,complete,withActivity,inText,curated,comparisons,issues:issues.slice(0,12)};
 });
 console.log(width,result);
 assert.deepEqual(result.issues,[]);
 assert.deepEqual(result.counts,{'':227,c:95,e:135,ce:7});
 assert.equal(result.complete,77);
 assert.equal(result.withActivity,17);
 assert.equal(result.curated,137);
 assert.equal(result.inText,368);
 assert.equal(result.comparisons,25);
 assert.deepEqual(errors,[]);
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{for(const width of [320,1280])await verify(browser,width)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
