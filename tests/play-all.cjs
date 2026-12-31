// Run a question-by-question playthrough on Chrome. From the project root:
// node tests/play-all.cjs [all|logic|math|prob|algo|worklogic|workmath|workprob|workfin|moredock|morefin|moremath|moreprob] [index.html|URL] [320] [report.json]
// PLAY_IDS=2-3,4-86 for specific cases. PLAY_SHOTS=directory saves final boards.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const [group='all',target='index.html',size='320',output]=process.argv.slice(2);
const url=/^(https?|file):/.test(target)?target:require('node:url').pathToFileURL(path.resolve(target)).href;
const width=Number(size),mobile=width<600;
const selected=new Set((process.env.PLAY_IDS||'').split(',').filter(Boolean));
const groups={logic:58,math:60,prob:53,algo:34,worklogic:16,workmath:14,workprob:20,workfin:16,moredock:36,morefin:35,moremath:32,moreprob:36};
const shots=process.env.PLAY_SHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});
async function main(){
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const results=[],errors=[];
 const save=()=>{if(output)fs.writeFileSync(output,JSON.stringify({width,group,results,errors},null,2))};
 try{
  const page=await browser.newPage({viewport:{width,height:840},locale:'zh-CN',isMobile:mobile,hasTouch:mobile,reducedMotion:process.env.PLAY_MOTION?'no-preference':'reduce'});
  page.setDefaultTimeout(5500);
  let current='';
  page.on('pageerror',e=>errors.push({id:current,error:e.stack||e.message}));
  page.on('console',msg=>{if(msg.type()==='error'&&!msg.text().startsWith('Failed to load resource'))errors.push({id:current,error:msg.text()})});
  await page.goto(url,{timeout:110000});
  const ids=await page.evaluate(()=>CatGames.keys());
  const root=page.locator('.gameBoard'),find=sel=>typeof sel==='string'?root.locator(sel):sel;
  const click=sel=>mobile?find(sel).tap():find(sel).click();
  const read=(sel=root)=>find(sel).innerText();
  const titles=await page.evaluate(()=>{
   const chapters={},titles={};
   for(const q of JSON.parse(document.querySelector('#bank').textContent)){
    const id=q.ch+'-'+(chapters[q.ch]=(chapters[q.ch]||0)+1);titles[id]=q.title;
   }
   return titles;
  });
  async function enter(id){
   // Use the chapter list, including its normal cleanup between exercises.
   await page.evaluate(key=>{
    const press=selector=>{
     const b=document.querySelector(selector);
     if(!b)throw Error('Missing navigation button '+selector);
     b.click();
    };
    if(document.querySelector('[data-quiz-menu]')){
     press('[data-quiz-menu]');press('#topbar [data-action=home]');
    }
    press('.place[data-ch="'+key[0]+'"]');press('.item[data-q="'+key+'"]');
   },id);
   assert.equal(await root.getAttribute('data-game',{timeout:30000}),id);
   await root.evaluate(board=>{
    window.playActions=[];
    // No synthetic clicks in the scenarios. Log real touch/mouse, keyboard and input.
    function record(e){
     if(!e.isTrusted)return;
     const el=e.target.closest('button,input,select,summary,[role=button],[tabindex]')||e.target;
     const label=el.getAttribute('aria-label')||el.innerText||el.getAttribute('title')||el.tagName;
     const value=typeof el.value==='string'&&el.value?' '+el.value:'';
     const text=(label+value).replace(/\s+/g,' ').trim().slice(0,65);
     const log=window.playActions;
     const type=e.type==='keydown'?e.key:e.type;
     log.push({type,text});
    }
    for(const type of ['click','input','change','keydown','pointerdown'])board.addEventListener(type,record,true);
   });
  }
  async function checkBoard(){
   return root.evaluate(board=>{
    const bad=[];
    if(document.querySelector('.choice.selected')||!document.querySelector('[data-action=check]')?.disabled)bad.push('game selected an answer');
    if(document.querySelectorAll('#options .choice').length!==4)bad.push('missing choices');
    if(document.documentElement.scrollWidth>document.documentElement.clientWidth+1||board.scrollWidth>board.clientWidth+2)bad.push('horizontal overflow');
    const r=board.getBoundingClientRect();
    for(const el of board.querySelectorAll('button,input,select')){
     const b=el.getBoundingClientRect();
     if(b.width&&(b.x<r.x-2||b.right>r.right+2))bad.push('outside board '+el.outerHTML.slice(0,80));
    }
    if(/\b(NaN|undefined|Infinity)\b|\[object Object\]/.test(board.innerText))bad.push('invalid display');
    return bad;
   });
  }
  async function run(id,scenario,visit){
   if(selected.size&&!selected.has(id))return;
   assert.ok(!results.some(r=>r.id===id),'duplicate scenario for '+id);
   current=id;
   const result={id,title:titles[id],scenario};
   const nerrors=errors.length;
   try{
    await enter(id);
    assert.deepEqual(await checkBoard(),[]);
    const outcome=await visit({page,root,find,click,read,assert});
    assert.ok(typeof outcome==='string'&&outcome.trim().length>0,'expected a report of what happened');
    result.outcome=outcome;
    assert.deepEqual(await checkBoard(),[]);
    assert.deepEqual(errors.slice(nerrors),[]);
    assert.ok((await page.evaluate(()=>window.playActions.length))>0,'no user action on board');
   }catch(e){
    result.failure=String(e.stack||e).slice(0,1600);
    console.error('FAIL',id,result.failure.slice(0,430));
   }
   result.actions=await page.evaluate(()=>window.playActions||[]).catch(()=>[]);
   result.end=await root.innerText({timeout:600}).catch(()=>'');
   if(shots&&await root.count())await root.screenshot({path:path.join(shots,id+'.png'),animations:'disabled'}).catch(()=>{});
   results.push(result);save();
   if(!result.failure)console.log('PASS',id,result.outcome);
  }
  for(const g of group==='all'?Object.keys(groups):[group]){
   assert.ok(groups[g],'unknown group');
   const start=results.length;
   await require('./play-'+g+'.cjs')({run});
   if(!selected.size)assert.equal(results.length-start,groups[g],g+' coverage');
  }
  const wanted=group==='all'&&!selected.size?ids:selected;
  for(const id of wanted)assert.ok(results.some(r=>r.id===id),'missing playthrough '+id);
  const failed=results.filter(r=>r.failure).map(r=>r.id);
  console.log(group,width+'px',results.length+' played, '+failed.length+' failed',failed.join(', '));
  if(errors.length)console.error('Page errors',errors.slice(0,3));
  if(failed.length||errors.length)process.exitCode=1;
 }finally{save();await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
