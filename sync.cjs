// Regenerate all three lookup tables from the playable bank and its source annotations.
'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const bank=JSON.parse(html.match(/<script\b[^>]*id="bank"[^>]*>([\s\S]*?)<\/script>/)[1]);
const map=JSON.parse(html.match(/const bookMap=(.*);/)[1]);
const notes=JSON.parse(html.match(/const pageNotes=(.*);/)[1]);
const save=(file,rows)=>fs.writeFileSync(path.join(__dirname,file),rows.map(row=>row.join('\t')).join('\n')+'\n');
const spread=p=>Math.floor(p/2)+1;
const tally={},ids=new Map(),links=new Map();
for(const q of bank){
 tally[q.ch]=(tally[q.ch]||0)+1;
 ids.set(q.ch+'-'+tally[q.ch],q);
}
const sources=[['序号','章','印刷起始页','PDF跨页号','书中考点或分问','游戏题号','关卡名称']];
for(const [ch,p,t,keys] of map){
 const titles=keys.split(',').map(id=>{
  assert.equal(ids.get(id)?.ch,ch,'Bad mapping '+id);
  if(!links.has(id))links.set(id,new Set());
  links.get(id).add(p);
  return ids.get(id).title;
 });
 sources.push([sources.length,ch,p,spread(p),t,keys,titles.join('、')]);
}
const pages=[['印刷页','PDF跨页号','位置','章','页面内容','考点或接续内容','游戏题号']];
for(let p=1;p<=191;p++){
 const rows=map.filter(r=>r[1]===p);
 let ch='-',type='空白过渡',topic='无正文',keys='-';
 if(rows.length){
  ch=rows[0][0];type='考点起始页';
  topic=rows.map(r=>r[2]).join('｜');
  const ix=new Set(rows.flatMap(r=>r[3].split(',')));
  if(notes[p]){
   type='考点及接续页';
   topic+='｜接续复习 · '+notes[p][0];
   for(const id of notes[p][1].split(',')){assert(links.has(id)&&ids.get(id).ch===ch);ix.add(id);}
  }
  keys=[...ix].join(',');
 }else if(notes[p]){
  [topic,keys]=notes[p];ch=ids.get(keys.split(',')[0]).ch;type='接续页';
  for(const id of keys.split(','))assert(links.has(id)&&ids.get(id).ch===ch);
 }else assert([104,170].includes(p),'Unmapped page '+p);
 pages.push([p,spread(p),p%2?'右':'左',ch,type,topic,keys]);
}
const coverage=[['章','小节','印刷参考页','知识点','关卡名','题号','原书关联页','类型']];
for(const [id,q] of ids)coverage.push([q.ch,q.sec,q.page,q.topic,q.title,id,[...(links.get(id)||[])].join(','),links.has(id)?'对照练习':'拓展练习']);
save('book-map.tsv',sources);
save('coverage.tsv',coverage);
save('page-guide.tsv',pages);
console.log(map.length,'source entries,',links.size,'mapped exercises,',ids.size-links.size,'extensions,',Object.keys(notes).length,'continuation pages');
