'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {registry,theft,dateKeep,shade,beam,wages,inventory,sameResult,scales,branches,hatAnswers,sectors,nearest,lit}=require('../logic-play.js');
const span=n=>Array.from({length:n},(_,i)=>i);
const sum=a=>a.reduce((t,x)=>t+x,0);
test('each logic activity is attached exactly once',()=>{
 assert.equal(registry.length,21);
 assert.equal(new Set(registry.map(v=>v[0])).size,21);
 for(const [k,name,play] of registry){
  assert.match(k,/^[12]-\d+$/);
  assert.equal(typeof play,'function');
  assert.ok(name);
 }
});
test('crown theft and passing distinguish a lone player from a longer queue',()=>{
 assert.match(theft(1,false),/没人抢/);
 assert.match(theft(3,false),/第二只猫/);
 for(let n=1;n<=17;n++)assert.match(theft(n,true),n%2?/戴到最后/:/木偶/);
});
test('the three statements eliminate months, then days, then months',()=>{
 const a=dateKeep(span(9),0),b=dateKeep(a,1),c=dateKeep(b,2);
 assert.deepEqual(a,[0,1,2,3,4]);
 assert.deepEqual(b,[1,2,4]);
 assert.deepEqual(c,[4]);
});
test('all possible beam orientations use equal color counts, including across layers',()=>{
 for(const n of [4,6]){
  const count=n===4?2:4,space=span(n**3),colors=space.filter(i=>n===6||i!==0&&i!==15).map(i=>shade(i,n));
  assert.deepEqual([colors.length-sum(colors),sum(colors)],n===4?[30,32]:[112,104]);
  let legal=0;
  for(const i of space)for(const j of space){
   const cells=beam(i,j,n);
   if(!cells.length)continue;
   legal++;
   assert.equal(cells.length,count);assert.equal(cells[0],i);assert.equal(cells.at(-1),j);
   assert.equal(sum(cells.map(x=>shade(x,n))),count/2);
  }
  assert.equal(legal,2*3*n*n*(n-count+1));
  assert.equal(beam(n-1,n,n).length,0);
  assert.deepEqual(beam(0,(count-1)*n*n,n),span(count).map(i=>i*n*n));
 }
});
test('changing an outgoing number transfers income but leaves the total unchanged',()=>{
 for(let j=0;j<5;j++)for(let n=-5;n<=5;n++){
  const sent=span(5).map(i=>i===j?n:i);
  const fixed=wages(sent,-1);
  assert.equal(sum(fixed.pay),105);
  assert.deepEqual(fixed.out,[11,29,17,33,15]);
  const ordinary=wages(sent,0);
  assert.equal(sum(ordinary.out),sum(ordinary.pay));
 }
 for(const k of [1,2,3]){
  const s=wages([1,2,3,4,5],k);
  assert.notEqual(sum(s.out),sum(s.pay));
 }
});
test('missing numbers can collide for every alternative to sum and sum of squares',()=>{
 assert.deepEqual(inventory([4,9])[0],[65,553]);
 for(let i=1;i<=11;i++)for(let j=i+1;j<=12;j++)assert.deepEqual(sameResult([i,j],0),[[i,j]]);
 for(const k of [1,2,3])assert.ok(sameResult([4,9],k).length>1);
});
test('two independent scale comparisons support only three hypotheses',()=>{
 const found=[];
 for(const letter of 'ABCDEFGHIJKL')for(const d of [-1,1])if(scales(letter,d).every(x=>x===1))found.push([letter,d]);
 assert.deepEqual(found,[['A',1],['B',1],['F',-1]]);
});
test('the largest feasible branch budget fits with 39 but not 40 pearls',()=>{
 const feasible=[];
 for(let n=3;n<=60;n++)for(let k=1;2*k<=n;k++){
  const tests=branches(n,k);assert.equal(sum(tests),2*n);
  if(Math.max(...tests)<=27)feasible.push([n,k]);
 }
 assert.deepEqual(feasible.at(-1),[39,13]);
});
test('simultaneous guesses work for all four- and five-color assignments',()=>{
 for(const m of [4,5]){
  for(let code=0;code<m**m;code++){
   const hats=span(m).map(i=>Math.floor(code/m**i)%m);
   const hits=hatAnswers(hats,m,0,null).flatMap((v,i)=>hats[i]===v?[i]:[]);
   assert.deepEqual(hits,[sum(hats)%m]);
  }
 }
});
test('the sequential signal works for all binary patterns and ternary examples',()=>{
 for(const m of [2,3]){
  for(let j=0;j<4096;j++){
   const hats=span(m===2?12:15).map(i=>Math.floor((m===2?j:j*3251)/m**i)%m);
   const signal=sum(hats.slice(1))%m;
   assert.deepEqual(hatAnswers(hats,m,0,signal).slice(1),hats.slice(1));
   const wrong=hatAnswers(hats,m,0,(signal+1)%m);
   assert.notEqual(wrong[1],hats[1]);
   if(m===2)assert.deepEqual(wrong.slice(2),hats.slice(2));
  }
 }
});
test('parallel clock cuts, closest pair and spotlight radius respect boundaries',()=>{
 const parts=sectors(-.48);
 assert.deepEqual(parts,[[1,2,11,12],[3,4,9,10],[5,6,7,8]]);
 assert.deepEqual(parts.map(sum),[26,26,26]);
 for(const v of [-.84,0,.4])assert.notDeepEqual(sectors(v).map(sum),[26,26,26]);
 assert.ok(Math.abs(nearest([[0,0],[0,6],[6,0],[6,6],[3,3]]).dist-3*Math.SQRT2)<1e-8);
 assert.equal(nearest([[2,2],[2,2]]).dist,0);
 assert.ok(lit([0,0],[1,1]));assert.ok(lit([1.43,0],[0,0]));
 assert.ok(!lit([1.44,0],[0,0]));
});
