'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {update,count,valid,first,options,combos,journal}=require('../stage-book.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const bank=JSON.parse(read('index.html').split('<script id="bank" type="application/json">')[1].split('</script>')[0]);
const ns=Array(8).fill(0),ids=bank.map(q=>q.ch+'-'+ ++ns[q.ch]),all=new Set(ids);
function load(){
 const c={window:{}};
 for(const s of ['123','45','67'])vm.runInNewContext(read('stage-'+s+'.js'),c);
 return c.window.CatStages;
}
test('all four endings are reachable for every stage, with one script for each question',()=>{
 const rows=load(),scripts=new Set(),insights=new Set();
 for(const n of ['123','45','67']){
  const src=read('stage-'+n+'.js');
  assert.deepEqual([...src.matchAll(/"(\d-\d+)"\s*:\s*\[/g)].map(m=>m[1]),ids.filter(k=>n.includes(k[0])));
 }
 assert.deepEqual(Object.keys(rows),ids);
 let endings=0;
 for(const id of ids){
  const r=rows[id];
  assert.equal(r.length,12,id);
  assert.ok(r.every(s=>typeof s==='string'&&s.trim()===s&&s.length>0&&!/undefined|NaN|TODO|待补|\uFFFD|<script/.test(s)),id);
  assert.notEqual(r[1],r[2],id);
  assert.ok(r[0].length<=90&&r[1].length<=24&&r[2].length<=24,id);
  scripts.add(r[0]);insights.add(r[11]);
  const a=options(r),reasons=new Set();
  assert.deepEqual(a.slice().sort(),[...new Set([r[3],r[5],r[7],r[9]])].sort(),id);
  assert.ok(a.length>=2&&a.length<=4,id);
  assert.equal(a.length,new Set(a.map(s=>s.replace(/\s/g,'').replaceAll('−','-'))).size,id);
  for(let i=0;i<4;i++){
   assert.ok(a.includes(r[3+2*i]),id);
   assert.ok(r[3+2*i].length<=23&&r[4+2*i].length>=6,id);
   reasons.add(r[4+2*i]);endings++;
  }
  assert.equal(reasons.size,4,id);
 }
 assert.equal(scripts.size,464);assert.equal(insights.size,464);assert.equal(endings,1856);
});
test('each comparison changes exactly one switch; replay changes only one mark',()=>{
 for(const axis of [1,2]){
  const pairs=combos(axis);
  assert.deepEqual(pairs.flat().sort(),[0,1,2,3]);
  for(const [a,b] of pairs){assert.equal(a^b,axis);assert.equal(a&axis,0)}
 }
 let cases=0;
 for(let shown=0;shown<16;shown++)for(let retry=0;retry<16;retry++){
  const t=[shown,retry];if(!valid(t))continue;
  cases++;
  if(retry)assert.ok(retry&(1<<first(t,true)));
  if(shown!==15)assert.ok(!(shown&(1<<first(t))));
  for(let i=0;i<4;i++){
   const bit=1<<i,miss=update(t,i,false),success=update(t,i,true);
   for(const next of [miss,success]){
    assert.ok(valid(next));
    assert.equal(next[0],shown|bit);assert.equal(next[1]&~bit,retry&~bit);
    assert.equal(count(next[0]),count(shown)+(shown&bit?0:1));
   }
   assert.equal(miss[1]&bit,bit);assert.equal(success[1]&bit,0);
  }
 }
 assert.equal(cases,81);
});
test('two sessions keep changes to different endings of one script even after failed writes',()=>{
 let str=JSON.stringify({tickets:{'2-3':[15,4],'3-6':[4,8],'7-70':[1,1],'4-1':[17,0]},last:'bad'});
 const a=journal(all,()=>str,(k,s)=>{str=s});
 let blocked=true;
 const b=journal(all,()=>str,(k,s)=>{if(blocked)throw Error('quota');str=s});
 assert.deepEqual(a.get('2-3'),[15,4]);assert.equal(a.last(),'');
 for(const k of ['3-6','7-70','4-1'])assert.deepEqual(a.get(k),[0,0]);
 b.note('1-1',2,false);b.note('1-1',0,true);
 a.note('1-1',1,true);a.note('2-3',2,true);b.load();
 assert.ok(b.pending());assert.deepEqual(b.get('1-1'),[7,4]);
 blocked=false;b.note('1-1',3,true);a.load();
 assert.deepEqual(a.get('1-1'),[15,4]);assert.equal(b.pending(),false);
 assert.deepEqual(a.get('2-3'),[15,0]);assert.equal(a.last(),'1-1');
 str='not JSON';b.load();assert.deepEqual(b.get('1-1'),[0,0]);
});
test('check four independent sample paths for the walk, overlapping events and put-call parity',()=>{
 const rows=load(),value=(k,m)=>rows[k][3+m*2];
 for(let m=0;m<4;m++){
  const p=m&2?.75:.5,walk=m&1?6*p**2*(1-p)**2:2*p*(1-p);
  const [num,den]=value('1-3',m).split('/').map(Number);assert.equal(num/den,walk);
  assert.equal(value('4-1',m),((m&1?40:30)+20-(m&2?5:10))+'%');
  assert.equal(+value('6-2',m),(m&2?5:3)+19-(m&1?21:20));
 }
});

