'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),test=require('node:test'),assert=require('node:assert/strict');
const {specs,fold,coinRun,inside,drop,setWindow,heatStep,heatStart,fives,raise,degrees,handshake}=require('../workshop-logic.js');
test('all controllers, including the new boards, target a unique real question',()=>{
 const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
 const page=read('index.html'),seq={},questions=JSON.parse(page.split('<script id="bank" type="application/json">')[1].split('</script>')[0]);
 const ids=new Set(questions.map(q=>q.ch+'-'+(seq[q.ch]=(seq[q.ch]||0)+1)));
 const context=vm.createContext({});context.window=context;
 for(const tag of page.matchAll(/<script src="([^"]+\.js)"><\/script>/g)){
  const file=tag[1];
  if(file==='games.js'||/^(more-.*|workshop-.*|.*-play|.*-games|bridge-game)\.js$/.test(file))vm.runInContext(read(file),context,{filename:file});
 }
 const registered=context.CatGames.keys();
 assert.equal(registered.length,410);assert.equal(new Set(registered).size,410);
 for(const k of registered)assert.ok(ids.has(k),k+' has a controller but no question');
});
test('extracting five factors, including extras in 25 and 125',()=>{
 const n=Array.from({length:137},(_,i)=>i+1);
 assert.equal(n.reduce((z,i)=>z+fives(i),0),33);assert.equal(fives(125),3);
 const game=specs['2-8'],s=game.init();
 for(let i=26;i>=0;i--)for(let j=0;j<3;j++)game.change(s,'factor',i);
 assert.equal(s.extra.reduce((a,b)=>a+b),6);
});
test('two tower bases have different limiting behavior',()=>{
 const x=1.5**(2/3);
 let v=x,w=2.25;
 for(let i=0;i<25;i++){v=raise(x,v);w=raise(2.25,w)}
 assert.ok(Math.abs(v-1.5)<1e-8);assert.equal(w,1e6);
});
test('all 1024 possible six-cat handshake graphs retain a repeated degree',()=>{
 const edges=[];for(let a=1;a<=5;a++)for(let b=1;b<a;b++)edges.push(handshake(a,b));
 for(let mask=0;mask<1024;mask++){
  const picked=edges.filter((_,i)=>(mask>>i)&1),d=degrees(picked);
  assert.equal(d[0],5);assert.equal(d.reduce((a,b)=>a+b),2*(5+picked.length));
  assert.ok(new Set(d).size<6);
 }
});
test('ice layers can be removed independently and the order of removal does not matter',()=>{
 const game=specs['2-54'],s=game.init();
 for(const n of [1,4,2,3])game.change(s,'layer',n);
 assert.deepEqual(s.layers,[]);
 for(const n of [3,5,2,4,6,1])game.change(s,'layer',n);
 assert.match(game.view(s)[0],/共 91 块/);
});
test('quote windows retain their width at both ends and Horner updates are ordered',()=>{
 const s=specs['7-5'].init();setWindow(s,70);assert.equal(s.last,5);
 assert.equal(s.delta,'移出 9，加入 19。');setWindow(s,-20);assert.equal(s.last,4);
 assert.deepEqual(fold([0,1,2,3]),[3,4,13,22]);
 assert.notEqual(fold([0,2,1,3]).at(-1),22);
});
test('only two tails repeat, both coins always count, and random points stay distinct from manual trials',()=>{
 const run=(...bits)=>coinRun(()=>bits.shift());
 assert.deepEqual(run(true,true),{won:true,tossed:2});
 assert.deepEqual(run(false,false,false,false,false,true),{won:false,tossed:6});
 assert.deepEqual(run(false,false,true,true),{won:true,tossed:4});
 const s={points:[[.5,0]],random:true};drop(s,0,0);
 assert.deepEqual(s.points.map(inside),[true,false]);assert.equal(s.random,false);
});
test('the finite difference ratio controls the update and fixes boundary values',()=>{
 assert.deepEqual(heatStep(heatStart().v,.4),[0,4,2,4,0]);
 const v=heatStart(9,4).v;assert.equal(heatStep(v,1.6)[4],-22);
 for(let i=1;i<8;i++)assert.ok(heatStep(heatStart(9,i).v,.4).every(x=>x>=0&&x<=10));
});
