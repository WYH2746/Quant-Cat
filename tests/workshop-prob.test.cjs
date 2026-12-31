'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const registered=new Set();
global.window={CatGames:{register(id){assert.ok(!registered.has(id));registered.add(id)}}};
const {hands,countsByPattern,thirdLight,gaps,branches,shellBalance,emptyCount,reflection}=require('../workshop-prob.js');
delete global.window;
const sum=x=>x.reduce((a,b)=>a+b,0);
test('20 new manipulatives are independent, and card counts use actual physical cards',()=>{
 assert.equal(registered.size,20);
 for(const [id,good,total] of [['4-6',54,495],['4-7',36,792],['4-8',24,792],['4-53',324,792]]){
  const freq=countsByPattern(id);
  assert.equal(sum(Object.values(freq)),total);
  assert.equal(freq[hands[id][1].join('＋')],good);
 }
});
test('shell colours remaining after the final red match the two inclusion-exclusion results',()=>{
 for(const [start,want,total] of [[[1,2,3],35,60],[[3,4,5],12375,27720]]){
  let good=0,n=0;
  function visit(row){
   if(row.length===sum(startCopy)){
    const out=shellBalance(row);
    good+=Number(out.blue>0&&out.white>0);n++;
    return;
   }
   for(const [i,count] of start.entries())if(count){
    start[i]--;visit([...row,i]);start[i]++;
   }
  }
  const startCopy=start.slice();
  visit([]);assert.equal(n,total);assert.equal(good,want);
 }
});
test('placing three gold cards creates four exchangeable gaps and the correct stopping count',()=>{
 const totals=[0,0,0,0];
 let count=0;
 for(let i=0;i<10;i++)for(let j=i+1;j<11;j++)for(let k=j+1;k<12;k++){
  const a=gaps([j,k,i]);assert.equal(sum(a),9);assert.equal(a[0],i);
  a.forEach((v,index)=>totals[index]+=v);count++;
 }
 assert.equal(count,220);assert.deepEqual(totals,[495,495,495,495]);assert.equal(totals[0]/count+1,13/4);
});
test('all paths through five trials and all assignments of six fish agree with the lesson',()=>{
 let success=0,empty=0;
 for(let i=0;i<32;i++)success+=Number(thirdLight([...i.toString(2).padStart(5,'0')].map(Number))===5);
 for(let i=0;i<4096;i++)empty+=emptyCount([...i.toString(4).padStart(6,'0')].map(Number));
 assert.equal(success,6);assert.equal(empty,4*3**6);
});
test('on every short path only the centred square works among the four meters, and the stopped meter freezes',()=>{
 const drift=new Set();
 function walk(p){
  const t=p.at(-1);
  for(let d=0;d<4;d++){
   const {avg,now}=branches(p,'5-10',d);
   if(avg!==now)drift.add(d);
  }
  const frozen=branches(p,'5-61');assert.equal(frozen.avg,frozen.now);
  if(p.includes(1))assert.equal(frozen.now,1);
  assert.equal(branches(p,'5-60').avg,t+.5);
  if(p.length<=7){walk([...p,t-1]);walk([...p,t+1])}
 }
 walk([0]);assert.deepEqual([...drift],[0,2,3]);
});
test('reflect at the first touch including crossings located strictly between two samples',()=>{
 assert.equal(reflection([0,0,1,1,0]),null);
 assert.equal(reflection([0,0,1,1,2]),null);
 assert.deepEqual(reflection([0,1,3,0,1]),[[1.5,2],[2,1],[3,4],[4,3]]);
 assert.deepEqual(reflection([0,1,1,0,4]),[[3.5,2],[4,0]]);
 assert.deepEqual(reflection([0,1,2,0,1]).at(-1),[4,3]);
});
