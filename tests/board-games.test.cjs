'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {cross,start,times}=require('../bridge-game.js');
const {positions,finish}=require('../pier-games.js');
const {optimal,votes,dark,visit,standings}=require('../crew-games.js');

test('lamp travels with one or two cats, never with an absent or duplicated cat',()=>{
 const s=start();
 for(const group of [[],[1,1],[2,1,3],[-1],[0,4],[1.5],['1']])assert.equal(cross(s,group),null);
 const r=cross(s,[2,3]);
 assert.deepEqual(s,start());
 assert.deepEqual(r.positions,[0,0,1,1]);
 assert.equal(r.time,12);
 assert.equal(cross(r,[0,1]),null);
 assert.equal(cross(r,[3,1]),null);
 assert.equal(cross(r,[3]).time,24);
 assert.deepEqual(cross(r,[3,2]).positions,start().positions);
 const end=[[0,2],[0],[0,3],[0],[0,1]].reduce(cross,start());
 assert.equal(end.time,25);
 assert.ok(end.positions.every(Boolean));
 assert.equal(cross(end,[3]),null);
});

test('all legal crossings are possible and the shortest route is 22 minutes',()=>{
 const pending=[start()],seen=new Set(),moves=Array.from({length:15},(_,m)=>times.map((_,i)=>i).filter(i=>(m+1)&(1<<i)));
 let best=Infinity;
 while(pending.length){
  pending.sort((a,b)=>b.time-a.time);
  const s=pending.pop(),key=s.positions.join('')+s.side;
  if(seen.has(key))continue;
  seen.add(key);
  if(s.positions.every(Boolean)){best=Math.min(best,s.time);continue}
  for(const ids of moves){
   const next=cross(s,ids);
   const valid=ids.length<=2&&ids.every(i=>s.positions[i]===s.side);
   assert.equal(!!next,valid);
   if(!next)continue;
   assert.equal(next.side,1-s.side);assert.equal(next.time,s.time+Math.max(...ids.map(i=>times[i])));
   assert.deepEqual(next.positions,s.positions.map((v,i)=>ids.includes(i)?1-v:v));
   pending.push(next);
  }
 }
 assert.equal(best,22);
 // 15 states with the lamp on the right. On the left, 4 states with just
 // one cat require returning after the winning crossing and are terminally blocked.
 assert.equal(seen.size,15+(15-4));
});

test('collisions reverse directions while colors keep their ordering, including simultaneous hits',()=>{
 const s=[{x:6.5,d:-1},{x:1,d:1},{x:3,d:-1},{x:4.5,d:1}];
 assert.deepEqual(positions(s,0).map(r=>r.id),[1,2,3,0]);
 assert.deepEqual(positions(s,1).map(r=>[r.x,r.d]),[[2,-1],[2,1],[5.5,-1],[5.5,1]]);
 assert.deepEqual(positions(s,1.25).map(r=>r.x),[1.75,2.25,5.25,5.75]);
 assert.equal(finish(s),7);
 assert.equal(positions(s,6.99).filter(c=>!c.off).length,1);
 assert.ok(positions(s,7).every(c=>c.off));
});
test('no crab re-enters after leaving and changing a direction changes the clock',()=>{
 const s=[.5,1.5,4,7.5].map(x=>({x,d:-1}));
 assert.equal(finish(s),7.5);s[3].d=1;assert.equal(finish(s),4);
 for(let t=0;t<=4;t+=.125){
  const v=positions(s,t);assert.equal(v.filter(c=>!c.off).length,[.5,.5,1.5,4].filter(x=>t<x).length);
 }
});
test('strictly better offers and half the votes suffice, even for a replacement captain',()=>{
 assert.deepEqual(optimal(5,30),[28,0,1,0,1]);
 assert.deepEqual(optimal(5,40),[38,0,1,0,1]);
 assert.deepEqual(votes([38,1,0,1,0]).yes,[true,false,false,false,false]);
 assert.equal(votes(optimal(11,60)).n,6);
 assert.equal(optimal(11,60)[0],55);
 for(let n=2;n<=11;n++){
  const r=optimal(n,60);
  assert.equal(r.reduce((a,b)=>a+b),60);assert.equal(votes(r).n,Math.ceil(n/2));
 }
});
test('repeat visits, missed lights and a false count under an incorrect rule',()=>{
 let s=dark(8);
 for(const i of [1,2,1,0,1,0])s=visit(s,i,0);
 assert.equal(s.count,1);assert.equal(s.signals[2],0);
 for(let i=2;i<8;i++)s=visit(visit(s,i,0),0,0);
 assert.equal(s.count,7);assert.ok(s.visits.every(Boolean));
 let bad=dark(10);
 for(let j=0;j<9;j++)bad=visit(visit(bad,1,1),0,1);
 assert.equal(bad.count,9);assert.equal(bad.visits.filter(Boolean).length,2);
 const missed=[1,2,0,2].reduce((s,i)=>visit(s,i,2),dark(10));
 assert.equal(missed.signals[2],0);
});
test('qualifying results remove only boats with at least three proven faster rivals',()=>{
 const races=[[0,1,2,3],[4,5,6,7],[8,9,10,11],[12,13,14,15],[0,4,8,12]];
 const table=standings(16,races);
 assert.deepEqual(table.candidates,[0,1,2,4,5,8]);assert.equal(table.winners,null);
 assert.deepEqual(standings(16,races.slice().reverse()).candidates,table.candidates);
});
test('25 boats in any order can be ranked with the five heats and two finals strategy',()=>{
 for(let j=1;j<25;j++){
  const all=Array.from({length:25},(_,i)=>i).sort((a,b)=>(a*j%29)-(b*j%29));
  const rank=ids=>ids.sort((a,b)=>all.indexOf(a)-all.indexOf(b));
  const races=Array.from({length:5},(_,i)=>rank(Array.from({length:5},(_,k)=>i*5+k)));
  const leaders=rank(races.map(group=>group[0]));
  races.push(leaders);
  const before=standings(25,races);assert.equal(before.candidates.length,6);
  assert.equal(before.winners,null);
  races.push(rank(before.candidates.filter(b=>b!==leaders[0])));
  assert.deepEqual(standings(25,races).winners,all.slice(0,3));
 }
});
