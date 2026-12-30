/* 双猫对照课. The first two fields are bank keys, followed by a title,
   two voices, two distinguishing features, two methods and the comparison. */
(()=>{
'use strict';
const store='quant-cat.pairs.v1';
function compile(questions,rows){
 const bank=new Map(questions.map(q=>[q.key,q])),byKey=new Map(),list=[];
 for(const row of rows){
  if(!Array.isArray(row)||row.length!==10||!row.every(v=>typeof v==='string'&&v.trim()))continue;
  const [a,b,title]=row;
  if(a===b||byKey.has(a)||byKey.has(b)||!bank.has(a)||!bank.has(b))continue;
  const qs=[bank.get(a),bank.get(b)];
  const id=a+'~'+b;
  const search=[title,...qs.flatMap(q=>[q.key,q.title,q.topic,q.sec])].join(' ').toLowerCase();
  const pair={row,qs,id,title,search};
  list.push(pair);byKey.set(a,pair);byKey.set(b,pair);
 }
 list.sort((a,b)=>Math.min(...a.qs.map(q=>q.index))-Math.min(...b.qs.map(q=>q.index)));
 return {byKey,list};
}
// Values: 1 = revisit, 2 = gold, 3 = earned gold and needs another try.
function journal(list,get,set){
 const valid=new Set(list.map(p=>p.id)),pending=new Map();
 let values=new Map();
 const merge=(id,clean)=>values.set(id,clean?2:(values.get(id)&2)|1);
 const at=id=>values.get(id)||0;
 const load=()=>{
  let text;
  try{text=get(store)}catch{return}
  let raw;
  try{raw=JSON.parse(text)}catch{raw=null}
  values=new Map();
  if(raw&&typeof raw==='object'&&!Array.isArray(raw)){
   for(const [id,v] of Object.entries(raw))if(valid.has(id)&&[1,2,3].includes(v))values.set(id,v);
  }
  for(const [id,v] of pending)values.set(id,v|(at(id)&2));
 };
 function finish(id,clean){
  if(!valid.has(id))return;
  load();merge(id,clean);pending.set(id,at(id));
  try{set(store,JSON.stringify(Object.fromEntries(values)));pending.clear()}catch{}
 }
 function totals(){
  let retry=0,gold=0;
  for(const v of values.values()){if(v&1)retry++;if(v&2)gold++}
  return {done:values.size,gold,retry};
 }
 load();return {load,finish,at,totals,unsaved:()=>pending.size>0};
}
function select(list,book,{ch=0,mode='all',query=''},wrong=[]){
 const needle=query.trim().toLowerCase().replace(/[－—–]/g,'-'),bad=new Set(wrong);
 return list.filter(p=>{
  const state=book.at(p.id);
  if(ch&&!p.qs.some(q=>q.ch===ch)||!p.search.includes(needle))return false;
  return mode==='all'||mode==='new'&&!state||mode==='gold'&&!!(state&2)||
   mode==='retry'&&!!(state&1)||mode==='wrong'&&p.qs.some(q=>bad.has(q.key));
 });
}
function round(pair,key,random=Math.random){
 // The comparison may name the first and second problem. Never reverse their meaning.
 const qs=pair.qs;
 const text=(base,cat)=>pair.row[base+cat];
 let phase=0,owner=null,miss=false,matched=false,finished=false,clean=true;
 let flip=random()<.5?1:0;
 function assign(slot,cat){
  if(finished||matched||![0,1].includes(slot)||![0,1].includes(cat))return;
  owner=slot^cat;miss=false;
 }
 function send(){
  if(owner===null||finished||matched||miss)return false;
  if(owner!==flip){clean=false;miss=true;return false}
  matched=true;if(phase===1)finished=true;
  return true;
 }
 function next(){
  if(!matched||finished)return;
  phase++;flip=random()<.5?1:0;
  owner=null;matched=false;miss=false;
 }
 function show(){if(!finished){finished=true;clean=false;miss=false}}
 return {pair,qs,key,text,assign,send,next,show,
  slips:()=>[text(5+2*phase,flip),text(5+2*phase,1-flip)],
  state:()=>({phase,owner,miss,matched,finished,clean})};
}
const api={store,compile,journal,select,round};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else window.CatPairBook=api;
})();
