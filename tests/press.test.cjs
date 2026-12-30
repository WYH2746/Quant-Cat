'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {readFileSync}=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>readFileSync(path.resolve(__dirname,'..',f),'utf8');
const html=read('index.html'),bank=JSON.parse(html.split('<script id="bank" type="application/json">')[1].split('</script>')[0]);
const ctx={window:{}},counts=Array(8).fill(0);
const keys=bank.map(q=>q.ch+'-'+ ++counts[q.ch]);
const groups=['123','45','67'];
for(const group of groups)vm.runInNewContext(read('edit-'+group+'.js'),ctx);
const rows=ctx.window.CatEdits;
test('464 editorial scripts align with chapter-local IDs and have no duplicate source keys',()=>{
 assert.equal(bank.length,464);
 assert.deepEqual(Object.keys(rows).sort(),[...keys].sort());
 for(const group of groups){
  const actual=[...read('edit-'+group+'.js').matchAll(/"(\d-\d+)"\s*:\s*\[/g)].map(m=>m[1]);
  assert.deepEqual(actual.sort(),keys.filter(id=>group.includes(id[0])).sort());
 }
});
test('each script has three distinct statements, two distinct alternatives and three explanations',()=>{
 const used=new Set();
 for(const [id,row] of Object.entries(rows)){
  assert.equal(row.length,8,id);
  for(let i=0;i<8;i++){
   const text=row[i];
   assert.ok(typeof text==='string'&&text.length>=7&&text===text.trim(),id+' '+i);
   assert.doesNotMatch(text,/undefined|NaN|TODO|待补|<script|\uFFFD|\r|\n/);
   assert.ok(!used.has(text),id+' repeated '+text);
   if([0,2,4,5,6].includes(i))assert.ok([...text].length<=42,id+' long bubble');
   used.add(text);
  }
 }
 assert.equal(used.size,3712);
});
test('newspaper has local artwork and is registered in the standalone build',()=>{
 const src=read('press-art.js'),env={window:{}};
 vm.runInNewContext(src,env);
 const data=env.window.CatPressArt;
 assert.match(data,/^data:image\/webp;base64,/);
 const webp=Buffer.from(data.split(',')[1],'base64');
 assert.equal(webp.toString('ascii',8,12),'WEBP');
 for(const name of ['press.js','press.css','front-page.js','press-art.js',...groups.map(s=>'edit-'+s+'.js')]){
  assert.ok(html.includes('"'+name+'"')&&read('build.cjs').includes("'"+name+"'"),name);
 }
});

