'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const games=new Map();
const CatGames={register(id,_label,play){assert.ok(!games.has(id));games.set(id,play)}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../workshop-fin.js'),'utf8'),{window:{CatGames}});
function board(no){
 const root={classList:{add(){}}};
 games.get('6-'+no)(root,{}, {cat:()=>''});
 function press(id){
  assert.ok(root.innerHTML.includes('data-wf="'+id+'"'),'6-'+no+' missing '+id);
  root.onclick({detail:1,target:{closest:()=>({dataset:{wf:id}})}});
  assert.doesNotMatch(root.innerHTML,/NaN|undefined|Infinity/);
 }
 return {press,get html(){return root.innerHTML},cells:()=>[...root.innerHTML.matchAll(/<strong>([^<]+)<\/strong>/g)].map(m=>Number(m[1].replace('−','-').replace('＋','')))};
}
test('a put quote must match the prepaid strike and stock across every tested terminal price',()=>{
 const b=board(2);
 for(let quote=3;quote>=0;quote--)if(quote!==3)b.press('quote:'+quote);
 for(let q=0;q<=12;q++){
  if(q)b.press('quote:'+q);
  for(const x of [30,40,50,60,70]){
   b.press('x:'+x);
   assert.equal(b.html.includes('今天两边也同价'),q===5);
   assert.ok(b.html.includes('到期都值 '+Math.max(50,x)+' 币'));
  }
 }
});
test('every attainable stock fraction is sold on the first crossing, with undo and no second sale',()=>{
 for(const [n,a,den,owed] of [[10,1,6,5],[76,2,10,6]])for(let count=0;count<=den;count++){
  const b=board(n);
  for(let j=1;j<=count;j++)b.press('shares:'+j);
  for(let j=0;j<3;j++)b.press('move:'+4*a);
  assert.ok(b.html.includes('首次碰线卖得 '+(15*a*count/den)+' 币'));
  assert.equal(b.html.includes('正好够付'),count*15*a===owed*den);
  assert.doesNotMatch(b.html,/data-wf="move/);
  b.press('undo');b.press('miss');
  assert.match(b.html,/合约也不用付钱/);
 }
});
test('first-order duration exposure has a sign and is neutral only at the right ratio',()=>{
 const b=board(87);
 for(let i=0;i>=-5;i--)b.press('a:'+i);
 for(let j=-1;j>=-5;j--)b.press('b:'+j);
 for(let a=-5;a<=5;a++){
  if(a!==-5)b.press('a:'+a);
  for(let x=-5;x<=5;x++){
   const k=(a+5)%2?-x:x;
   if(x!==-5)b.press('b:'+k);
   const values=b.cells();
   assert.ok(Math.abs(values.at(-1)+(5*a+2*k)/10)<1e-10);
   assert.equal(b.html.includes('风险正好抵消'),!!a&&5*a+2*k===0);
  }
 }
});
test('inverse coupon is matched even when the next floating reset exceeds 16 percent',()=>{
 const b=board(70);b.press('a:1');
 assert.match(b.html,/这一档配平/);
 b.press('a:2');b.press('b:-1');
 for(const r of [6,4,2,0,2,4,6,8,10,12,14,16,18,20]){
  b.press('resetRate:'+r);
  const rows=[...b.html.matchAll(/<b>([^<]+)<\/b>/g)].map(m=>Number(m[1].replace('−','-')));
  assert.deepEqual(rows,[4,8-r/2,100,4,8-r/2,100]);
  assert.match(b.html,/1.405 年/);
 }
});
