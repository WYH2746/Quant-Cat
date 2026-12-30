'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {readFileSync}=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {locate,journal,shuffle}=require('../mark-model.js');
const read=f=>readFileSync(path.resolve(__dirname,'..',f),'utf8');
const bank=JSON.parse(read('index.html').split('<script id="bank" type="application/json">')[1].split('</script>')[0]);
const counter=Array(8).fill(0),ctx={window:{}};
for(const q of bank)q.key=q.ch+'-'+ ++counter[q.ch];
test('three disjoint, unique phrases for every original stem; reconstruction is lossless',()=>{
 for(const n of ['123','45','67']){
  const src=read('mark-'+n+'.js');
  vm.runInNewContext(src,ctx);
  assert.deepEqual([...src.matchAll(/"(\d-\d+)"\s*:\s*\[/g)].map(m=>m[1]),bank.filter(q=>n.includes(q.ch)).map(q=>q.key));
 }
 const rows=ctx.window.CatMarks,tips=new Set(),meanings=new Set(),prompts=new Set();
 assert.deepEqual(Object.keys(rows),bank.map(q=>q.key));
 for(const q of bank){
  const row=rows[q.key],parts=locate(q.q,row);
  assert.ok(parts,q.key);assert.equal(parts.length,3);
  assert.equal(new Set(row).size,10,q.key);
  let stem='',end=0;
  for(const p of parts){
   assert.ok(p.start>=end&&p.end>p.start&&p.end<=q.q.length,q.key);
   assert.ok(p.text.length<=36&&p.ask.length<=32&&p.why.length>=8,q.key+' '+p.text);
   stem+=q.q.slice(end,p.start)+p.text;end=p.end;
   meanings.add(p.why);prompts.add(p.ask);
  }
  tips.add(row[9]);
  assert.equal(stem+q.q.slice(end),q.q);
  assert.deepEqual(shuffle(parts).map(v=>v.pos).sort(),[0,1,2]);
 }
 assert.equal(tips.size,464);assert.equal(meanings.size,1392);assert.equal(prompts.size,1392);
 assert.equal(new Set([...tips,...meanings,...prompts]).size,3248);
});
test('refuse ambiguous, overlapping or missing highlights without altering the source',()=>{
 const row=['海面','哪儿','位置','有两','多少','数量','船','什么','物品','画两只船'];
 assert.ok(locate('海面有两只船',row));
 for(const stem of ['海面有两只船，一只船','有两只船','海面有三只船'])assert.equal(locate(stem,row),null);
 const overlap=row.slice();overlap[3]='面有两';
 assert.equal(locate('海面有两只船',overlap),null);
 assert.equal(locate('海面有两只船',row.slice(1)),null);
});
test('merge read and recall badges after a tab conflict, invalid storage and quota failure',()=>{
 let raw='{"1-2":8,"1-3":"3","unknown":1,"1-1":0}',full=true;
 const ids=new Set(['1-1','1-2','1-3']);
 const left=journal(ids,()=>raw,(_,s)=>{if(full)throw Error('full');raw=s});
 const right=journal(ids,()=>raw,(_,s)=>{raw=s});
 assert.equal(left.count(1),0);left.badge('1-1',1);assert.ok(left.pending());
 right.badge('1-1',2);right.badge('1-3',1);left.load();assert.equal(left.at('1-1'),3);
 full=false;left.badge('1-2',2);left.badge('1-2',2);right.load();
 assert.equal(right.count(1),2);assert.equal(right.count(2),2);assert.ok(!left.pending());
 raw='oops';right.load();assert.equal(right.count(1),0);
});

