'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const read = name => fs.readFileSync(path.resolve(__dirname, '..', name),'utf8');
const src = read('index.html');
const bank = JSON.parse(src.split('<script id="bank" type="application/json">')[1].split('</script>')[0]);
const c = {window:{}};
for(const file of ['zoom-123','zoom-45','zoom-67','plain-view','proof-pieces'])vm.runInNewContext(read(file+'.js'),c);
const {CatZoomRows,CatPlainView,CatProofPieces} = c.window;
const seq=Array(8).fill(0);
for(const q of bank)q.key=q.ch+'-'+ ++seq[q.ch];
const steps=(text,link)=>Array.from(CatPlainView.proofParts(text,link));

test('Reading steps preserve every proof, including punctuation and the slow-motion quote',()=>{
  for(const q of bank){
    const link=CatZoomRows[q.key][0];
    const chunks=steps(q.explain,link);
    assert.equal(chunks.join(''),q.explain,q.key);
    assert.ok(chunks.length>=2&&chunks.every(t=>t.trim()),q.key);
    assert.equal(chunks.filter(t=>t.includes(link)).length,1,q.key);
    assert.doesNotMatch(q.explain,/undefined|NaN|Infinity|\uFFFD|\n\n/,q.key);
    const cards=Array.from(CatProofPieces(q));
    assert.equal(cards.join(''),q.explain,q.key);
    assert.equal(cards.filter(t=>t.includes(link)).length,1,q.key);
    assert.ok(cards.length>=2&&cards.length<=6,q.key);
    assert.equal(new Set(cards.map(t=>t.trim())).size,cards.length,q.key);
  }
  assert.equal(bank.length,464);
});

test('Keep decimals, factorials, quotations and interactive excerpts in one piece',()=>{
  assert.deepEqual(steps('先算 3!。再乘 0.25。'),['先算 3!。','再乘 0.25。']);
  assert.deepEqual(steps('他说“第一条。第二条。”随后离开。再看下一个。'),['他说“第一条。第二条。”随后离开。','再看下一个。']);
  assert.deepEqual(steps('先看。暂时别动。两步一起。','看。暂时'),['先看。暂时别动。','两步一起。']);
  assert.deepEqual(steps('先算。\n再看。'),['先算。\n','再看。']);
});

test('All experiments and both variants of each trading puzzle use explicit calculation steps',()=>{
  const labs=vm.runInNewContext(src.match(/const labInfo=(\[[\s\S]*?\n\]);/)[1]);
  assert.equal(labs.length,6);
  const proofs=labs.map(row=>row[4]);
  for(const name of ['market','walk','hedge']){
    const engine=require('../js/'+name+'.js');
    for(const bonus of [false,true])for(let i=0;i<4;i++){
      const L=engine.level(i,bonus);
      proofs.push(L.explain);
      assert.ok(L.explain.includes(String(name==='hedge'?L.price:i===3&&name==='market'?L.best:L.answer)),L.title);
    }
  }
  assert.equal(proofs.length,30);
  for(const proof of proofs){
    const parts=steps(proof);
    assert.equal(parts.join(''),proof);
    assert.ok(parts.length>=2&&parts.every(s=>s.trim()),proof);
    assert.doesNotMatch(proof,/NaN|undefined|\d\.\d{8}|Infinity/);
  }
});

test('An initial snow depth does not imply a known start time for snowfall',()=>{
  const q=bank.find(q=>q.key==='3-8');
  assert.doesNotMatch(q.hint+q.explain,/出发前.*下了?雪|出发前也下了/);
  assert.match(q.explain,/新?增.*厚度/);
  assert.match(q.explain,/12 ln 2/);
});
