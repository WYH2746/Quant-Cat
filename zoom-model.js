/* Exact links into the original solution. The key is the chapter-local ID. */
(()=>{
'use strict';
const key='quant-cat.zoom.v1';
const READ=1,STAR=2,AGAIN=4,PIN=8;
function locate(text,row){
 if(typeof text!=='string'||!Array.isArray(row)||row.length!==7||
   !row.every(s=>typeof s==='string'&&s.trim())||row[3]===row[4])return null;
 return linkQuote(text,row[0]);
}
function linkQuote(text,quote){
 if(!quote)return null;
 const start=text.indexOf(quote);
 if(start<0||start!==text.lastIndexOf(quote)||/[\n\r]/.test(quote))return null;
 return {start,end:start+quote.length,quote};
}
// Each update changes only the flags it owns. A new pin must not undo a
// successful retry in another tab, including after an interrupted write.
function journal(ids,get,set,storageKey=key){
 let log=new Map();
 const dirty=new Map();
 const at=k=>log.get(k)||0;
 function merge(id,mask,bits){
  const next=(at(id)&~mask)|(bits&mask);
  if(next)log.set(id,next);else log.delete(id);
 }
 function load(){
  let raw;
  try{raw=get(storageKey)}catch{return false}
  let obj;
  try{obj=JSON.parse(raw)}catch{obj=null}
  log=new Map();
  if(obj&&typeof obj==='object'&&!Array.isArray(obj)){
   for(const [k,v] of Object.entries(obj)){
    if(ids.has(k)&&Number.isInteger(v)&&v>0&&v<=15&&(!(v&STAR)||(v&READ)))log.set(k,v);
   }
  }
  for(const [k,[mask,v]] of dirty)merge(k,mask,v);
  return true;
 }
 function change(id,mask,bits){
  if(!ids.has(id))return;
  const available=load();
  merge(id,mask,bits);
  dirty.set(id,[(dirty.get(id)?.[0]||0)|mask,at(id)]);
  if(!available)return;
  try{set(storageKey,JSON.stringify(Object.fromEntries(log)));dirty.clear()}catch{}
 }
 load();
 return {load,at,unsaved:()=>dirty.size>0,count:flag=>[...log.values()].filter(v=>v&flag).length,
  revisit:id=>change(id,AGAIN,AGAIN),
  finish:(id,clean)=>clean?change(id,READ|STAR|AGAIN,READ|STAR):change(id,READ|AGAIN,READ|AGAIN),
  pin:(id,yes)=>change(id,PIN,yes?PIN:0)};
}
function session(row,flip=Math.random()<.5){
 let phase='ask',miss=false,demo=false;
 const answers=flip?[row[4],row[3]]:[row[3],row[4]];
 function act(event){
  if(phase==='ask'){
   if(event==='demo'){demo=true;phase='why';return 'demo'}
   if(event!==0&&event!==1)return;
   if(event!==Number(flip)){
    if(miss)return;
    miss=true;return 'wrong';
   }
   phase='why';return 'right';
  }
  if(phase==='why'&&event==='verify'){phase='done';return 'finish'}
 }
 return {answers,act,read:()=>({phase,miss,demo,clean:!miss&&!demo})};
}
const api={key,READ,STAR,AGAIN,PIN,locate,linkQuote,journal,session};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else window.CatZoomModel=api;
})();
