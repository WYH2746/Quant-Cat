'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const bank=JSON.parse(read('index.html').split('<script id="bank" type="application/json">')[1].split('</script>')[0]);
const {data}=require('../figures.js').CatFigures;
test('every question has its own oral prompt, clue and example with the correct chapter ID',()=>{
 const window={},seen=new Set(),ids=Array(8).fill(0);
 for(const chapters of ['123','45','67']){
  const file='teach-'+chapters+'.js',text=read(file);
  for(const [,key] of text.matchAll(/^\s*"(\d+-\d+)"\s*:/gm)){
   assert.ok(!seen.has(key)&&chapters.includes(key[0]),key);
   seen.add(key);
  }
  vm.runInNewContext(text,{window},{filename:file});
 }
 const rows=window.CatTeach;
 assert.equal(seen.size,464);
 assert.equal(Object.keys(rows).length,bank.length);
 const unique=[new Set(),new Set(),new Set()];
 for(const q of bank){
  const id=q.ch+'-'+(++ids[q.ch]),row=rows[id];
  assert.equal(row?.length,3,id);
  assert.match(row[0],/？$/,id);
  assert.notEqual(row[0],q.q);
  row.forEach((t,i)=>{
   assert.ok(t.trim().length>=[10,5,28][i]&&!/TODO|待补|undefined|NaN|<script/.test(t),id+' section '+i);
   assert.ok(!unique[i].has(t),id+' repeated text');
   unique[i].add(t);
  });
 }
});
test('all 494 spoken answers are short and survive formatting unchanged',()=>{
 const view=require('../plain-view.js'),window={};
 for(const f of ['teach-123.js','teach-45.js','teach-67.js','js/mentor.js'])vm.runInNewContext(read(f),{window},{filename:f});
 const all={...window.CatTeach,...window.CatMentor};
 assert.equal(Object.keys(all).length,494);
 assert.deepEqual(Object.keys(window.CatMentor).sort(),Object.keys(window.CatMentorChoices).sort());
 const text=html=>html.replace(/<[^>]+>/g,'').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&amp;','&');
 const lines=s=>s.match(/[^。！？]+[。！？]*/gu)||[];
 const seen=[new Set(),new Set(),new Set()];
 for(const [id,row] of Object.entries(all)){
  const [ask,hint,answer]=row;
  assert.match(ask,/？$/,id);
  const n=lines(answer).length;
  assert.ok(n>=2&&n<=4&&[...answer].length<=90,id+' answer');
  row.forEach((s,i)=>{
   assert.ok(s.trim()&&!seen[i].has(s),id+' duplicate or missing text '+i);
   seen[i].add(s);
   assert.ok(lines(s).every(line=>[...line].length<=40),id+' long sentence '+i);
   const html=i===2?view.sample(s,id):view.phrase(s,id);
   assert.equal(text(html),s,id+' changed by formatting');
   assert.equal((html.match(/class="cpLine"/g)||[]).length,lines(s).length,id+' line count');
  });
  if(window.CatMentor[id]){
   const [yes,no,tip]=window.CatMentorChoices[id];
   assert.ok(yes&&no&&tip&&yes!==no,id+' choices');
   assert.equal(text(view.phrase(tip,id)),tip,id+' correction');
  }
 }
 assert.deepEqual(view.meanings('四阶矩阵','3-76'),[]);
 assert.equal(view.meanings('三阶矩','5-56')[0].term,'三阶矩');
 assert.equal(view.meanings('混合偏导数','3-59')[0].term,'混合偏导数');
});
test('boundary cases keep their meaning and small positive probabilities survive rounding',()=>{
 assert.match(data.get('2-46').cases[1][2],/至少两条相同/);
 assert.match(data.get('2-6').note(36),/燃尽/);
 assert.match(data.get('3-36').note(-3),/一个点/);
 for(const index of [0,2]){
  const m=data.get('3-76').cases[index][1];
  const dot=(i,j)=>m.reduce((n,row)=>n+row[i]*row[j],0);
  assert.deepEqual([dot(0,0),dot(1,1),dot(0,1)],[1,1,0]);
 }
 assert.match(data.get('4-52').note(.05),/0\.000125/);
 assert.match(data.get('4-33').note(.05),/0\.000125/);
 assert.match(data.get('4-74').note(.98),/1\.6e-7|0\.00000016/);
 assert.match(data.get('5-30').note(0),/概率为 1/);
 const gamma=data.get('6-56').note(98);
 assert.ok(Number(gamma.split('约为 ').at(-1).split('。')[0])>0);
});
