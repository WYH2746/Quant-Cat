/* Existing albums store arrays of IDs. On sync a snapshot replaces the last
   successful snapshot. Only awards that have not been saved may carry over. */
(()=>{
'use strict';
function collection(key,valid,read=k=>localStorage.getItem(k),write=(k,s)=>localStorage.setItem(k,s)){
 const items=new Set(),pending=new Set();
 function load(){
  let text;
  try{text=read(key)}catch{return false}
  let ids;
  try{ids=JSON.parse(text)}catch{ids=null}
  items.clear();
  if(Array.isArray(ids))for(const id of ids)if(typeof id==='string'&&Object.hasOwn(valid,id))items.add(id);
  for(const id of pending)items.add(id);
  return true;
 }
 function add(id){
  if(!Object.hasOwn(valid,id))return false;
  const available=load();
  pending.add(id);items.add(id);
  if(!available)return false;
  try{write(key,JSON.stringify([...items]));pending.clear();return true}catch{return false}
 }
 load();
 return {items,load,add};
}
if(typeof module!=='undefined'&&module.exports)module.exports=collection;
else window.CatCollection=collection;
})();
