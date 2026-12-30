const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {runInNewContext}=require('node:vm');

const games=new Map();
runInNewContext(readFileSync(join(__dirname,'..','shell-games.js'),'utf8'),{
 window:{CatGames:{register(key,name,play){games.set(key,play)}}},
 document:{createElement(){return {addEventListener(name,fn){this[name]=fn}}}}
});

// Drive only enabled commands exposed by the current board.
function mount(n){
 const key='2-'+n;
 let el;
 games.get(key)({append(game){el=game}},{key},{cat:()=>''});
 const control=id=>el.innerHTML.match(new RegExp('<button [^>]*data-sg="'+id+'"[^>]*>'))?.[0];
 function click(...ids){
  for(const id of ids){
   assert.ok(control(id)&&!control(id).includes('disabled'),key+' unavailable command '+id);
   el.click({target:{closest:()=>({dataset:{sg:id}})},detail:1});
  }
 }
 return {click,control,html:()=>el.innerHTML,text:()=>el.innerHTML.replace(/<[^>]+>/g,'')};
}
const seq=(id,n)=>Array.from({length:n},(_,i)=>id+i);

test('2-5 shuffled tickets score in pairs and undo restores the final draw',()=>{
 const {click,text,control}=mount(5);
 click(...seq('ticket',24).reverse());
 assert.match(text(),/阿橘比船长多 2 对/);
 click('undo');
 assert.doesNotMatch(control('ticket0'),/disabled/);
 click('ticket0');
 assert.match(text(),/阿橘比船长多 2 对/);
});
test('2-12 dates use separate dice and permit turning 6 into 9',()=>{
 const {click,text,control}=mount(12);
 click(...seq('0-',6),...seq('1-',3),'1-6','1-7','1-8');
 assert.match(text(),/31 天都能摆出来/);
 assert.match(control('1-9'),/disabled/);
 click('1-0');
 assert.doesNotMatch(text(),/31 天都能摆出来/);
});
test('2-15 all three exchange rules work, including a partial selection and undo',()=>{
 const {click,text}=mount(15);
 click('take0','take0');
 assert.match(text(),/红螺 11白螺 19/);
 click('take1','take1','take0','take1');
 assert.match(text(),/红螺 11白螺 17/);
 click('undo','undo');
 assert.match(text(),/红螺 11白螺 18/);
 click('finish');
 assert.match(text(),/最后剩一枚红螺/);
 click('reset');
 assert.match(text(),/红螺 13白螺 18/);
});
test('2-51 the two bags are independent and parity survives random play',()=>{
 const {click,text}=mount(51);
 click('pair','round1','finish','round0','finish');
 assert.match(text(),/第一局 · 白螺第二局 · 红螺/);
});
for(const [num,n,k] of [[18,40,9],[59,60,13]]){
 test('2-'+num+' faces remain hidden until the light comes on, flipping is reversible',()=>{
  const {click,html,text,control}=mount(num);
  assert.match(control('open'),/disabled/);
  click(...seq('pick',k));
  if(num===59)click('flip0');
  assert.doesNotMatch(html(),/sgFront/);
  click('open');
  assert.match(text(),/都是 \d+ 枚/);
  const after=html();
  click('before');
  assert.equal(html().match(/sgFront/g)?.length,k);
  click('before');
  assert.equal(html(),after);
  click('again');
  assert.match(text(),/都是 \d+ 枚/);
  if(num===59){
   click('reset',...seq('pick',n-k),'flip1','open');
   assert.match(text(),/都是 \d+ 枚/);
   click('reset',...seq('pick',k-1),'flip0','open');
   assert.match(text(),/分别有/);
  }
 });
}
test('2-21 distribute all cards, then move one card back',()=>{
 const {click,text,control}=mount(21);
 click(...[15,1,16,3,14,4,13,6,11,7,10,8,9].map(x=>'put'+x));
 assert.match(text(),/四堆都是 34 点/);
 assert.match(control('back12'),/disabled/);
 click('back15');
 assert.match(text(),/阿橘 ＝19/);
 click('put15');
 assert.match(text(),/四堆都是 34 点/);
});
test('2-32 only different colours can meet, and both turn into the third',()=>{
 const {click,text,control}=mount(32);
 click('take0');
 assert.match(control('take0'),/disabled/);
 click('take2','watch');
 assert.match(text(),/红水母 4绿水母 9蓝水母 8/);
 assert.match(text(),/9 − 8 = 1/);
 click('take1','take2');
 assert.match(text(),/红水母 6绿水母 8蓝水母 7/);
});
test('2-33 different binary splits give the same final total',()=>{
 const {click,text}=mount(33);
 for(const splits of [[6,3,9,2,10,1,4,5,7,8,11],[1,2,3,4,5,6,7,8,9,10,11]]){
  click('reset',...splits.map(i=>'cut'+i));
  assert.match(text(),/12 堆66 分/);
 }
});
test('2-34 each cut splits one piece and preserves the 35 squares',()=>{
 const {click,html,text}=mount(34);
 click('v4','h2','piece2','v1');
 for(let i=3;i<34;i++){
  click(html().match(/data-sg="([vh]\d+)"/)[1]);
  assert.equal(html().match(/<i>/g)?.length,35);
 }
 assert.match(text(),/掰了 34 次共 35 块/);
 assert.doesNotMatch(html(),/sgSeam/);
});
test('2-35 failed routes and direct taps on the next island follow the same fuel ledger',()=>{
 const {click,text}=mount(35);
 click('island1','sail','sail');
 assert.match(text(),/还缺 1 升/);
 click('island3','island4','sail','sail','sail','sail');
 assert.match(text(),/跑完一圈，剩 0 升/);
});
test('2-50 a minimum prefix always provides a feasible departure on shuffled routes',()=>{
 const {click,html,text}=mount(50);
 for(const n of [5,6,4,5,6,4]){
  const prefix=[...html().matchAll(/<\/sub><br>(-?\d+)/g)].map(m=>Number(m[1]));
  assert.equal(prefix.length,n);
  click('island'+prefix.indexOf(Math.min(...prefix)),...Array(n).fill('sail'));
  assert.match(text(),/跑完一圈，剩 0 升/);
  click('new');
 }
});

