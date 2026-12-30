'use strict';
const {strict:assert}=require('node:assert'),test=require('node:test');
const {spec,insert,merge,mergeStart,partition,ticket,pairUp,bestDays,probe,wiring,replaceChance,heat,days}=require('../algo-play.js');
const {answer,stepCount,canTravel,flash}=require('../routes-play.js');
const game=n=>spec.find(g=>g.n===n);
const init=n=>game(n).init(n);
const play=(s,n,op,i)=>game(n).change(s,op,i,n);
const ids=n=>Array.from({length:n},(_,i)=>i);
test('the two seagulls give the same reported direction whichever one lies',()=>{
 for(const honest of [true,false]){
  assert.notEqual(answer(honest,0).honest,answer(honest,1).honest);
  assert.equal(answer(honest,0).reply,0);assert.equal(answer(honest,1).reply,0);
 }
});
test('every reachable bridge route has two legal ferries on the way back',()=>{
 let routes=[[]];
 for(let step=0;step<4;step++)routes=routes.flatMap(a=>ids(4).filter(j=>canTravel(a,j)).map(j=>a.concat(j)));
 assert.equal(new Set(routes.map(r=>r.join())).size,96);
 for(const r of routes){assert.notEqual(r[0],r[3]);assert.ok(!canTravel(r,0))}
});
test('every step path finishes exactly and the counts follow Fibonacci',()=>{
 const walk=n=>n===0?1:n<0?0:walk(n-1)+walk(n-2);
 for(let n=0;n<=8;n++)assert.equal(stepCount(n),walk(n));
});
test('only the consecutive red rule has a first-second decision independent of future flashes',()=>{
 for(let rule=0;rule<4;rule++){
  const stopNow=new Set(ids(512).map(i=>flash('红'+i.toString(2).padStart(9,'0').replaceAll('0','蓝').replaceAll('1','红'),rule)===1));
  assert.equal(stopNow.size,rule?2:1);
 }
 assert.equal(flash('蓝红红蓝',0),3);
});
test('insertion counts exactly the inversions and rejects an invalid gap',()=>{
 const s=init(6);insert(s,1);
 assert.equal(s.moves,0);assert.equal(s.at,1);
 for(let i=1;i<8;i++)insert(s,0);
 assert.equal(s.moves,28);
 for(let j=0;j<20;j++){
  const r=init(41);
  const inv=r.row.reduce((v,x,i)=>v+r.row.slice(0,i).filter(y=>y>x).length,0);
  for(let i=1;i<8;i++)insert(r,r.row.slice(0,i).filter(x=>x<r.row[i]).length);
  assert.deepEqual(r.row,s.row);assert.equal(r.moves,inv);
 }
});
test('merge writes once per item at each level even for already sorted runs',()=>{
 for(const n of [7,42])for(const ordered of [true,false]){
  const s=mergeStart(n,ordered),size=s.runs.length;
  merge(s,'take',s.runs[0][0]<s.runs[1][0]?1:0);assert.equal(s.count,0);
  merge(s,'pair');assert.equal(s.count,2);
  while(s.runs.length>1){const k=s.level;merge(s,'level');assert.equal(s.count,size*k)}
  assert.deepEqual(s.runs[0],ids(size).map(i=>i+1));
  assert.equal(s.count,n===7?64:24);
 }
});
test('any pivot before the 3-to-7 interval leaves both endpoints in one group',()=>{
 for(let i=3;i<=7;i++){
  const s=init(8);
  for(const p of [1,9,2,8]){partition(s,s.a.indexOf(p));assert.equal(s.result,undefined)}
  partition(s,s.a.indexOf(i));assert.equal(s.result,i);
  assert.equal(s.fixed.includes(2)&&s.fixed.includes(6),false);
 }
 const a=init(43);
 for(let i=1;i<=9;i++)partition(a,a.a.indexOf(i));
 assert.equal(a.count,45);assert.equal(new Set(a.fixed).size,10);
});
test('all five factorial swap choices map to different tickets, including no swaps',()=>{
 const leaves=new Set();
 function explore(s){if(s.k===1){leaves.add(s.a.join(''));return}for(const i of ids(s.k)){const next=structuredClone(s);ticket(next,i);explore(next)}}
 const s=init(9);explore(s);assert.equal(leaves.size,120);assert.ok(leaves.has(s.a.join('')));
});
test('arbitrary box pairings find both extremes with the correct comparison counts',()=>{
 for(const n of [11,45])for(let j=0;j<10;j++){
  const s=init(n);
  for(const k of ids(16))pairUp(s,(k*7+j)%16+(n===45?1:0),n);
  if(n===11){
   for(const group of ['a','b'])for(let i=1;i<8;i++)play(s,n,group);
   assert.equal(s.w[s.a[0]],1);assert.equal(s.w[s.b[0]],16);
  }else {assert.equal(s.w[s.low],1);assert.equal(s.w[s.high],17)}
  assert.equal(s.cost,n===11?22:24);
 }
});
test('registers can be overwritten in any order and produce both requested swaps',()=>{
 const x=init(2);play(x,2,'xorX');play(x,2,'xorY');assert.deepEqual([x.x,x.y],[9,5]);play(x,2,'xorX');assert.deepEqual([x.x,x.y],[12,5]);
 const v=init(38);for(const op of ['add','subY','subX'])play(v,38,op);assert.deepEqual([v.x,v.y],[3,2]);
 const y=init(17);for(const op of ['shift','shift','shift','minus'])play(y,17,op);assert.equal(y.v,7);
});
test('every candidate interval is nonempty, including all-negative days',()=>{
 for(const [n,expected] of [[15,9],[48,9],[62,-2]]){
  const a=days[n],values=[];
  for(const x of a.keys())for(const y of a.keys()){
   const r=bestDays(a,x,y);values.push(r.value);assert.equal(r.value,r.after-r.before);
  }
  assert.equal(Math.max(...values),expected);
 }
});
test('binary lookup cannot remove the target or re-count a rejected position',()=>{
 for(let i=0;i<15;i++){
  const s=init(37);s.target=s.a[i];
  for(let j=0;j<4&&!s.found;j++){
   const k=Math.floor((s.l+s.h)/2);probe(s,k);assert.equal(probe(s,k),false);assert.ok(s.l<=i&&s.h>=i);
  }
  assert.ok(s.found);
 }
});
test('for every choice of detector wires, any collision has identical readings',()=>{
 for(const mask of ids(1024)){
  const {count,clash}=wiring(mask);
  if(mask===1023){assert.equal(count,700);assert.equal(clash,null)}
  else{assert.ok(count<=512);assert.notEqual(clash[0],clash[1]);assert.equal(clash[0]&mask,clash[1]&mask)}
 }
 const s=init(50);for(const i of [0,3,6,8])play(s,50,'bit',i);assert.equal(s.value,329);
});
test('reservoir sampling preserves mass and equal probability without rounding',()=>{
 let p=[[1,1]];
 for(let i=2;i<=8;i++){p=replaceChance(p,1,i);assert.ok(p.every(([a,b])=>a===1&&b===i))}
 assert.deepEqual(replaceChance([[1,1]],1,1),[[0,1],[1,1]]);
});
test('fixed ends and changed grid spacing produce the expected update and instability',()=>{
 assert.deepEqual(heat([8,12,4],.25),[8,9,4]);
 for(const f of [1,2])for(const m of [1,2,4]){
  let a=init(58);play(a,58,'space',f);play(a,58,'time',m);play(a,58,'step');
  assert.equal(a.a[0],0);assert.equal(a.a.at(-1),0);assert.equal(a.a.some(x=>x<0),.3*f*f/m>.5);
 }
});
test('all registered algorithm scenes render their initial states',()=>{
 assert.equal(spec.length,28);
 for(const g of spec)assert.ok(g.render(g.init(g.n),g.n,{cat:()=>''}).body.length>0);
});

test('finishing either group first must leave the other comparisons playable',()=>{
 for(const key of ['a','b']){
  const s=init(11),other=key==='a'?'b':'a';
  play(s,11,'box',15);play(s,11,'pairs');
  assert.equal(s.used.length,16);assert.equal(s.cost,8);
  for(let j=7;j>0;j--)play(s,11,key,j);
  assert.equal(s.cost,15);assert.equal(s[other].length,8);
  assert.ok(game(11).render(s,11).body.includes('data-ap="'+other+':1"'));
  play(s,11,'finish');
  assert.equal(s.cost,22);assert.equal(s.w[s.a[0]],1);assert.equal(s.w[s.b[0]],16);
 }
});
