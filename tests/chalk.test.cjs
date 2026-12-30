'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {readFileSync}=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {parse,numeric,equivalent,isPercent,retryClue}=require('../chalk-math.js').ChalkMath;
const read=f=>readFileSync(path.resolve(__dirname,'..',f),'utf8');
const html=read('index.html'),bank=JSON.parse(html.split('<script id="bank" type="application/json">')[1].split('</script>')[0]);
const sizes=Array(8).fill(0),all=bank.map(q=>q.ch+'-'+ ++sizes[q.ch]);
test('all 464 chalk prompts, hints and explanations align with chapter-local IDs',()=>{
 const ctx={window:{}},seen=new Set();
 for(const n of ['123','45','67']){
  const src=read('chalk-'+n+'.js');
  vm.runInNewContext(src,ctx);
  const expected=all.filter(id=>n.includes(id[0]));
  assert.equal((src.match(/"\d-\d+":\s*\[/g)||[]).length,expected.length);
  assert.ok(expected.every(id=>ctx.window.CatChalkRows[id]));
 }
 const rows=ctx.window.CatChalkRows;
 assert.deepEqual(Object.keys(rows).sort(),[...all].sort());
 let numbers=0;
 for(const [id,row] of Object.entries(rows)){
  assert.equal(row.length,6,id);
  assert.equal(row[0].split('□').length,2,id);
  assert.ok(row.every(x=>typeof x==='string'&&x.trim()&&!/undefined|NaN|TODO|待补|<script/.test(x)),id);
  for(const i of [0,4,5]){
   assert.ok(row[i].length>=[16,7,25][i?i-3:0],id+' '+row[i]);
   assert.ok(!seen.has(row[i]),id+' repeats '+row[i]);seen.add(row[i]);
  }
  assert.match(row[4],/^[^。！？：；]{1,25}[。！？]$/,id+' one short clue');
  assert.match(row[5],/^(?:[^。！？：；]{1,28}[。！？]){2,3}$/,id+' two or three short sentences');
  assert.ok(row[5].length<=46,id+' keep the explanation readable');
  const values=row.slice(1,4);
  assert.equal(new Set(values).size,3,id);
  assert.ok(values.every(s=>s.length<=14),id);
  if(numeric(row)){
   numbers++;
   for(const a of values)for(const b of values)assert.equal(equivalent(a,b),a===b,id);
  }else assert.ok(values.every(x=>!parse(x)),id+' mixed response types');
 }
 assert.equal(numbers,437);
 assert.equal(seen.size,1392);
});
test('retry clues only flag exact sign, reciprocal and percentage mistakes',()=>{
 assert.match(retryClue('−2／4','0.5'),/正负/);
 assert.match(retryClue('5/2','2/5'),/分子/);
 assert.match(retryClue('０.４２','42',true),/乘 100/);
 assert.match(retryClue('５０','1/2'),/百分数/);
 for(const args of [['0','0'],['-0.499999','0.5'],['3/4','7/5'],['1/0','2'],['４２％','42',true],['2/4','1/2'],['100','1'],['0.42','42']]){
  assert.equal(retryClue(...args),'',String(args));
 }
});
test('decimal and rational equivalents use exact arithmetic including percentages',()=>{
 for(const s of ['1/2','−３／−６','＋0.50','0.5','1.50 / 3','50%',' ５0 ％ ','.5','01÷02','1⁄2','1/2.0','500/1,000','2/4'])assert.equal(equivalent(s,'0.5'),true,s);
 assert.equal(equivalent('1/3','0.3333333333333333'),false);
 assert.equal(equivalent('-.0','0'),true);
 assert.equal(equivalent('2.5%','1/40'),true);
 assert.equal(equivalent('1/−2','-0.5'),true);
 assert.equal(equivalent('9007199254740993','9007199254740992'),false);
 assert.ok(isPercent('□ ％'));assert.ok(!isPercent('20% × □'));
 for(const entry of ['25','25%','＋２５％','25 / 1'])assert.equal(equivalent(entry,'25',true),true);
 assert.equal(equivalent('0.25','25',true),false);
 assert.equal(equivalent('0.25%','25',true),false);
});
test('bad syntax and zero denominators never count as guesses',()=>{
 for(const s of [' ','1/0','1/−0.00','1//2','1e3','1%2','12,34','0x20','1 2','2..3','２+１','.-','--2','1/','/2','/','5%%','1'.repeat(65),'NaN','Infinity','alert(1)',null])assert.equal(equivalent(s,'2'),null,String(s));
});

