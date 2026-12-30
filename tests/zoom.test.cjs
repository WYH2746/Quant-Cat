'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {locate,session,journal,PIN,READ,AGAIN,STAR}=require('../zoom-model.js');
const collection=require('../collection.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const bank=JSON.parse(read('index.html').split('<script id="bank" type="application/json">')[1].split('</script>')[0]);
const ns=Array(8).fill(0),ctx={window:{}};
bank.forEach(q=>q.key=q.ch+'-'+ ++ns[q.ch]);
const sources=['123','45','67'].map(n=>read('zoom-'+n+'.js'));
for(const src of sources)vm.runInNewContext(src,ctx);
const rows=ctx.window.CatZoomRows;
test('one unique original passage per solution, no skipped keys or repeated lines',()=>{
 assert.deepEqual(Object.keys(rows),bank.map(q=>q.key));
 assert.deepEqual(sources.flatMap(s=>[...s.matchAll(/"(\d-\d+)"\s*:\s*\[/g)].map(m=>m[1])),Object.keys(rows));
 const seen=new Set();
 for(const q of bank){
  const row=rows[q.key],range=locate(q.explain,row);
  assert.ok(range,q.key);
  assert.equal(q.explain.slice(0,range.start)+row[0]+q.explain.slice(range.end),q.explain);
  assert.ok(q.explain.split(/\n+/).some(p=>p.includes(row[0])),q.key);
  for(const line of row.slice(1)){
   assert.ok(line===line.trim()&&line.length<=80,q.key+line);
   assert.ok(!seen.has(line),q.key+line);seen.add(line);
  }
 }
 assert.equal(seen.size,2784);
});
test('Slow-motion questions, reasons and examples remain short, readable and complete',()=>{
 const ctx={window:{}};
 vm.runInNewContext(read('plain-view.js'),ctx);
 const view=ctx.window.CatPlainView;
 const limits=[0,26,34,26,26,42,42];
 for(const [key,row] of Object.entries(rows)){
  assert.match(row[1],/？$/,key);
  for(let i=1;i<=6;i++){
   const text=row[i];
   assert.ok([...text].length<=limits[i],key+' '+text);
   assert.doesNotMatch(text,/undefined|NaN|\uFFFD/,key);
   if(i>=5){
    assert.match(text,/[。！？]$/,key);
    for(const s of text.match(/[^。！？]+[。！？]?/gu))assert.ok([...s].length<=32,key+' '+s);
   }
   if([2,3,5,6].includes(i)){
    const html=view.inline(text,key);
    const raw=html.replace(/<[^>]+>/g,'').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&amp;','&');
    assert.equal(raw,text,key+' step '+i);
    assert.ok((html.match(/data-cp-term=/g)||[]).length<=2,key);
   }
  }
 }
});

test('Slow motion links definitions once without splitting the next calculation',()=>{
 const ctx={window:{}};
 vm.runInNewContext(read('plain-view.js'),ctx);
 const view=ctx.window.CatPlainView,seen=new Set();
 assert.match(view.inline('按位异或','7-2',seen),/data-cp-term/);
 const again=view.inline('所以 1⊕1＝0。','7-2',seen);
 assert.doesNotMatch(again,/data-cp-term/);
 assert.match(again,/class="cpCalc">1⊕1＝0<\/span>/);
 assert.match(view.meanings('支配收敛定理','6-10')[0].meaning,/先求平均/);
 assert.match(view.inline('计算方差。','7-25',new Set()),/data-cp-term/);
});

test('bad anchors or ambiguous choices leave the source unannotated',()=>{
 const r=['猫猫','为什么','两只','左','右','理由','验算'];
 for(const s of ['猫猫猫','猫','猫猫和猫猫'])assert.equal(locate(s,r),null);
 assert.equal(locate('猫猫',[...r.slice(0,4),'左','理由','验算']),null);
 assert.equal(locate('猫\n猫',['猫\n猫',...r.slice(1)]),null);
});
test('each of the 464 sessions in both orders, after help or retry, earns only on validation',()=>{
 for(const row of Object.values(rows))for(const flip of [false,true])for(const outcome of ['right','wrong','demo']){
  const g=session(row,flip),ans=Number(flip);
  assert.equal(g.answers[ans],row[3]);assert.equal(g.answers[1-ans],row[4]);
  assert.equal(g.act('verify'),undefined);assert.equal(g.act(-1),undefined);
  if(outcome==='wrong'){assert.equal(g.act(1-ans),'wrong');assert.equal(g.act(1-ans),undefined)}
  if(outcome==='demo')assert.equal(g.act('demo'),'demo');else assert.equal(g.act(ans),'right');
  assert.equal(g.read().phase,'why');assert.equal(g.act(1-ans),undefined);
  assert.equal(g.act('verify'),'finish');assert.equal(g.act('verify'),undefined);
  assert.equal(g.read().phase,'done');assert.equal(g.read().clean,outcome==='right');
 }
});
test('bookmarks survive another tab retrying or completing the same step after a quota error',()=>{
 let raw='{"4-1":2,"2-2":"8","other":3}',blocked=true;
 const ids=new Set(['4-1','2-2']);
 const a=journal(ids,()=>raw,(_,s)=>{if(blocked)throw Error();raw=s});
 const b=journal(ids,()=>raw,(_,s)=>{raw=s});
 assert.equal(a.at('4-1'),0);a.pin('4-1',true);assert.ok(a.unsaved());
 b.finish('4-1',true);a.load();assert.equal(a.at('4-1'),PIN|READ|STAR);
 blocked=false;a.revisit('4-1');assert.equal(a.at('4-1'),PIN|READ|STAR|AGAIN);
 b.pin('4-1',false);a.finish('4-1',true);assert.equal(a.at('4-1'),READ|STAR);
 assert.ok(!a.unsaved());raw=null;a.load();assert.equal(a.count(STAR),0);
});
test('existing albums discard stale IDs on replacement but keep locally unsaved awards',()=>{
 let raw='["1-1","bogus"]',noWrite=false,noRead=false;
 const s=collection('k',rows,()=>{if(noRead)throw Error();return raw},(_,v)=>{if(noWrite)throw Error();raw=v});
 assert.deepEqual([...s.items],['1-1']);
 raw=null;s.load();assert.equal(s.items.size,0);
 noWrite=true;assert.equal(s.add('2-1'),false);
 raw='["1-2"]';s.load();assert.deepEqual([...s.items],['1-2','2-1']);
 noWrite=false;noRead=true;assert.equal(s.add('3-1'),false);assert.equal(raw,'["1-2"]');
 noRead=false;s.add('4-1');assert.deepEqual(JSON.parse(raw),['1-2','2-1','3-1','4-1']);
 raw='invalid';s.load();assert.equal(s.items.size,0);
});

