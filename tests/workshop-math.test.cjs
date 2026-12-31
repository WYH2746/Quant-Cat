'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const m=require('../workshop-math.js');
const close=(a,b)=>A.ok(Math.abs(a-b)<1e-9,a+' vs '+b);

test('each workshop renders in isolation and cold start has no invalid values',()=>{
 A.equal(new Set(m.registry.map(g=>g.n)).size,14);
 for(const {start,render,n} of m.registry){
  const a=start(n),b=start(n),first=render(a,n,{cat:()=>''});
  A.deepEqual(a,b);A.notEqual(a,b);
  A.doesNotMatch(JSON.stringify(first),/NaN|undefined|Infinity/);
 }
});
test('ice and pipe cross sections are squares and midpoint sums converge from above',()=>{
 for(const r of [2,3]){
  const exact=16*r**3/3;
  A.equal(m.section(r,r),0);A.equal(m.section(r,-r),0);A.equal(m.section(r,0),4*r*r);
  let prior=Infinity;
  for(let n=2;n<=64;n*=2){
   const estimate=m.layers(r,n);
   A.ok(estimate<prior&&estimate>exact);prior=estimate;
   close(estimate,exact+8*r**3/(3*n*n));
  }
 }
});
test('arbitrary snowplow cuts keep the true distance bracketed and shrink the band',()=>{
 const p=m.registry.find(g=>g.n===8),s=p.start();
 const d=12*Math.log(2);
 const old=s.cuts.slice();let width=7;
 for(const key of ['all','split1','split3','split1','all','all','all']){
  p.change(s,key,8);
  const [lo,hi]=m.snow(s.cuts);
  A.ok(lo<d&&d<hi&&hi-lo<width);width=hi-lo;
 }
 while(s.past.length)p.change(s,'undo',8);
 A.deepEqual(s.cuts,old);
});
test('two half-lives cool the disk by a factor of four, independent of the start time',()=>{
 for(const t of [0,1,4.5,7])close(4*m.cool(t+8*Math.LN2),m.cool(t));
 close(m.cool(8*Math.LN2),6);
});
test('velocity contributions, transformed area and endpoint counterexamples',()=>{
 const s={};m.velocity(s,3,-1);A.equal(4*s.x+6*s.y,6);
 const t={axis:0,axes:[]};m.axes(t,2,4);t.axis=1;m.axes(t,3,1);A.equal(m.area(t),-10);
 for(let b=-8;b<=8;b++){
  let min=Infinity;
  for(let x=-4;x<=4;x++)for(let y=-3;y<=3;y++)if(x||y)min=Math.min(min,m.loss(b,x,y));
  A.equal(Math.sign(min),Math.sign(6-Math.abs(b)));
 }
});
test('variance and correlation have two valid intersections and reject the zero vector',()=>{
 const good=[];
 for(let a=-10;a<=10;a++)for(let b=-10;b<=10;b++){
  const v=m.stats(a,b);
  if(v.variance===1&&v.rho===-.8)good.push([a,b]);
 }
 A.deepEqual(good,[[-8,-6],[-8,6]]);A.equal(m.stats(0,0).rho,null);
});
test('row operations do not change determinant, swapped zero pivot is usable',()=>{
 for(let k=0;k<=6;k++){
  const [a,b,c,d]=m.elimination(29,false,k);
  A.equal(a*d-b*c,4);
  A.equal(m.elimination(75,false,k)[2],1);
 }
 A.deepEqual(m.elimination(75,true,0),[1,0,0,1]);A.deepEqual(m.elimination(29,false,3),[2,3,0,2]);
 A.deepEqual(m.readings(2,3),[7,9]);A.deepEqual(m.wind(2,-4),[10,0]);
});
test('smaller Euler steps reach the real course more closely without reading it',()=>{
 let bound=1;
 for(const h of [1,.5,.25]){
  let p=[0,2];while(p[0]<4)p=m.sail(p,h);
  const e=Math.abs(p[1]-m.coast(4));A.ok(0<e&&e<bound);bound=e;
 }
});
test('root finders stop independently, bisection never uses point error',()=>{
 const s=m.initialRace();
 for(let i=0;i<3;i++)for(let n=0;n<40;n++)m.race(s,i);
 A.deepEqual(s.counts,[30,5,4]);
 for(let i=0;i<3;i++)A.ok(m.error(s,i)<1e-9);
 A.equal(m.error(s,0),2**-30);
});
