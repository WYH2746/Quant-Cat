/* The stem is canonical. Every mark must be an exact, unambiguous range. */
(()=>{
'use strict';
const ids=[0,1,2];
function locate(stem,row){
 if(!Array.isArray(row)||row.length!==10||!row.every(v=>typeof v==='string'&&v.trim()))return null;
 const parts=ids.map(id=>{
  const text=row[3*id],start=stem.indexOf(text);
  return {id,text,start,end:start+text.length,ask:row[3*id+1],why:row[3*id+2]};
 }).sort((a,b)=>a.start-b.start);
 if(parts.some((p,i)=>p.start<0||p.start!==stem.lastIndexOf(p.text)||i&&parts[i-1].end>p.start))return null;
 return parts.map((part,pos)=>({...part,pos}));
}
function shuffle(list){
 const a=list.slice();
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
const store='quant-cat.mark.v1';
// Only two badges per question are persisted. Draft answers stay on the page.
// A stale tab merges independent badges before the next storage write.
function journal(allowed,read,write){
 const pending=new Map();
 let marks=new Map();
 const add=(id,bit)=>marks.set(id,(marks.get(id)||0)|bit);
 function load(){
  let raw;
  try{raw=read(store)}catch{return}
  let value;
  try{value=JSON.parse(raw)}catch{value=null}
  marks=new Map();
  if(value&&typeof value==='object'&&!Array.isArray(value)){
   for(const [id,n] of Object.entries(value))if(allowed.has(id)&&[1,2,3].includes(n))marks.set(id,n);
  }
  for(const [k,n] of pending)add(k,n);
 }
 function badge(k,bit){
  if(!allowed.has(k)||![1,2].includes(bit))return;
  load();add(k,bit);
  pending.set(k,(pending.get(k)||0)|bit);
  try{write(store,JSON.stringify(Object.fromEntries(marks)));pending.clear()}catch{/* Retry on the next award. */}
 }
 const count=bit=>[...marks.values()].filter(x=>x&bit).length;
 load();
 return {load,badge,count,at:k=>marks.get(k)||0,pending:()=>pending.size>0};
}
const api={locate,shuffle,store,journal};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else window.CatMarkModel=api;
})();
