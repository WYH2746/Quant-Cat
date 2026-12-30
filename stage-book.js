/* An episode has two independent binary switches. The four endings are
   indexed by the bit pattern (A + 2*B), including the unchanged case. */
(()=>{
'use strict';
const four=[0,1,2,3],count=n=>four.filter(i=>n&(1<<i)).length;
const combos=axis=>axis===1?[[0,1],[2,3]]:[[0,2],[1,3]];
function first(t,preferReview=false){
 const [shown,retry]=t;
 const next=four.find(i=>!(shown&(1<<i))),redo=four.find(i=>retry&(1<<i));
 return (preferReview?redo??next:next??redo)??0;
}
function options(row){
 const a=Array.from(new Set(four.map(m=>row[3+m*2])));
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
function update(ticket,frame,success){
 const bit=1<<frame;
 return [ticket[0]|bit,success?ticket[1]&~bit:ticket[1]|bit];
}
const valid=t=>Array.isArray(t)&&t.length===2&&t.every(i=>Number.isInteger(i)&&i>=0&&i<=15)&&(t[1]&t[0])===t[1];
const storage='quant-cat.stage.v1';
// Only update the ending that was viewed. Other tabs may have completed
// different endings of the same episode. Retain unsaved edits in this tab.
function journal(ids,read,write){
 let tickets=new Map(),last='';
 const edits=new Map();
 function load(){
  let text;
  try{text=read(storage)}
  catch{return}
  let obj;
  try{obj=JSON.parse(text||'{}')}catch{obj=null}
  const list=obj?.tickets;
  tickets=new Map();
  if(list&&typeof list==='object'&&!Array.isArray(list)){
   for(const [id,t] of Object.entries(list))if(ids.has(id)&&valid(t)&&t[0])tickets.set(id,t);
  }
  last=ids.has(obj?.last)?obj.last:'';
  for(const [key,ok] of edits){
   const [id,frame]=key.split('/');
   tickets.set(id,update(get(id),+frame,ok));last=id;
  }
 }
 const get=id=>tickets.get(id)||[0,0];
 function note(id,frame,ok){
  if(!ids.has(id)||!four.includes(frame))return;
  load();
  tickets.set(id,update(get(id),frame,ok));
  last=id;
  const key=id+'/'+frame;
  edits.delete(key);edits.set(key,ok);
  try{
   write(storage,JSON.stringify({tickets:Object.fromEntries(tickets),last}));
   edits.clear();
  }catch{/* Merged on the next attempt. */}
 }
 load();
 return {load,get,note,last:()=>last,pending:()=>!!edits.size};
}
const api={storage,four,count,combos,first,options,update,valid,journal};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else window.CatStageBook=api;
})();
