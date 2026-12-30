'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const m=require('../math-play.js');
const close=(x,y,eps=1e-9)=>assert.ok(Math.abs(x-y)<eps,x+' vs '+y);
test('Newton steps allow alternative seeds, detect horizontal tangents and the two-cycle',()=>{
 close(m.stepRoot('3-15',2,[3]),8/3);
 assert.equal(m.stepRoot('3-15',2,[0]),null);
 let a=[4];for(let i=0;i<2;i++)a=m.findNext('3-41',2,a);
 assert.equal(a[2].toFixed(3),'4.123');
 let path=[0];for(let i=0;i<7;i++)path=m.findNext('3-65',2,path);
 assert.deepEqual(path,[0,1,0,1,0,1,0,1]);
 let alternate=[-2];for(let i=0;i<8;i++)alternate=m.findNext('3-65',2,alternate);
 close(alternate.at(-1),-1.7692923542386314);
});
test('bisection, secant and tangent methods maintain independent trajectories',()=>{
 const seeds=[[2,3],[2,3],[2]],first=[2.5,2.2,2.25];
 for(let i=0;i<3;i++){
  let a=seeds[i];close(m.stepRoot('3-42',i,a),first[i]);
  for(let j=0;j<12;j++)a=m.findNext('3-42',i,a);
  close(a.at(-1),Math.sqrt(5),.001);
  if(!i)assert.ok(a[0]**2<5&&a[1]**2>5);
 }
});
test('bisection stops at display precision and never repeats the same bracket',()=>{
 let range=[2,3],count=0;
 while(m.stepRoot('3-42',0,range)!==null){
  const previous=range;range=m.findNext('3-42',0,range);
  assert.notDeepEqual(range,previous);
  assert.ok(++count<30);
 }
 assert.ok(range[1]-range[0]<1e-6);
 assert.ok(range[0]**2<5&&range[1]**2>5);
 assert.equal(m.findNext('3-42',0,range),range);
});
test('the closest point on each ray has an orthogonal residual',()=>{
 for(const [k,x,p,d] of [['3-21',1,[1,2],Math.sqrt(20)],['3-24',4,[2.4,3.2],3]]){
  const r=m.project(k,x);close(r.dot,0);close(r.length,d);assert.deepEqual(r.p,p);
  assert.ok(m.project(k,x-.1).length>d&&m.project(k,x+.1).length>d);
  assert.ok(m.project(k,x-.1).dot>0&&m.project(k,x+.1).dot<0);
 }
});
test('matrix movements distinguish a repeated eigenvalue from two independent directions',()=>{
 let v=[1,-1];for(let j=0;j<3;j++)v=m.mapVector('3-26',...v);
 assert.deepEqual(v,[8,-8]);
 assert.deepEqual(m.mapVector('3-54',1,-1),[1,-1]);assert.deepEqual(m.mapVector('3-54',1,1),[5,5]);
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
  const [a,b]=m.mapVector('3-71',i,j,true);assert.equal(i*b-j*a===0,j===0);
  assert.deepEqual(m.mapVector('3-71',i,j),[2*i,2*j]);
 }
 assert.deepEqual(m.mapVector('3-72',1,1),[5,5]);assert.deepEqual(m.mapVector('3-72',1,-1),[3,-3]);
});
test('least squares, rational anchor positions and minimum-variance splits can all reach the exact optimum',()=>{
 assert.equal(m.fraction(26,14),'13/7');
 for(let k=0;k<=35;k++)assert.ok(m.loss(k/14)>=m.loss(13/7));
 for(let x=-21;x<=56;x++)for(let y=-7;y<=35;y++){
  const a=m.anchor(x/7,y/7);close(2*a.x+3*a.y+6*a.z,35);
  assert.ok(a.length>=5-1e-9);assert.equal(Math.abs(a.length-5)<1e-9,x===10&&y===15);
 }
 for(const [key,size,opt] of [['6-29',20,16],['6-68',14,11]]){
  for(let j=0;j<=size;j++)assert.ok(m.variance(key,j/size)>=m.variance(key,opt/size));
 }
});
test('rotating the residual vectors attains both feasible correlation limits',()=>{
 for(const [key,l,h] of [['3-50',-.28,1],['3-55',0,.96]]){
  const values=Array.from({length:360},(_,j)=>m.signal(key,j).corr);
  close(Math.min(...values),l);close(Math.max(...values),h);
 }
});
test('all available buy and sell combinations are checked over the whole payoff curve',()=>{
 for(const [key,x,y] of [['6-4',-3,2],['6-44',-5,3],['6-64',1,1],['6-79',-1,1],['6-80',-2,0]]){
  assert.ok(m.checkPlan(key,x,y).good,key);assert.equal(m.checkPlan(key,0,0).good,false);
  for(let a=-9;a<=9;a++)for(let b=-9;b<=9;b++){
   const p=m.checkPlan(key,a,b);
   const all=Array.from({length:121},(_,i)=>i).every(s=>p.goal?p.pay(s)===p.goal(s):p.pay(s)>=0);
   const valid=all&&(p.goal?true:key==='6-4'?p.initial>0:p.initial===0&&p.pay(12)>0);
   assert.equal(p.good,valid,key+' '+a+' '+b);
  }
 }
});
test('replication bounds use both strike breakpoints and the appropriate discount factor',()=>{
 for(const [key,stock,target] of [['6-23',false,11.4],['6-63',false,9],['6-63',true,6]]){
  const p=m.cover(key,stock,target);close(p.gap,0);
  for(let s=0;s<=100;s+=.1)assert.ok(p.pay(s)<=p.available(s)+1e-9);
  assert.ok(m.cover(key,stock,target-.1).gap>0);
 }
});
test('exercise choices can be suboptimal and strict digital payout excludes the boundary',()=>{
 assert.equal(m.exercise('6-24',39,false,true).left,4);
 assert.equal(m.exercise('6-24',39,false,false).miss,11);
 assert.deepEqual(m.exercise('6-26',50,true,false),{left:.5,right:0,miss:0});
 assert.equal(m.exercise('6-26',50.1,true,false).right,1);
 for(let s=0;s<=100;s++){
  const e=m.exercise('6-78',s,false,s<50);assert.equal(e.left,Math.min(s,50));assert.equal(e.right,Math.max(s,50));
  assert.equal(e.miss,0);
 }
});
test('hedging keeps trading volume separate from final inventory and gamma changes only with options',()=>{
 assert.deepEqual(m.hedge('6-14',0,17),{delta:0,shares:-38});
 assert.deepEqual(m.hedge('6-77',-30,-15),{delta:0,gamma:0});
 assert.deepEqual(m.hedge('6-77',0,-30),{delta:0,gamma:6});
});
test('reserve probabilities distinguish individual ships and aggregate losses',()=>{
 for(const [key,both,t] of [['6-30',false,5],['6-31',false,0],['6-31',true,10]]){
  const rows=m.exposure(key,both),total=n=>rows.reduce((a,[loss,p])=>a+(loss<=n?p:0),0);
  close(total(100),100);assert.ok(total(t)>=95&&total(t-1)<95);
 }
});
test('a barrier equal to any close knocks the first option out even after the price drops',()=>{
 assert.deepEqual(m.closing([50,70,60]),{mean:60,alive:false,barrier:0,asian:5});
 assert.equal(m.closing([50,65,60]).barrier,0);
 assert.equal(m.closing([50,64,60]).barrier,5);
});
