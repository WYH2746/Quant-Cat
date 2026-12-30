'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const read=name=>readFileSync(join(__dirname,'..',name),'utf8');
const bank=JSON.parse(read('index.html').split('<script id="bank" type="application/json">')[1].split('</script>')[0]);
const source=read('manga.js').split('window.CatEpisodes=')[1].split('/* Three illustrated beats')[0].trim().replace(/;$/,'');
const episodes=JSON.parse(source);
const view=require('../plain-view.js');

test('Every comic has a distinct opening, question, replies and takeaway',()=>{
 const n=Array(8).fill(0);
 const ids=bank.map(q=>q.ch+'-'+ ++n[q.ch]);
 assert.deepEqual(Object.keys(episodes),ids);
 assert.deepEqual([...source.matchAll(/"(\d-\d+)"\s*:\s*\[/g)].map(m=>m[1]),ids);
 for(const i of [1,2,5,6,7])assert.equal(new Set(Object.values(episodes).map(row=>row[i])).size,ids.length);
 for(const [i,key] of ids.entries()){
  const row=episodes[key];
  assert.equal(row.length,9,key);
  assert.equal(row[8],bank[i].title,key);
  assert.notEqual(row[3],row[4],key);
  assert.notEqual(row[5],row[6],key);
 }
});

test('Speech bubbles and summaries stay short and word definitions preserve all symbols',()=>{
 for(const [key,row] of Object.entries(episodes)){
  assert.ok([...row[7]].length<=32,key);
  for(const [i,line] of row.entries()){
   assert.ok(line && line.trim()===line,key);
   if(i===0||i===8)continue;
   assert.ok([...line].length<=60,key);
   assert.ok(line.match(/[^。？！]+[。？！]?/gu).every(sentence=>[...sentence].length<=40),key);
   if(i===3||i===4)continue;
   const markup=view.phrase(line,key);
   const text=markup.replace(/<[^>]+>/g,'').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&amp;','&');
   assert.equal(text,line,key);
   assert.ok((markup.match(/data-cp-term=/g)||[]).length<=2,key);
  }
 }
});
