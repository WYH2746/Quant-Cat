'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {compile,round,journal,select}=require('../pair-book.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const bank=JSON.parse(read('index.html').split('<script id="bank" type="application/json">')[1].split('</script>')[0]);
const ns=Array(8).fill(0),context={window:{}};
bank.forEach((q,i)=>{q.index=i;q.key=q.ch+'-'+ ++ns[q.ch]});
for(const n of ['cross','123','45','67'])vm.runInNewContext(read('pair-'+n+'.js'),context);
const rows=context.window.CatPairs,{byKey,list}=compile(bank,rows);
test('every original problem is in exactly one complete two-kitten comparison',()=>{
 assert.equal(rows.length,232);assert.equal(list.length,232);assert.equal(byKey.size,464);
 for(const q of bank){
  const p=byKey.get(q.key);assert.ok(p.qs.includes(q),q.key);
  assert.notEqual(p.qs[0],p.qs[1]);assert.equal(p.row.length,10);
  assert.equal(new Set(p.row).size,10,p.id);
  for(const s of p.row.slice(2))assert.ok(s.trim()===s&&s.length<=100,p.id+' '+s);
 }
 const words=rows.flatMap(r=>r.slice(2));assert.equal(new Set(words).size,1856);
 const one=rows[0];
 assert.equal(compile(bank,[one,one,one.slice(1),[one[0],one[0],...one.slice(2)]]).list.length,1);
});
test('enter from either side and exhaust both shuffles and both assignments without reversing the comparison',()=>{
 for(const q of bank){
  const p=byKey.get(q.key);
  for(let mask=0;mask<4;mask++){
   let k=0;
   const g=round(p,q.key,()=>mask>>k++&1?0.1:0.9);
   assert.equal(g.key,q.key);
   assert.deepEqual(g.qs.map(t=>t.key),[p.row[0],p.row[1]]);
   for(let step=0;step<2;step++){
    assert.equal(g.state().phase,step);assert.equal(g.send(),false);
    const source=5+step*2;
    const flip=(mask>>step)&1;
    assert.equal(g.slips()[0],p.row[source+flip]);
    for(let slot of [0,1]){
     g.assign(slot,(slot^flip)^1);
     assert.equal(g.send(),false);assert.ok(g.state().miss);
     g.next();assert.equal(g.state().phase,step);
    }
    g.assign(step,step^flip);assert.equal(g.send(),true);assert.equal(g.send(),false);
    g.next();
   }
   assert.ok(g.state().finished&&!g.state().clean);
  }
 }
 const g=round(list[0],null,()=>0);g.assign(0,1);g.send();g.next();g.assign(1,0);g.send();
 assert.ok(g.state().clean&&g.state().finished);
 const help=round(list[0]);help.show();assert.ok(help.state().finished&&!help.state().clean);
});
test('pair album filters match either chapter, search title and either mistake',()=>{
 const book=journal(list,()=>null,()=>{});
 for(const q of bank){
  const p=byKey.get(q.key);
  assert.ok(select(list,book,{query:q.key,ch:q.ch,mode:'new'}).includes(p));
  assert.deepEqual(select(list,book,{query:q.title,mode:'wrong'},[q.key]),[p]);
 }
});
test('recover the two-cat review queue after storage rejection, damage and a stale tab',()=>{
 const [a,b]=list.map(p=>p.id);
 let raw=JSON.stringify({[a]:'2',[b]:42,unknown:2}),blocked=true;
 const left=journal(list,()=>raw,(_,s)=>{if(blocked)throw Error();raw=s});
 const right=journal(list,()=>raw,(_,s)=>{raw=s});
 assert.equal(left.at(a),0);left.finish(a,true);assert.ok(left.unsaved());
 right.finish(b,false);left.load();assert.equal(left.at(a),2);
 blocked=false;left.finish(a,false);assert.equal(left.at(a),3);assert.ok(!left.unsaved());
 right.load();assert.deepEqual(right.totals(),{done:2,gold:1,retry:2});
 right.finish(a,true);left.load();assert.equal(left.at(a),2);
 assert.equal(select(list,left,{mode:'retry'})[0].id,b);
 assert.equal(select(list,left,{mode:'gold'})[0].id,a);
 raw='damaged';left.load();assert.equal(left.totals().done,0);
});

