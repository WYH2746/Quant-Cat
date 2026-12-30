/* The source data are kept as printed strings. Scale only the numeric charts. */
(()=>{
'use strict';
const types={share:'组成图',bars:'柱形图',line:'折线图',path:'路线图',fork:'分支图',loop:'循环图',rack:'卡片图'};
const numeric=t=>['bars','share','line'].includes(t);
const clean=s=>s.normalize('NFKC').replaceAll('−','-').trim();
function parse(row){
 if(!Array.isArray(row)||row.length<8||row.length>10)return;
 const [type,title,ask,goal,summary,...parts]=row;
 const text=t=>typeof t==='string'&&t.trim();
 if(!Object.hasOwn(types,type)||![title,ask,goal,summary].every(text)||
    !parts.every(a=>Array.isArray(a)&&a.length===3&&a.every(text))||
    new Set(parts.map(a=>a[0])).size!==parts.length)return;
 const targets=parts.map((_,i)=>i+1).filter(i=>goal.includes(String(i)));
 if(!targets.length||targets.length===parts.length||goal!==targets.join(''))return;
 const graph={type,title,ask,goal,parts,targets,summary};
 if(numeric(type)){
  const vals=parts.map(p=>clean(p[1]));
  const percent=vals[0].endsWith('%');
  if(!vals.every(v=>v.endsWith('%')===percent&&/^[+-]?\d+(?:\.\d+)?%?$/.test(v)))return;
  const raw=vals.map(s=>s.replace('%',''));
  const places=Math.max(...raw.map(v=>v.split('.')[1]?.length||0));
  const values=raw.map(Number),factor=10**places;
  if(!Number.isFinite(factor)||values.some(v=>!Number.isFinite(v)||type==='share'&&v<=0))return;
  const units=values.map(v=>Math.round(v*factor));
  const total=units.reduce((a,b)=>a+b,0);
  if(type==='share'&&(!units.every(n=>Number.isSafeInteger(n)&&n>0)||!Number.isSafeInteger(total)))return;
  const sum=list=>String(list.reduce((a,n)=>a+units[n-1],0)/factor)+(percent?'%':'');
  Object.assign(graph,{values,sum,units,total});
 }
 return graph;
}
// Correct finds stay on the drawing. Inspecting completed parts never changes a result.
function round(graph){
 const found=new Set(),missed=new Set();
 let done=false,shown=false,active=0;
 function inspect(n){
  if(!Number.isInteger(n)||n<1||n>graph.parts.length)return;
  active=n;
  if(done)return 'read';
  if(graph.targets.includes(n))found.add(n);
  else missed.add(n);
  if(found.size===graph.targets.length){done=true;return 'finish'}
  return found.has(n)?'hit':'miss';
 }
 function reveal(){
  if(done)return;
  shown=done=true;active=0;
  graph.targets.forEach(n=>found.add(n));
  return 'show';
 }
 return {inspect,reveal,read:()=>({found:[...found],missed:[...missed],active,done,shown,perfect:done&&!missed.size&&!shown})};
}
function axis(g){
 const low=Math.min(0,...g.values),high=Math.max(0,...g.values);
 const max=high||(!low?1:0);
 const y=n=>+(155-130*(n-low)/(max-low)).toFixed(4);
 return {zero:y(0),points:g.values.map((n,i)=>({x:30+(i+.5)*264/g.parts.length,y:y(n)}))};
}
const api={parse,types,round,axis,numeric};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else window.CatLensModel=api;
})();
