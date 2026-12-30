'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const test = require('node:test');
const html = fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const bank = JSON.parse(html.split('<script id="bank" type="application/json">')[1].split('</script>')[0]);
const js = html.split('<script>\n')[1].split('</script>')[0];
const simulate = (js,data)=>{
const check=(b,m)=>{if(!b)throw Error(m)};
const store={};
const localStorage={getItem:key=>store[key]||null,setItem:(k,v)=>store[k]=v};
let handlers={};const nodes={};
const node=()=>({classList:{toggle(){},add(){}},setAttribute(){},addEventListener(){},scrollIntoView(){},style:{},dataset:{},hidden:false,textContent:'',innerHTML:''});
const buttons=Array.from({length:4},node)
const document={querySelector(s){return nodes[s]||(nodes[s]=node())},querySelectorAll(s){return s==='.choice'?buttons:[]},addEventListener(t,f){(handlers[t]??=[]).push(f)}}
const window={scrollTo(){}};
document.querySelector('#bank').textContent=JSON.stringify(data);
const source=js.replace(/home\(\);\s*\}\)\(\);\s*$/, "home();return {get:()=>({current,choices,state,history,context,S,marked,chosen,hide}),bank,home,list,question,pick,check,next,lab,judge,sim,labs,action};})();");
let start=()=>{handlers={};return new Function('document','window','localStorage',"return "+source)(document,window,localStorage)};
const app=start();
let click=ds=>{let target={dataset:ds,closest:s=>s==='button'?target:null};handlers.click.forEach(f=>f({target}))};
check(nodes['#root'].innerHTML.includes('海盗码头'),'home');
let sec=new Map();
for(const q of app.bank){
 let n=sec.get(q.sec)||0;sec.set(q.sec,n+1);
 check(q.options.length===4&&new Set(q.options).size===4,'unique');
 check(new RegExp('^'+q.ch+'[.]').test(q.sec),q.sec);check(Number.isInteger(q.page),'page');
 app.list(q.ch,q.sec);check(nodes['#root'].innerHTML.includes(q.key),'list');
 click({q:q.key});check(app.get().current.key===q.key,'q');
 check(nodes['#root'].innerHTML.includes('data-choice="3"'),'buttons');
 let choices=app.get().choices;
 click({choice:String(choices.indexOf(2))});click({action:'check'});
 check(app.get().state.wrong.includes(q.key)&&!app.get().marked,'error');
 click({choice:String(choices.indexOf(0))});click({action:'check'});
 check(app.get().marked&&app.get().state.won.includes(q.key)&&app.get().state.wrong.includes(q.key),'retry');
 click({action:'review'});click({q:q.key});
 click({choice:String(app.get().choices.indexOf(0))});click({action:'check'});
 check(!app.get().state.wrong.includes(q.key),'review');
 click({action:'next'});
}
check(app.get().state.won.length===data.length,'won');
app.labs();
for(let i=0;i<6;i++){
 click({lab:String(i)});
 const s=app.get().S;
 if(i===0)for(let group of [[0,1],[0],[2,3],[1],[0,1]]){for(let c of group)click({cat:String(c)});click({action:'judge'});}
 else {
  if(i===2||i===3){click({sim:'1'});click({sim:'100'});check(s.n===101,'simulation')}
  if(i===5){click({day:'2'});click({day:'5'});}
  else {s.a=[0,6,5,40,.5][i];s.b=i===4?-3:0;}
  click({action:'judge'});
 }
 check(s.closed,'lab'+i);
}
const again=start();check(again.get().state.won.length===data.length&&again.get().state.labs.length===6,'persistence');
return {total:data.length,sections:sec.size,bySec:Object.fromEntries(sec),labs:again.get().state.labs.length,wrong:again.get().state.wrong.length}
};
test('All chapters, wrong-answer recovery, practice games and save round trip',()=>{
  const r = simulate(js.replace('const inRepo=true;','const inRepo=false;'),bank);
  assert.equal(r.total,464);
  assert.equal(r.labs,6);
  assert.equal(r.sections,37);
  assert.equal(r.wrong,0);
  assert.equal(new Set(bank.map(q=>q.q)).size,464);
  for(const [ch,n] of [5,9,6,6,4,4,3].entries()){
    for(let j=1;j<=n;j++) assert.ok(r.bySec[(ch+1)+'.'+j]>0);
  }
});
test('Independent shortest bridge crossing and best nonempty interval',()=>{
  const dist=Array(32).fill(Infinity);
  dist[0]=0;
  const t=[1,3,8,12];
  for(let k=0;k<32;k++){
    for(let s=0;s<32;s++){
      for(let i=0;i<4;i++)for(let j=i;j<4;j++){
        if(((s>>i)&1)!==(s>>4)||((s>>j)&1)!==(s>>4)) continue;
        const next=s^((1<<i)|(1<<j)|16);
        dist[next]=Math.min(dist[next],dist[s]+Math.max(t[i],t[j]));
      }
    }
  }
  assert.equal(dist[31],22);
  const p=[-4,-2,5,-2,4,3,-9,6],trials=[];
  for(let i=0;i<p.length;i++)for(let j=i;j<p.length;j++)trials.push([p.slice(i,j+1).reduce((a,b)=>a+b,0),i,j]);
  assert.deepEqual(trials.sort((a,b)=>b[0]-a[0])[0],[10,2,5]);
});
