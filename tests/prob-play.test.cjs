'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {queueChance,patternValid,mirrorCrabs,settle,inside,bestCover,ropeState,slices,qualifications,lampOdds,match,borders,paint,route,fillCounts,fillFuel,splitMatch,combos,pairRound}=require('../prob-play.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' should equal '+b);
const range=n=>Array.from({length:n},(_,i)=>i);
test('free seat choices and subsequent passengers yield exactly even odds',()=>{
 const resolve=(history,mass=1)=>{
  const {cat,seats}=settle(12,history);
  if(cat===12)return seats[11]===11?mass:0;
  const choices=range(12).filter(i=>seats[i]==null);
  return choices.reduce((sum,i)=>sum+resolve([...history,i],mass/choices.length),0);
 };
 near(resolve([]),.5);
 assert.equal(settle(12,[4,8]).cat,8);
 assert.equal(settle(12,[4,8,0]).seats[11],11);
});
test('knots count closed connected components under every pairing',()=>{
 let total=0,ways=0;
 function tie(pairs){
  const {used,loops}=ropeState(pairs),free=range(6).filter(i=>!used.has(i));
  if(!free.length){ways++;total+=loops;return}
  for(const b of free.slice(1))tie([...pairs,[free[0],b]]);
 }
 tie([]);assert.equal(ways,15);assert.equal(total,23);
 assert.equal(ropeState([[0,3],[0,1]]),null);
 assert.equal(ropeState([[0,2],[1,3],[4,5]]).loops,2);
});
test('net wraps around and triangle needs all strict inequalities',()=>{
 assert.ok(inside(25,350,35));assert.ok(!inside(26,350,35));
 assert.equal(bestCover([350,20,25,99],110),4);
 assert.equal(bestCover([0,90,180,270],179),2);
 assert.ok(!slices(50,80).valid);assert.ok(!slices(50,50).valid);
 assert.deepEqual(slices(70,29),{pieces:[29,41,30],valid:true});
});
test('minimum assignment by complement of each short team',()=>{
 for(const [n,k,load] of [[5,3,6],[7,4,20]]){
  const skills=combos(n,k-1).map(group=>range(n).filter(i=>!group.includes(i)));
  const s=qualifications(n,k,skills);
  assert.deepEqual(s.failed,[]);assert.deepEqual(s.uncovered,[]);
  assert.ok(s.loads.every(v=>v===load));
  assert.equal(qualifications(n,k,skills.slice(1)).uncovered.length,1);
  assert.ok(qualifications(n,k,[[]]).failed.length>0);
 }
});
test('fair pair rule ignores the bias and refuses endless restarts',()=>{
 for(const p of [.01,.2,.5,.91])near(lampOdds([0,1,2,0],p),.5);
 assert.equal(lampOdds([0,0,0,0],.5),null);
 assert.notEqual(lampOdds([1,0,0,2],.25),.5);
});
test('every queue position has the right first-repeat probability',()=>{
 const p=range(11).map(i=>queueChance(i+1));
 near(p.reduce((a,b)=>a+b),1);
 assert.equal(p[0],0);assert.equal(p[1],.1);
 assert.equal(p.indexOf(Math.max(...p))+1,4);
});
test('distinct valid lamp arrangements match direct enumeration',()=>{
 const count=(key,size,base)=>range(base**size).filter(n=>patternValid(key,Array.from(n.toString(base).padStart(size,'0'),Number))).length;
 assert.equal(count('4-30',9,2),27);
 assert.equal(count('4-87',6,3),60);
 assert.equal(count('4-88',5,3),80);
});
test('mirroring changes both extremes and is reversible',()=>{
 const xs=[5,1,18,90,32],ys=mirrorCrabs(xs);
 assert.equal(Math.min(...ys),100-Math.max(...xs));
 assert.equal(Math.max(...ys),100-Math.min(...xs));
 assert.deepEqual(mirrorCrabs(ys),xs);
});
test('lights retain overlaps and identify all surviving suffixes',()=>{
 assert.equal(match('红蓝红蓝','蓝红蓝红红'),1);
 assert.equal(match('红蓝蓝','红红蓝'),2);
 assert.equal(match('绿绿绿','绿绿红'),0);
 assert.deepEqual(borders('红红蓝蓝蓝红红'),[1,2,7]);
});
test('buoy copy uses the ordered pair, not a swap',()=>{
 const src=[0,1,2];
 assert.deepEqual(paint(src,0,2),[2,1,2]);
 assert.deepEqual(paint(src,2,0),[0,1,0]);
 assert.deepEqual(src,[0,1,2]);assert.equal(paint(src,0,0),null);
});
test('reflection has the right endpoints for all 70 bridges',()=>{
 let fails=0,zero=0;
 for(const up of combos(8,4)){
  const shifts=range(8).map(i=>up.includes(i)?1:-1);
  const a=route(shifts,'ticket'),b=route(shifts,'ice'),c=route(shifts,'tide');
  if(a.hit>=0){fails++;assert.equal(a.reflected.at(-1),2);assert.equal(b.reflected.at(-1),-2)}
  if(c.hit>=0){zero++;assert.equal(c.reflected[0],-2);assert.equal(c.reflected.at(-1),2)}
 }
 assert.equal(fails,56);assert.equal(zero,28);
});
test('ordered arrivals have the urn-model weights',()=>{
 for(const east of combos(4,2))near(fillCounts(range(4).map(i=>+east.includes(i))).chances,1/30);
 assert.equal(fillCounts([0,0,1]).east,3);
 near(fillCounts([0,0,0]).chances,.25);
});
test('invalid trades cannot oversell, overfill or borrow',()=>{
 assert.equal(fillFuel(4,2,2,2),null);
 assert.equal(fillFuel(20,1,2,-2),null);
 assert.equal(fillFuel(20,4,2,2),null);
 assert.deepEqual(fillFuel(10,3,3,-2),{money:15,stock:1});
 assert.deepEqual(fillFuel(10,3,3,0),{money:10,stock:3});
});
test('match support has equal and opposite payoffs and stops at the title',()=>{
 const s={money:32,wins:2,losses:2};
 const a=splitMatch(s,16,true),b=splitMatch(s,16,false);
 assert.equal(a.money,48);assert.equal(b.money,16);
 assert.equal(splitMatch(s,33,true),null);
 const end=splitMatch(a,16,true);assert.equal(end.money,64);
 assert.equal(splitMatch(end,0,false),null);
});
test('a race excludes double entries and selects the stronger boat',()=>{
 assert.deepEqual(pairRound([0,1,2,3],[[2,0]]),{waiting:[1,3],winners:[0]});
 assert.equal(pairRound([0,1,2,3],[[0,1],[1,2]]),null);
});
test('the fixed draw admits four final-meeting positions out of seven for boat two',()=>{
 const {halfChampions}=require('../prob-play.js');
 let finals=0;
 for(let slot=1;slot<8;slot++){
  const boats=[1,3,4,5,6,7,8];boats.splice(slot,0,2);
  const [top,bottom]=halfChampions(boats);
  assert.equal(top,1);if(bottom===2)finals++;
 }
 assert.equal(finals,4);
});
test('the two tetrahedral dice give one eight, four fives and eleven resets',()=>{
 const {diceOutcome}=require('../prob-play.js');
 const counts=[0,0,0];
 for(let a=1;a<=4;a++)for(let b=1;b<=4;b++)counts[diceOutcome(a,b)]++;
 assert.deepEqual(counts,[1,4,11]);
});
test('conditioning excludes blue finishes and distinguishes a first-round hold',()=>{
 const {conditionedRed}=require('../prob-play.js');
 // First game gains four reds. Second game holds first, then gains four.
 // The third loses both reds and cannot enter the denominator.
 const sequence=[0,0,0,0, .75,0,0,0,0, .35,.2];
 const rng=()=>{assert.ok(sequence.length);return sequence.shift()};
 assert.deepEqual(conditionedRed(3,rng),{allRed:2,firstThree:1});
 assert.equal(sequence.length,0);
});
test('new trials start at the original position and preserve overlapping prefixes',()=>{
 const {trials,lightMean}=require('../prob-play.js');
 const rng=values=>()=>{assert.ok(values.length);return values.shift()};
 assert.deepEqual(trials(1,3,3,4,2,rng([0,0,.9])),{high:1,mean:1.5});
 assert.equal(lightMean('红蓝红',1,rng([0,.6,.7,0,.8,0])),6);
 assert.equal(lightMean('红蓝蓝',1,rng([0,.8,0,.6,.6])),5);
});
test('dragging crabs to the same starting point preserves their chosen directions',()=>{
 const {positions}=require('../pier-games.js');
 const config=[{x:2,d:1},{x:2,d:-1},{x:5,d:1},{x:7,d:-1}];
 const read=t=>positions(config,t).sort((a,b)=>a.id-b.id);
 assert.deepEqual(read(0).map(c=>c.d),[1,-1,1,-1]);
 assert.deepEqual(read(.5).map(c=>c.x),[2.5,1.5,5.5,6.5]);
});