test('2-19 the fixed draw must come from the mixed tag, then all three labels can move',()=>{
 const {click,text,control}=mount(19);
 assert.match(control('net0'),/disabled/);
 click('net2');
 assert.match(text(),/摸到虾/);
 click('tag0','tag1','check');
 assert.match(text(),/还没贴对/);
 click('retry','tag1','tag2','check');
 assert.match(text(),/全贴对了/);
});
test('2-52 only one sample is allowed and a mixed tag permits both correct plans',()=>{
 const {click,text,control}=mount(52);
 for(let i=0;i<8;i++){
  click('net2');
  assert.match(control('net0'),/disabled/);
  assert.match(control('net1'),/disabled/);
  const shrimp=text().includes('摸到虾');
  click('tag0','tag1',shrimp?'tag1':'tag0','tag2','check');
  assert.match(text(),/全贴对了/);
  click('redeal');
 }
 click('net0');
 const ambiguous=text().includes('摸到蟹');
 click('check');
 assert.equal(text().includes('无法区分'),ambiguous);
});
test('2-41 both sides score the same after every ticket is turned',()=>{
 const {click,text}=mount(41);
 click(...seq('ticket',36));
 assert.match(text(),/双方各得 \d+ 分，平局/);
});
test('2-64 scoring separates the first cut from subsequent cuts in either pile',()=>{
 const {click,text,control}=mount(64);
 click('plus','cut3','cut6','cut2');
 assert.match(text(),/第一刀 18左堆 2右堆 9/);
 click('cut1','cut4','cut5','cut7','cut8');
 assert.match(text(),/第一刀 18左堆 3右堆 159 堆36 分/);
 click('reset',...Array(6).fill('minus'));
 assert.match(control('minus'),/disabled/);
 click('cut1');
 assert.match(text(),/第一刀 1左堆 0右堆 02 堆1 分/);
});

test('2-26 any cat can toast, but one guest must stay at zero',()=>{
 const {click,text,control}=mount(26);
 click('cat0','cat1');
 assert.match(control('cat0'),/碰杯 1 次/);
 click('cat1','cat0');
 assert.match(control('cat0'),/碰杯 0 次/);
 for(let i=1;i<9;i++){
  for(let j=i+1;j<9;j++)if(i+j>8)click('cat'+i,'cat'+j);
 }
 assert.match(text(),/共 8 种/);
 click('cat0','cat4');
 assert.match(text(),/要留一只/);
 assert.match(control('cat0'),/碰杯 0 次/);
 click('reset');
 assert.match(text(),/共 1 种/);
});
test('2-27 switch each pair, count both kinds of triangles and cycle highlights',()=>{
 const {click,html,text,control}=mount(27);
 assert.match(text(),/都认识 1 组都陌生 1 组/);
 click('trio0');
 assert.match(control('cat1'),/圈内三只都陌生/);
 const links=new Set(['01','02','03','45','14','15','24','35']);
 for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)if(links.has(''+i+j))click('cat'+i,'cat'+j);
 assert.match(text(),/都认识 0 组都陌生 20 组/);
 assert.match(control('trio1'),/disabled/);
 const before=html().match(/<polygon[^>]+>/)[0];
 click('trio0');
 assert.notEqual(html().match(/<polygon[^>]+>/)[0],before);
 for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)click('cat'+i,'cat'+j);
 assert.match(text(),/都认识 20 组.*都陌生 0 组/);
 click('undo');
 assert.match(text(),/都认识 16 组/);
});
