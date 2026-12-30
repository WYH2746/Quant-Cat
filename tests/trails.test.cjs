'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const {data,samples}=require('../figures.js').CatFigures;
const bank=JSON.parse(read('index.html').split('<script id="bank" type="application/json">')[1].split('</script>')[0]);
const byChapter=Array(8).fill(0);
const keys=bank.map(q=>q.ch+'-'+ ++byChapter[q.ch]);
const ctx={window:{}};
const modules=['trails-123.js','trails-45.js','trails-67.js','trails.js'];
for(const file of modules)vm.runInNewContext(read(file),ctx,{filename:file});
const cards=ctx.window.CatTrails;

test('every question has two distinct, reachable observations plus a unique conclusion',()=>{
 assert.equal(keys.length,464);
 assert.deepEqual(Object.keys(cards).sort(),[...keys].sort());
 const texts=new Set();
 const custom={
  '1-4':[0,1],'2-1':[4,5],'2-38':[4,5],'2-55':[10,11],'3-61':[-1,1],
  '4-16':[0,1],'4-18':[3,4],'4-57':[5,6],'5-11':[3,5],'6-80':[50,65],'7-48':['1-5','3-5']
 };
 for(const id of keys){
  const d=data.get(id),row=cards[id];
  assert.equal(row.length,5,id);
  assert.notEqual(row[0],row[2],id);
  const allowed=!d?custom[id]:d.type==='range'?samples(d).map(p=>p.x):d.cases.map((_,i)=>i);
  for(const n of [row[0],row[2]])assert.ok(allowed.includes(n),id+' cannot reach '+n);
  for(const i of [1,3,4]){
   const s=row[i];
   assert.ok(typeof s==='string'&&s.trim().length>=(i===4?25:7)&&!/undefined|NaN|TODO|待补|<script/.test(s),id+' '+s);
   assert.ok(!texts.has(s),id+' duplicate '+s);texts.add(s);
  }
 }
 assert.equal(texts.size,1392);
});
test('the offline builder includes the experiment album, style and all chapter scripts',()=>{
 const build=read('build.cjs'),home=read('index.html');
 for(const file of [...modules,'trails.css']){
  assert.ok(home.includes('"'+file+'"'),file);
  assert.ok(build.includes("'"+file+"'"),file);
 }
 assert.ok(read('trails.css').includes('url(trails.webp)'));
});
