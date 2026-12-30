'use strict';
const fs=require('node:fs'),{join}=require('node:path'),vm=require('node:vm');
const {test}=require('node:test'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(join(__dirname,'..',f),'utf8');
const bank=JSON.parse(read('index.html').split('<script id="bank" type="application/json">')[1].split('</script>')[0]);
const counts=Array(8).fill(0),ctx={window:{}};
for(const q of bank)q.key=q.ch+'-'+ ++counts[q.ch];
for(const f of ['lens-123','lens-45','lens-67','lens-extra','plain-123','plain-45','plain-67','js/mentor'])vm.runInNewContext(read(f+'.js'),ctx);
const {CatLensRows:rows,CatPlain:plain,CatLensExtra:extras,CatMentor:mentor}=ctx.window;
const {parse,types,axis,round}=require('../lens-model.js');
const {journal,STAR,AGAIN,READ}=require('../zoom-model.js');
const all={...rows,...extras};
test('short explanations and diagrams cover every matching ID',()=>{
 assert.deepEqual(Object.keys(rows).sort(),bank.map(q=>q.key).sort());
 assert.deepEqual(Object.keys(plain).sort(),Object.keys(rows).sort());
 assert.deepEqual(Object.keys(extras).sort(),Object.keys(mentor).sort());
 assert.equal(new Set(Object.values(plain)).size,464);
 for(const q of bank)assert.ok(plain[q.key].trim()&&plain[q.key]!==q.explain,q.key);
 assert.equal(Object.keys(all).length,494);
 assert.deepEqual(new Set(Object.values(all).map(r=>r[0])),new Set(Object.keys(types)));
});
test('all diagram targets, annotations and numeric scales are valid',()=>{
 for(const [id,row] of Object.entries(all)){
  const g=parse(row);assert.ok(g,id);
  assert.ok(g.parts.every(p=>p[2].length>=3),id);
  if(!g.values)continue;
  if(g.type==='share'){
   const sum=g.sum(g.parts.map((_,i)=>i+1));
   if(sum.endsWith('%'))assert.equal(sum,'100%',id);
   continue;
  }
  const {points,zero}=axis(g);
  points.forEach((p,i)=>{
   assert.ok(p.x>=30&&p.x<=294&&p.y>=25&&p.y<=155,id);
   assert.equal(Math.sign(zero-p.y),Math.sign(g.values[i]),id);
  });
 }
 const g=parse(rows['4-1']);
 assert.equal(g.sum([1,2,3]),'42%');
 assert.equal(parse(rows['6-31']).sum([1,2,3]),'99.84%');
});
test('every diagram can be solved in reverse order, corrected and read again',()=>{
 for(const [id,row] of Object.entries(all)){
  const g=parse(row),wrong=g.parts.findIndex((_,i)=>!g.targets.includes(i+1))+1;
  for(const miss of [false,true]){
   const s=round(g);
   assert.equal(s.inspect(0),undefined);
   if(miss)assert.equal(s.inspect(wrong),'miss');
   for(const [j,n] of [...g.targets].reverse().entries()){
    const last=j+1===g.targets.length;
    assert.equal(s.inspect(n),last?'finish':'hit',id);
    assert.equal(s.inspect(n),last?'read':'hit',id);
    assert.equal(s.read().found.length,j+1);
   }
   assert.equal(s.read().perfect,!miss,id);
   assert.equal(s.inspect(wrong),'read');
   assert.equal(s.read().perfect,!miss);
   assert.equal(s.reveal(),undefined);
  }
  const demo=round(g);
  assert.equal(demo.reveal(),'show');
  assert.ok(!demo.read().perfect);
  assert.deepEqual(demo.read().found,[...g.targets]);
 }
});
test('bad units, missing groups and ambiguous duplicate labels are refused',()=>{
 const r=JSON.parse(JSON.stringify(rows['4-1']));
 for(const goal of ['1a','11','0','1234','31','']){const bad=r.slice();bad[3]=goal;assert.equal(parse(bad),undefined)}
 for(const val of ['0%','-1%','1','2+3','NaN%','0/0']){r[5][1]=val;assert.equal(parse(r),undefined)}
 r[5][1]='22%';r[5][0]=r[6][0];assert.equal(parse(r),undefined);
});
test('main, practical and slow-motion notebooks save separately and recover failed writes',()=>{
 const db=new Map(),ids=new Set(['1-1']),load=k=>db.get(k)||null;
 let blocked=true;
 const write=(k,v)=>{if(blocked)throw Error('quota');db.set(k,v)};
 const a=journal(ids,load,write,'main'),b=journal(ids,load,write,'practice'),z=journal(ids,load,write);
 a.finish('1-1',true);assert.ok(a.unsaved());
 blocked=false;b.finish('1-1',false);a.load();a.pin('1-1',false);z.load();
 assert.equal(a.at('1-1'),STAR|READ);assert.equal(b.at('1-1'),AGAIN|READ);
 assert.equal(z.at('1-1'),0);assert.ok(!a.unsaved());assert.equal(db.size,2);
});

