'use strict';
// Browser-only scenarios. All decisions and observations come from the visible
// controls, not from the game models, answer key or local save data.
const seq=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i));
const num=s=>(s.match(/\d+/g)||[]).map(Number);
const key=(prefix,id)=>'[data-'+prefix+'="'+id+'"]';
const clean=s=>s.replace(/\s+/g,' ').trim();
module.exports=async t=>{
 const game=(id,task,play)=>t.run(id,task,async ui=>{
  const {read,click,find,assert}=ui;
  const series=prefix=>async(...ids)=>{for(const value of ids.flat())await click(key(prefix,value))};
  const press=async(...controls)=>{for(const name of controls.flat())await click('[data-'+name+']')};
  const see=async(re,sel='.gameStatus')=>{
   const value=clean((await find(sel).allInnerTexts()).join(' '));
   assert.match(value,re,id+' · '+value);
   return value;
  };
  const texts=async sel=>(await find(sel).allInnerTexts()).map(clean);
  return play({...ui,lp:series('lp-act'),sg:series('sg'),hg:series('hg'),press,see,texts});
 });

 // Conditional probabilities and dependence.
 await game('1-3','交换第二步方向，分别让两步同向、反向，再还原。',async({lp,see})=>{
  await see(/50%/);
  await lp('swap1','swap2');await see(/0%/);
  await lp('reset','swap0','swap3');await see(/100%/);
  await lp('reset');await see(/50%/);
  return '两步各自左右各半，同向时回原点的概率为 0%，反向时为 100%，互不影响时为 50%。';
 });
 await game('1-4','先误划正反，再只划掉反反，核对剩余结果。',async({lp,see,find,assert})=>{
  await lp('pair1','verify');await see(/保留/);
  await lp('pair1','pair3','verify');await see(/剩下 3 种.*1 种是正正/);
  assert.equal(await find('.lpPair:not(.lpOff)').count(),3);
  return '正反不能排除。划掉反反后，3 种结果里只有 1 种是正正。';
 });
 await game('1-5','交换乙船的到港记录，试两船一起到、错开到与独立到港。',async({lp,see})=>{
  await see(/25%/);
  await lp('swap1','swap2');await see(/50%/);
  await lp('reset','swap0','swap3');await see(/是 0%/);
  await lp('reset');await see(/25%/);
  return '每艘船仍有一半机会准时，两船同时准时的概率分别为 50%、0%、25%。';
 });
 await game('2-2','排头先让位，再分别在 16 只和 17 只猫时抢金冠。',async({lp,see})=>{
  await lp('pass');await see(/第二只猫/);
  await lp('size0','take');await see(/变成了木偶/);
  await lp('size1','take');await see(/你戴到最后/);
  return '17 只时让位会被第二只抢走。主动抢时，16 只时会变木偶，17 只时能戴到最后。';
 });
 await game('2-4','试着只划去 5 月 5 日，再按三句对话逐轮排除日期。',async({lp,see,find,assert})=>{
  await lp('date8','check');await see(/5 日/);
  await lp('date5','date6','date7','check');
  assert.equal(await find('.lpDate button:enabled').count(),5);
  await lp('date0','date3','check');
  assert.equal(await find('.lpDate button:enabled').count(),3);
  await lp('date1','date2','check');await see(/只剩 4 月 4 日/);
  return '排除整个 5 月后剩 5 天，再去掉两个 1 日剩 3 天，最后只剩 4 月 4 日。';
 });
 await game('2-11','跨层试放木条并撤销，重新逐层铺满所有能配成一对的格子。',async({lp,see,assert,find})=>{
  await lp('slot1','layer1','slot17');
  await see(/余下深色 29 格，浅色 31 格/);
  await lp('back');assert.equal(await find('.lpWood').count(),0);
  await lp('reset','slot1','slot2','slot4','slot5','slot6','slot7','slot8','slot9','slot10','slot11','slot12','slot13');
  for(let z=1;z<4;z++)await lp('layer'+z,...seq(16,i=>'slot'+(z*16+i)));
  await see(/已放 30 根，余下深色 0 格，浅色 2 格/);await see(/没有深色格/);
  await lp('layer0');assert.equal(await find('.lpPale').count(),2);
  return '横放和跨层放都消耗一深一浅。铺完 30 根后只剩两格浅色，最后一根放不下。';
 });
 await game('2-17','选丁，先多传 1，再少传 2，查看两位相邻猫的日薪和报数。',async({lp,see,texts,assert})=>{
  const rows=async()=>(await texts('.lpPay > span')).filter(x=>/^-?\d+$/.test(x)).map(Number);
  await lp('cat3','inc1');await see(/总日薪 105.*报数之和 105/);
  const a=await rows();assert.deepEqual(a.slice(8,10),[33,18]);assert.deepEqual(a.slice(-5),[11,29,17,33,15]);
  await lp('inc0','inc0');await see(/总日薪 105.*报数之和 105/);
  assert.deepEqual((await rows()).slice(8,10),[35,16]);
  return '丁、戊的日薪从 33 和 18 变成 35 和 16，总日薪和报数之和仍是 105 币。';
 });
 await game('2-22','先取走 5、8 号，再换成 4、9 号，对比和与平方和。',async({lp,see})=>{
  await lp('card5','card8');await see(/和 65.*平方和 561/,'.gameActions');await see(/平方和还没对上/);
  await lp('reset','card4','card9');await see(/和 65.*平方和 553/,'.gameActions');await see(/两项都对上/);
  return '两组剩余号码的和都是 65，平方和分别是 561 和 553，只有取走 4、9 号符合题意。';
 });
 await game('2-25','先连续取三面红旗，再让五色各取两面，尝试不同的第十一面。',async({lp,see})=>{
  await lp('flag0','flag0','flag0');await see(/第 3 面旗.*红旗/);
  await lp('reset');
  for(let j=0;j<2;j++)await lp(...seq(5,k=>'flag'+k));
  await see(/已拿 10 面/);
  for(let k=0;k<5;k++){
   if(k)await lp('back');
   await lp('flag'+k);await see(/第 11 面旗.*3 面/);
  }
  return '前 10 面可以没有三面同色，第 11 面试遍五种颜色，每次都有三面同色。';
 });
 async function moveOnDeck(ui,from,x,y,steps=4){
  const {find,page}=ui,deck=find('.lpDeck');
  await deck.scrollIntoViewIfNeeded();
  const box=await find('.lpDeck rect').boundingBox();
  const point=(a,b)=>[box.x+box.width*a,box.y+box.height*b];
  const target=point(x,y);
  if(from===null){
   if(page.viewportSize().width<600)await page.touchscreen.tap(...target);
   else await page.mouse.click(...target);
   return;
  }
  const ball=await find('.lpDeck circle').nth(from).boundingBox();
  await page.mouse.move(ball.x+ball.width/2,ball.y+ball.height/2);
  await page.mouse.down();await page.mouse.move(...target,{steps});await page.mouse.up();
 }
 await game('2-28','把五点拖到四角和中心，移开中心点，再用方向键移回。',async ui=>{
  const {lp,see,find}=ui;
  await lp('grid');
  for(const [i,[x,y]] of [[0,0],[1,0],[.5,.5],[0,1],[1,1]].entries())await moveOnDeck(ui,i,x,y);
  await see(/4\.24 米/);
  await find('.lpDeck').press('3');await find('.lpDeck').press('ArrowRight');
  await see(/最近两点相距 4\.17 米.*4\.24 米/);
  await find('.lpDeck').press('ArrowLeft');await see(/最近两点相距 4\.24 米/);
  return '四角加中心时最近两点相距约 4.24 米。中心点右移 0.1 米后只剩 4.17 米，移回可恢复。';
 });
 async function setHat(ui,i,want,max){
  for(let k=0;k<max;k++){
   const current=await ui.read(key('lp-act','hat'+i)+' .lpHat');
   if(current===String(want))return;
   await ui.lp('hat'+i);
  }
  throw Error('无法把第 '+(i+1)+' 顶帽子调到 '+want);
 }
 await game('2-30','先把灯都换成蓝色，试错暗号，再按奇偶传话并单改队尾的灯。',async ui=>{
  const {lp,assert,find}=ui;
  for(let i=0;i<12;i++)await setHat(ui,i,'蓝',2);
  await lp('signal1');assert.equal(await find('.lpYes').count(),10);
  await lp('auto');assert.equal(await find('.lpYes').count(),12);
  await lp('hat0','auto');assert.equal(await find('.lpYes').count(),11);
  assert.equal(await find('[data-lp-act="hat0"] .lpNo').count(),1);
  return '全蓝时误喊红色只猜对 10 只，按奇偶喊能全对。单改队尾的灯后，另外 11 只仍全对。';
 });
 await game('2-37','五只猫同时猜帽色，再连续换一只猫的帽子，逐次核对猜中的编号。',async({lp,find,texts,assert})=>{
  const winners=new Set();
  for(let i=0;i<5;i++){
   if(i)await lp('hat2');
   await lp('guess');
   const expected=(await texts('.lpHat')).map(Number).reduce((a,b)=>a+b,0)%5;
   assert.equal(await find('.lpYes').count(),1);
   assert.equal(await find(key('lp-act','hat'+expected)+' .lpYes').count(),1);winners.add(expected);
  }
  assert.equal(winners.size,5);
  return '五次都只有一只猜对。五只猫各猜对一次，编号正好是这次总和除以 5 的余数。';
 });
 await game('2-39','假设 C 偏重，检验冲突，再分别测试 A、B 偏重和 F 偏轻。',async({lp,see})=>{
  await lp('piece2');await see(/第 2 次右盘重/);
  await lp('piece0');await see(/两次都是左盘重/);
  await lp('piece1','piece5','light');await see(/A\s*偏重、B\s*偏重、F\s*偏轻/);
  return 'C 偏重会使第二次右盘重。A 或 B 偏重、F 偏轻都能使两次左盘重。';
 });
 await game('2-42','横放长梁，再跨四层竖放。尝试穿过已占的格子，并撤销重放。',async({lp,see})=>{
  await lp('slot6','slot9');await see(/深色 110 格，浅色 102 格/);
  await lp('slot0','slot18');await see(/格子被占/);
  await lp('slot6');await see(/终点已占用/);await see(/已放 1 根/);
  await lp('reset','slot0','slot3','slot6','layer3','slot114');
  await see(/深色 108 格，浅色 100 格/);await lp('back');await see(/深色 110 格，浅色 102 格/);
  await lp('slot114');await see(/深色 108 格，浅色 100 格/);
  return '横放、竖放各消耗两格浅色。放两根还剩 100 格浅色，原有 104 格，够 52 根使用。';
 });
 await game('2-44','改变传出的数字，先测试加上收到的数，再试减去收到的数。',async({find,see,lp})=>{
  await see(/总日薪 105.*报数之和 135/);
  await lp('cat3','inc1');await see(/报数之和 137/);
  await find('select').selectOption({label:'s＋a−b'});await see(/总日薪 105.*报数之和 105/);
  await lp('cat4','inc0','inc0');await see(/总日薪 105.*报数之和 105/);
  return '收到的数也加上时，报数之和从 135 变到 137。改成减去收到的数后，传出数再变，总和仍为 105。';
 });
 await game('2-45','移动上切线，试两种不均分的位置，再把三块的和调成一样。',async({find,see,texts,assert})=>{
  const bar=find('input');
  await bar.press('ArrowRight');await bar.press('ArrowRight');await see(/移动上切线/);
  await bar.press('Home');await see(/移动上切线/);
  await bar.press('ArrowRight');await see(/中间是 3、4、9、10/);
  assert.deepEqual((await texts('.lpDial strong')).map(x=>num(x)[0]),[26,26,26]);
  return '三块的和都是 26，中间留下 3、4、9、10。';
 });
 await game('2-47','换一组标记，打开方格，把探照灯移到各格中心寻找三点。',async ui=>{
  const {find,lp,read,assert}=ui;
  await lp('reset','grid');assert.equal(await find('.lpDeck circle').count(),52);
  let max=0;
  for(let i=0;i<25;i++){
   await moveOnDeck(ui,null,((i%5)+.5)/5,(Math.floor(i/5)+.5)/5);
   const count=num(await read('.gameStatus'))[0];
   assert.ok(count>=2);max=Math.max(max,count);
  }
  assert.ok(max>=3);
  return '逐一查过 25 个格心，这一组最多同时照到 '+max+' 个标记。';
 });
 await game('2-49','按其余帽色的余数传话，试一个错误暗号，再改第一只猫的帽色。',async ui=>{
  const {lp,find,texts,assert}=ui;
  await lp('hat1');
  const code=(await texts('.lpHat')).slice(1).reduce((n,c)=>n+'红白蓝'.indexOf(c),0)%3;
  await setHat(ui,0,'红白蓝'[code],3);
  await lp('signal'+((code+1)%3));assert.equal(await find('.lpYes').count(),0);
  await lp('auto');assert.equal(await find('.lpYes').count(),15);
  await lp('hat0','auto');assert.equal(await find('.lpYes').count(),14);
  return '这一组传错余数时全猜错。按余数传话能全对，单改第一只的帽色后仍有 14 只猜对。';
 });
 await game('2-57','把两盘调为各 13 颗，从 39 加到 40 颗，再把每盘都增加一颗。',async({lp,assert,texts,see})=>{
  const counts=async()=>num((await texts('.lpCount')).join(' '));
  await lp('pan1','pan1','pan1','total1','total1','total1');
  assert.deepEqual(await counts(),[26,26,26]);
  await lp('total1');assert.deepEqual(await counts(),[26,28,26]);await see(/分不清/);
  await lp('pan1');assert.deepEqual(await counts(),[28,24,28]);
  await lp('pan0','total0');assert.deepEqual(await counts(),[26,26,26]);
  return '39 颗分成三组各 13 颗，三种称量结果都留 26 种可能。加到 40 颗，两种分法都出现 28 种。';
 });
 await game('2-61','从 12 张船牌中取走 4、9 号，逐个切换四种记录方式。',async({lp,find,see})=>{
  await lp('card4','card9');await see(/6 种可能/);
  for(const k of ['和、个数','最小值、最大值']){
   await find('select').selectOption({label:k});await see(/记录也相同/);
  }
  await find('select').selectOption({label:'和、平方和'});await see(/只对应一对缺号/);
  return '只记和与平均值时有 6 对缺号符合。试过四种记录，只有和与平方和能在这次唯一确定缺号。';
 });
 await game('2-65','把帽色设成 1、1、1、0，比较直接取负数与按编号减去可见总和。',async ui=>{
  const {lp,find,assert}=ui;
  for(let i=0;i<4;i++)await setHat(ui,i,i===3?0:1,4);
  await lp('guess');assert.equal(await find('.lpYes').count(),0);
  await find('select').selectOption({label:'i−S'});await lp('guess');
  assert.equal(await find('.lpYes').count(),1);assert.equal(await find('[data-lp-act="hat3"] .lpYes').count(),1);
  await lp('hat2','guess');assert.equal(await find('[data-lp-act="hat0"] .lpYes').count(),1);
  return '猜 −S 时四只都没猜对。改为 i−S 后 3 号猜对。再换一顶帽子，改为 0 号猜对。';
 });

 // Chapter 2 hands-on games. Recount visible objects instead of relying on a badge.
 async function tickets(ui,n){
  const {sg,find,texts,see,assert}=ui;
  const order=seq(n,i=>'ticket'+((n-1-i*5+n*5)%n));
  await sg(...order);await see(/翻完了/);
  const boards=await texts('.sgLine > span');
  const scores=boards.map(v=>num(v)[0]);
  const actual=await Promise.all(order.map(id=>ui.read(key('sg',id))));
  const counted=[0,0];
  for(let i=0;i<n;i+=2)if(actual[i]===actual[i+1])counted['蓝金'.includes(actual[i])?0:1]++;
  assert.deepEqual(scores,counted);
  await sg('undo');assert.equal(await find('.sgTicket:enabled').count(),1);
  await sg(order.at(-1));assert.deepEqual(await texts('.sgLine > span'),boards);
  return scores;
 }
 await game('2-5','间隔五张翻完全部船票，逐对复算比分，再撤销重翻最后一张。',async ui=>{
  const [a,b]=await tickets(ui,24);ui.assert.equal(a-b,2);
  await ui.see(/阿橘比船长多 2 对/);
  return '蓝票配成 '+a+' 对，白票配成 '+b+' 对，阿橘正好多 2 对。';
 });
 await game('2-12','给甲写 012345，乙写 012678。移去乙的 0，再补回去。',async({sg,see,find,assert})=>{
  await sg(...seq(6,i=>'0-'+i),...[0,1,2,6,7,8].map(i=>'1-'+i));
  await see(/31 天都能摆出来/);
  await sg('1-0');assert.ok(await find('.sgYes').count()<31);
  assert.ok((await find('.sgCalendar span:not(.sgYes)').allInnerTexts()).includes('03'));
  await sg('1-0');assert.equal(await find('.sgYes').count(),31);
  return '两枚骰子共用 0、1、2 时能摆出 31 天。拿掉乙的 0，连 03 都摆不出，补回后恢复。';
 });
 await game('2-15','依次摸两红、两白、红白，观察红螺数，再把剩余海螺摸完。',async({sg,see,texts,assert})=>{
  const counts=async()=>num((await texts('.sgNest')).join(' '));
  await sg('take0','take0');assert.deepEqual(await counts(),[11,19]);
  await sg('take1','take1');assert.deepEqual(await counts(),[11,18]);
  await sg('take1','take0');assert.deepEqual(await counts(),[11,17]);
  await sg('undo','undo');assert.deepEqual(await counts(),[11,18]);
  await sg('finish');await see(/最后剩一枚红螺/);
  return '摸两红时红螺由 13 枚变成 11 枚，另两种摸法都不改变红螺数。最后剩一枚红螺。';
 });
 async function checkFlip(ui,n){
  const {sg,find,assert,see}=ui;
  assert.equal(await find('.sgFront').count(),0);
  await sg('open');await see(/都是 \d+ 枚/);
  const groups=async()=>Promise.all(['true','false'].map(x=>find('.sgFront[aria-pressed="'+x+'"]').count()));
  const after=await groups();assert.equal(after[0],after[1]);
  await sg('before');const before=await groups();
  assert.equal(before[0]+before[1],n);assert.equal(before[1],after[1]);assert.equal(n-before[0],after[0]);
  await sg('before','again');await see(/都是 \d+ 枚/);
  const next=await groups();assert.equal(next[0],next[1]);
  return [before[0],after[0],next[0]];
 }
 await game('2-18','自己拿走九枚并翻面，开灯核对两堆，再回看原样、同法再试。',async ui=>{
  await ui.sg(...seq(9,i=>'pick'+((3*i+1)%40)));
  const [a,b,c]=await checkFlip(ui,9);
  return '拿走的九枚原有 '+a+' 枚鱼面，翻后两堆各有 '+b+' 枚鱼面。换一批后两堆各有 '+c+' 枚。';
 });
 await game('2-19','从标着混装的筐摸一只，先故意换错标签，开筐后再修正。',async({sg,see,find,assert})=>{
  assert.ok(await find(key('sg','net0')).isDisabled());
  await sg('net2');await see(/摸到虾/,key('sg','net2'));
  await sg('tag0','tag1','check');await see(/没贴对/);
  await sg('retry','tag1','tag2','check');await see(/全贴对/);
  await see(/混装/,key('sg','net1'));
  return '混装筐摸出虾，改贴全虾。三筐全部核对成功，原来标蟹的筐确实是混装。';
 });
 await game('2-21','先给阿橘放 14 点，撤回换成 15 点，再把 16 张牌全部分到四堆。',async({sg,see,texts,assert})=>{
  await sg('put14');await see(/33/,key('sg','pile0'));
  await sg('back14','put15');await see(/34/,key('sg','pile0'));
  await sg(...[1,16,3,14,4,13,6,11,7,10,8,9].map(i=>'put'+i));
  await see(/四堆都是 34 点/);
  assert.deepEqual((await texts('.sgSum')).map(s=>num(s)[0]),[34,34,34,34]);
  return '阿橘拿 14 点只有 33 点，改拿 15 点后，四堆都是四张牌、34 点。';
 });
 await game('2-26','按两猫编号之和大于 8 才碰杯的规则连线，再试着让最后一只也碰杯。',async({sg,see,texts,assert})=>{
  for(let i=1;i<=8;i++)for(let j=i+1;j<=8;j++)if(i+j>8)await sg('cat'+i,'cat'+j);
  await see(/8 种/,'.sgRecords');
  assert.deepEqual((await texts('.sgSeat span')).map(v=>num(v)[0]),[0,1,2,3,4,4,5,6,7]);
  await sg('cat0','cat8');await see(/留一只/);
  await sg('undo','undo');await see(/8 种/,'.sgRecords');
  return '九只猫的次数是 0、1、2、3、4、4、5、6、7。尝试消掉最后一个 0 时，游戏保留了题目条件。';
 });
 await game('2-27','把所有猫调成互不认识，再让甲乙丙互相认识，轮流圈出两类三人组。',async({sg,read,see,assert,texts})=>{
  for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){
   await sg('cat'+i,'cat'+j);
   const feedback=await read('.sgNote');
   if(feedback.includes('现在认识了'))await sg('cat'+i,'cat'+j);
   else assert.match(feedback,/互不认识/);
  }
  await see(/20 组/,key('sg','trio0'));
  await sg('cat0','cat1','cat1','cat2','cat0','cat2');
  await see(/1 组/,key('sg','trio1'));await see(/10 组/,key('sg','trio0'));
  await sg('trio0');assert.equal((await texts('.sgHalo')).length,3);
  await sg('trio1');assert.deepEqual(await texts('.sgHalo span'),['甲','乙','丙']);
  return '全不认识时有 20 个陌生三人组。让甲乙丙彼此认识后，有 1 个全认识、10 个全陌生的三人组。';
 });
 await game('2-32','尝试让红色消失，比较红绿数量差，再碰一次绿蓝让红色重新出现。',async({sg,assert,find,texts,see})=>{
  const counts=async()=>num((await texts('.sgNest')).join(' '));
  await sg('take0');assert.ok(await find(key('sg','take0')).isDisabled());await sg('take1');
  for(let i=1;i<5;i++)await sg('take0','take1');
  assert.deepEqual(await counts(),[0,2,19]);await see(/0 − 2 = -2/,'.sgWatch');
  await sg('take1','take2');assert.deepEqual(await counts(),[2,1,18]);await see(/2 − 1 = 1/,'.sgWatch');
  await sg('watch');await see(/1 − 18 = -17/,'.sgWatch');
  return '红绿相遇五次后只剩 2 绿、19 蓝。绿蓝一碰又出现 2 红，红减绿从 −2 变为 1。';
 });
 await game('2-33','先从中间分，再重来逐枚分开，比较两次完整分堆的得分。',async({sg,see,find,assert})=>{
  await sg('cut6');await see(/36 分/,'.sgLine');
  await sg(...[3,9,2,10,1,4,5,7,8,11].map(i=>'cut'+i));
  await see(/66 分/,'.sgLine');await sg('reset',...seq(11,i=>'cut'+(i+1)));
  await see(/66 分/,'.sgLine');assert.equal(await find('.sgPile').count(),12);
  return '平分第一刀得 36 分，两种切法最终都分成 12 堆，得到 66 分。';
 });
 await game('2-34','先竖切、横切，再选另一块切。撤销重切一次，直到剩下 35 个小格。',async({sg,see,click,find,assert})=>{
  await sg('v4','h2','piece2','v1','undo');assert.equal(await find('.sgPiece').count(),3);
  await sg('v1');
  for(let i=3;i<34;i++){
   await click(find('.sgSeam').first());
   assert.equal(await find('.sgPiece').count(),i+2);
  }
  await see(/掰了 34 次/,'.sgLine');assert.equal(await find('.sgSeam').count(),0);
  return '每掰一次只增加一块。掰完 34 次正好有 35 块，没有剩余可切的缝。';
 });
 await game('2-35','先从 2 号岛出发至缺油，再从 4 号岛逐岛航行，检查每段油量。',async({sg,see,read,assert})=>{
  await sg('island1','sail','sail');await see(/缺 1 升/);
  await sg('island3');const fuel=[];
  for(const next of [4,0,1,2,3]){
   await sg('island'+next);fuel.push(num(await read('.sgCabin'))[0]);
  }
  assert.deepEqual(fuel,[6,4,1,2,0]);await see(/跑完一圈，剩 0 升/);
  return '从 2 号岛出发到 3 号岛后还缺 1 升才能继续。从 4 号岛出发各段后余油为 6、4、1、2、0 升。';
 });
 await game('2-41','将金银票逐对翻完，用每一对的颜色重新计分，最后一张撤销再翻。',async ui=>{
  const [a,b]=await tickets(ui,36);ui.assert.equal(a,b);await ui.see(/平局/);
  return '36 张票都翻完了，双方各得 '+a+' 分，没有奖金。';
 });
 await game('2-50','换两次航线，分别从累计净油量最低处的下一座岛出发，逐段验算。',async({sg,see,read,texts,assert})=>{
  const sizes=[],starts=[];
  for(let j=0;j<3;j++){
   if(j)await sg('new');
   const prefix=(await texts('.sgPrefix span')).map(s=>Number(s.split(' ').at(-1).replace('−','-')));
   const deltas=(await texts('.sgIsland b')).map(s=>Number(s.replace('＋','').replace('−','-')));
   const i=prefix.indexOf(Math.min(...prefix));let fuel=0;
   sizes.push(prefix.length);starts.push(i+1);
   await sg('island'+i);
   for(let k=0;k<prefix.length;k++){
    await sg('sail');fuel+=deltas[(i+k)%prefix.length];assert.ok(fuel>=0);
    assert.equal(num(await read('.sgCabin'))[0],fuel);
   }
   await see(/跑完一圈，剩 0 升/);
  }
  assert.deepEqual(sizes,[5,6,4]);
  return '在 5、6、4 岛三条航线上，分别从 '+starts.join('、')+' 号岛出发，沿路没缺油，绕回起点时油量都为 0。';
 });
 await game('2-51','第一局先取两红，换到第二局取红白。交替回到两局，各摸至最后一枚。',async({sg,see,texts,assert})=>{
  await sg('take0','take0');await see(/红螺 14/,key('sg','take0'));
  await sg('round1','take0','take1');await see(/红螺 15/,key('sg','take0'));
  await sg('finish');await see(/最后剩一枚红螺/);
  await sg('round0');await see(/红螺 14/,key('sg','take0'));
  await sg('finish');await see(/最后剩一枚白螺/);
  assert.deepEqual(await texts('.sgTab'),['第一局 · 白螺','第二局 · 红螺']);
  return '两局可以交替继续。最初 16 枚红螺的局留下白螺，15 枚红螺的局留下红螺。';
 });
 await game('2-52','先摸原标虾的筐并开筐核实，再换一批，从混装筐取样后交换标签。',async({sg,find,read,see,assert})=>{
  await sg('net0');assert.equal(await find('.sgNet:enabled').count(),0);
  await sg('check','redeal','net2');const sample=await read(key('sg','net2'));
  assert.match(sample,/摸到虾|摸到蟹/);
  await sg('tag0','tag1',sample.includes('虾')?'tag1':'tag0','tag2','check');
  await see(/全贴对了/);
  return '每批只能摸一次。这一批从混装筐'+sample.trim()+'，把它改贴为全'+sample.trim().at(-1)+'，另外两筐也都贴对了。';
 });
 await game('2-59','先取 12 枚翻面，回退补到 13 枚，再开灯、还原和换一批核对。',async ui=>{
  const {sg,see}=ui;
  await sg(...seq(12,i=>'pick'+(i*3)),'flip0','open');await see(/分别有/);
  await sg('undo','pick36');
  const [a,b,c]=await checkFlip(ui,13);
  return '取 12 枚翻面时两堆不同。取 13 枚时原有 '+a+' 枚正面，翻后两堆各 '+b+' 枚。换一批各 '+c+' 枚。';
 });
 await game('2-64','把金币增到 9 枚，先切成 3、6 两堆，再将左右两堆分别切完。',async({sg,see,texts,assert})=>{
  await sg('plus','cut3','cut6','cut2');
  assert.deepEqual(num((await texts('.sgScores span')).join(' ')),[18,2,9]);
  await sg('cut1','cut4','cut5','cut7','cut8');
  assert.deepEqual(num((await texts('.sgScores span')).join(' ')),[18,3,15]);await see(/18 ＋ 3 ＋ 15 ＝ 36 分/);
  return '第一刀 18 分，左堆再得 3 分，右堆再得 15 分，三项相加是 36 分。';
 });

 // Weighing, fuses, pressure tests and the two shores.
 await game('2-6','甲点两端、乙点一端。先试乙继续单头烧，再撤销改为点另一端。',async({hg,see,find,assert})=>{
  assert.ok(await find(key('hg','wait')).isDisabled());
  await hg('ignite00','ignite01','ignite10','wait');
  await see(/24 分钟烧完/,'.hgAshEnd');
  await hg('wait');await see(/48 分钟/);
  await hg('back','ignite11','wait');await see(/36 分钟/);
  await see(/24 分钟烧完.*36 分钟烧完/,'.hgAshEnd');
  return '甲在第 24 分钟烧完。乙单头烧用 48 分钟，甲烧完时点燃乙的另一端，总计只用 36 分钟。';
 });
 await game('2-7','先试两盘颗数不一样，再重来，每次从尚未排除的珍珠里分两盘称。',async({hg,see,texts,assert})=>{
  await hg('bead0','bead1','pan2','bead2','weigh');
  await see(/两盘颗数不同.*15 颗/);await hg('again');
  const beads=async()=>(await texts('.hgBead:not(.hgOrdinary)')).map(Number);
  const results=[];
  for(const [perPan,left] of [[5,5],[2,2],[1,1]]){
   const candidates=await beads();
   if(perPan<5)await hg('clear');
   await hg('pan1',...candidates.slice(0,perPan).map(i=>'bead'+(i-1)),'pan2',...candidates.slice(perPan,2*perPan).map(i=>'bead'+(i-1)),'weigh');
   assert.equal((await beads()).length,left);results.push(left);
  }
  await see(/第 3 次.*号最重/);
  return '两盘不等量时没排除任何一颗。等量比较后依次剩下 '+results.join('、')+' 颗，第三次锁定 '+(await beads())[0]+' 号。';
 });
 await game('2-14','先只挂甲锁把箱子多寄一个来回，再重来按挂锁、加锁、逐把解锁操作。',async({hg,see,find,assert})=>{
  assert.ok(await find(key('hg','send')).isDisabled());
  await hg('lock','send');assert.equal(await find(key('hg','open')).count(),0);
  await hg('send','send','lock','send','lock','send','lock','open');await see(/共寄 5 趟/);
  await hg('again','lock','send','lock');await see(/甲、乙的锁/);
  await hg('send','lock');await see(/乙的锁在箱上/);
  await hg('send','lock','open');await see(/共寄 3 趟/);
  return '绕路时共寄 5 趟。乙收到箱子后加锁寄回，甲解锁再寄，乙第 3 趟就能开箱。';
 });
 await game('2-16','先进仓看冷灯泡，再让甲开很久、关甲开乙，进仓试猜，撤销改选。',async({hg,see,texts,assert})=>{
  await hg('enter');await see(/没有一盏/);
  await hg('again','flip0','pause','flip0','flip1','enter');
  assert.deepEqual((await texts('.hgBulb strong')).sort(),['亮但凉','灭且凉','灭但热'].sort());
  await hg('guess2');await see(/丙.*灭且凉.*甲的灯灭了/);
  await hg('back','guess0');await see(/对了.*甲的灯/);
  return '不加热时找不到灭而有余温的灯。依题操作后甲灯灭但热，乙灯亮但凉，丙灯灭且凉。';
 });
 await game('2-23','先看全是真币时的读数，再分别假设第 4 或第 5 袋是假币，比较轻重。',async({hg,see})=>{
  await see(/216 克/,'.hgDigital');
  await hg('bag3');await see(/212 克/,'.hgDigital');
  await hg('bag4','fake7');await see(/221 克/,'.hgDigital');
  await hg('fake5');await see(/211 克/,'.hgDigital');await see(/重量相同/);
  return '真币共 216 克。第 5 袋每枚 7 克时是 221 克，每枚 5 克时正好是 211 克。';
 });
 await game('2-24','走完逐次缩小步长的安全路线，再试两次都碎的坏路线，撤销后走首测就碎的情况。',async({hg,find,see,assert})=>{
  async function testAt(n){
   const bar=find('[data-hg-pressure]');
   const high=+(await bar.getAttribute('max')),low=+(await bar.getAttribute('min'));
   assert.ok(n>=low&&n<=high);
   const end=n-low>high-n;
   await bar.press(end?'End':'Home');
   for(let k=0;k<(end?high-n:n-low);k++)await bar.press(end?'ArrowLeft':'ArrowRight');
   assert.equal(Number(await bar.inputValue()),n);
   await hg('test');
  }
  for(const n of [8,15,21,26,30,33,35,36])await testAt(n);
  await see(/36 档都安全/);await see(/8 次/,'.hgTank');
  await hg('again');await testAt(36);await testAt(10);
  await see(/用完.*不能确定/);
  await hg('back','back');await testAt(8);await see(/8 档碎了/,'.hgTank');
  for(let n=1;n<=7;n++)await testAt(n);
  await see(/第 7 档起必碎/);await see(/8 次/,'.hgTank');
  return '先试 36 和 10 档会用光浮标。改从 8 档开始，两种情况都用 8 次，分别确定了全部安全和第 7 档起必碎。';
 });
 await game('2-29','先让每袋都是 10 克，再把第四袋调重，第二袋调轻，最后调第一袋。',async({hg,see})=>{
  await see(/400 克/,'.hgDigital');await hg('coin311');await see(/427 克/,'.hgDigital');
  await hg('coin19');await see(/424 克/,'.hgDigital');
  await hg('coin011');await see(/425 克/,'.hgDigital');await see(/重量相同/);
  await hg('back');await see(/424 克/,'.hgDigital');await hg('coin011');await see(/重量相同/);
  return '各袋单枚重量依次设成 11、9、10、11 克，总重从 400 克调到 425 克。';
 });
 await game('2-43','先只打开甲乙，验证能否分清。再等待后关乙开丙，根据进仓看到的亮度和温度猜接线。',async({hg,see,texts,read,assert})=>{
  await hg('flip0','flip1','enter');await see(/无法分辨/);
  await hg('back','pause','flip1','flip2','enter');
  const mapping=['亮且热','灭但热','亮但凉','灭且凉'];
  const state=await read('.hgBulb strong');
  assert.ok(mapping.includes(state));
  await hg('guess'+mapping.indexOf(state));await see(/对了/);
  assert.deepEqual(await texts('.hgBulb strong'),mapping);
  return '只开甲乙还分不清。按题意操作，四个开关依次对应亮且热、灭但热、亮但凉、灭且凉。';
 });
 async function setSample(ui,amounts){
  for(const [i,x] of amounts.entries()){
   const input=ui.find(key('hg-n',i));await input.fill(String(x));ui.assert.equal(Number(await input.inputValue()),x);
  }
 }
 async function verifyScale(ui,counts){
  const weights=(await ui.texts('.hgWeights b')).map(Number);
  ui.assert.equal(weights.length,5);
  const grams=weights.reduce((t,g,i)=>t+counts[i]*g,0);
  ui.assert.equal(num(await ui.read('.hgDigital strong'))[0],grams);
  return grams;
 }
 await game('2-48','先试每箱一枚，再尝试超量、共取 120 枚，最后增加一枚重新称。',async ui=>{
  const {hg,see,find,assert}=ui;
  await hg('weigh');await see(/243 种组合只有 11 个读数/);
  await hg('next');await find(key('hg-n',4)).fill('101');
  assert.ok(await find(key('hg','weigh')).isDisabled());await see(/0 到 100 枚/);
  await setSample(ui,[1,3,9,27,80]);await hg('weigh');await see(/243 种组合只有/);
  const count=num(await ui.read('.gameStatus')).at(-1);
  assert.ok(count<243);
  await hg('next','more4');await see(/取 121 枚/,'.hgSum');
  await hg('weigh');await see(/243 种组合全能分清/);
  await verifyScale(ui,[1,3,9,27,81]);
  return '总共取 120 枚时只有 '+count+' 个读数。改取 1、3、9、27、81 枚后，121 枚能分清 243 种组合。';
 });
 await game('2-56','先剪掉甲的四分之一并鸣笛，再试甲烧完就鸣笛，最后补点乙的另一端。',async({hg,see})=>{
  await hg('cut','ignite00','wait','horn');await see(/第 34 分钟鸣笛.*晚了 4 分钟/);
  await hg('again','ignite00','ignite01','ignite10','wait','horn');await see(/第 20 分钟鸣笛.*早了 10 分钟/);
  await hg('back','ignite11','wait','horn');await see(/第 30 分钟鸣笛.*准时/);
  return '剪短甲后这次晚了 4 分钟。完整甲两头烧完时才过 20 分钟，再点乙的另一端后恰好第 30 分钟鸣笛。';
 });
 await game('2-62','每袋先取一枚，重复试称验证是否增加信息，再重来改用五个不同的取样数。',async ui=>{
  const {hg,see,read,assert}=ui;
  await hg('weigh');await see(/剩 51 种可能/);
  const first=await read('.hgDigital strong');
  await hg('next','weigh');assert.equal(await read('.hgDigital strong'),first);
  await see(/剩 51 种可能/);await hg('again');
  const samples=[1,3,9,27,81];await setSample(ui,samples);await hg('weigh');await see(/称了 1 次，五袋都确定/);
  const grams=await verifyScale(ui,samples);
  return '每袋一枚，称两次仍有 51 种可能。改取 1、3、9、27、81 枚，一次就能确定五袋重量，复算总重为 '+grams+' 克。';
 });

 // Votes, ship races, lighthouse visits and bridge crossings.
 await game('2-1','给丙一枚就投票，未通过后让乙接手。重新开局再给丙和戊各一枚。',async({press,see,assert,texts})=>{
  await press('crew-mate="2"','vote');await see(/29 枚.*2 票，未通过/,'.crewHead');
  await press('next-captain');await see(/乙当船长/,'.crewHead');
  await press('crew-reset','crew-mate="2"','crew-mate="4"','vote');
  await see(/28 枚.*3 票，通过/,'.crewHead');
  assert.deepEqual(await texts('.crewMates b'),['赞成','反对','赞成','反对','赞成']);
  return '只给丙一枚时甲仅获 2 票。丙和戊各拿一枚，甲保留 28 枚，以 3 票通过。';
 });
 await game('2-3','试两猫同返、撤销和绕路，再让两只最慢的猫同行，逐趟核对记录。',async({press,find,read,click,texts,assert,see})=>{
  const step=async(a,...rest)=>{
   await press(...[a,...rest].map(i=>'cross-cat="'+i+'"'),'cross');
   await find('.crossTime:enabled').waitFor();
   return num(await read('.crossTime'))[0];
  };
  await press('cross-cat="0"','cross-cat="1"');assert.ok(await find('[data-cross-cat="2"]').isDisabled());
  await press('cross');await find('.crossTime:enabled').waitFor();
  assert.equal(await step(0,1),6);
  await press('undo');await see(/^3 分钟/,'.crossTime');
  assert.ok(await find('[data-cross-cat="2"]').isDisabled());
  for(const trip of [[0],[0,2],[0],[0,3]])await step(...trip);
  await see(/25 分钟/,'.crossTime');await see(/到岸/,'.crossGain');
  await press('cross');await see(/^0 分钟/,'.crossTime');
  const times=[];
  for(const trip of [[0,1],[0],[2,3],[1],[0,1]])times.push(await step(...trip));
  assert.deepEqual(times,[3,4,16,19,22]);await see(/最快/,'.crossGain');
  await click('.crossTime');const turns=await texts('.crossLog li');
  assert.deepEqual(turns.map(line=>num(line).at(-1)),[3,1,12,3,3]);
  assert.deepEqual(turns.map(line=>line.includes('右岸')),[true,false,true,false,true]);
  return '让最快的猫分别陪两只慢猫过桥要 25 分钟。两只慢猫同行时五趟分别用 3、1、12、3、3 分钟，共 22 分钟。';
 });
 await game('2-9','先误选 A4，查看比它快的船。撤销后按组内顺序和冠军赛结果圈出候选。',async({press,assert,find,see,texts})=>{
  await press('boat="3"');await see(/3 艘.*A4 快/);
  await press('race');await see(/还有/);await press('race-undo');
  assert.ok(await find('[data-boat="0"]').isDisabled());
  await press(...[1,2,4,5,8].map(i=>'boat="'+i+'"'),'race');
  await see(/全找到了.*5 艘/);
  assert.deepEqual(await texts('.raceFleet [aria-pressed="true"] span'),['A2','A3','B1','B2','C1']);
  return 'A4 已经落后三艘。排除 A1 后，A2、A3、B1、B2、C1 五艘仍可能进前三。';
 });
 const visits=async(ui,ids)=>ui.press(...ids.map(i=>'visit="'+i+'"'));
 await game('2-20','让伙伴在灯亮时误入、反复进塔，再让七只伙伴依次开灯，由阿橘关灯计数。',async ui=>{
  const {press,see}=ui;
  await visits(ui,[1,2,1,0,1,0]);await see(/记了 1 次/,'.towerScene');
  await visits(ui,[2,0,3,0,4,0,5,0,6,0]);
  await see(/记了 6 次.*7\s*\/\s*8/,'.towerScene');
  await visits(ui,[7,0]);await see(/报齐了/);
  await press('backtrack');await see(/灯亮.*6 次/,'.towerScene');await visits(ui,[0]);
  await see(/记了 7 次.*8\s*\/\s*8/,'.towerScene');
  return '同一只伙伴反复进塔不会重复计数。关灯 6 次时还差一只，第 7 次关灯后八只都来过。';
 });
 await game('2-38','先给乙丁各一枚，再重分给丙戊。用增减按钮试分，查看谁赞成。',async({press,see,texts,assert})=>{
  await press('crew-mate="1"','crew-mate="3"','vote');await see(/1 票，未通过/,'.crewHead');
  await press('crew-reset','crew-mate="2"','more','less','crew-mate="4"','vote');
  await see(/38 枚.*3 票，通过/,'.crewHead');
  assert.deepEqual((await texts('.crewMates strong')).map(Number),[38,0,1,0,1]);
  await press('crew-mate="3"');await see(/反对/);
  await press('crew-mate="2"');await see(/赞成/);
  return '甲同样留 38 枚，给乙和丁时只有甲赞成，改给丙和戊后有 3 票通过。';
 });
 await game('2-40','按船号交错分五组比赛。让组冠军比第六场，再让仍可能排第二、三的五艘船比第七场。',async({press,click,read,see,assert,find,texts})=>{
  const race=async boats=>{
   await press(...boats.map(b=>'boat="'+(b-1)+'"'),'race');
   const result=await read('.gameStatus');
   return result.includes('场')?num(result).slice(1):num(result);
  };
  await press('boat="4"','boat="0"','race','race-undo');
  await see(/已赛 0 场/,'.crewHead');
  const heats=[];
  for(let i=1;i<=5;i++){
   const group=seq(5,j=>i+j*5),result=await race(group);
   assert.deepEqual(result.slice().sort((a,b)=>a-b),group);heats.push(result);
  }
  const champs=await race(heats.map(h=>h[0]));
  const [a,b,c]=champs.slice(0,3).map(winner=>heats.find(h=>h[0]===winner));
  const others=[a[1],a[2],b[0],b[1],c[0]];
  await see(/已赛 6 场.*6 艘/,'.crewHead');
  const podium=await race(others);
  await see(/已赛 7 场.*前三名已确定/,'.crewHead');await see(/前三名/);
  await click('summary');await find('ol li').last().waitFor();
  const lines=await texts('ol li');assert.equal(lines.length,7);
  assert.deepEqual(podium,[a[0],...num(lines[6]).slice(0,2)]);
  return '第六场后还剩 6 艘候选。第七场决出第二、第三名，全场前三是 '+podium.join('、')+' 号船，和比赛记录一致。';
 });
 await game('2-55','先分给四名伙伴，投票失败后再多给一名伙伴 1 枚。',async({press,see,texts,assert})=>{
  await press(...[2,4,6,8].map(i=>'crew-mate="'+i+'"'),'vote');
  await see(/56 枚.*5 票，未通过/,'.crewHead');
  await press('vote','crew-mate="10"','vote');await see(/55 枚.*6 票，通过/,'.crewHead');
  const shares=(await texts('.crewMates strong')).map(Number);
  assert.deepEqual(shares,[55,0,1,0,1,0,1,0,1,0,1]);
  return '船长留 56 枚时共 5 票，差一票。给 3、5、7、9、11 号各一枚，保留 55 枚，6 票通过。';
 });
 await game('2-60','尝试每次见灭就开、只在头两次中的某一次尝试，再用每只伙伴首次见灭才开的规则报齐。',async ui=>{
  const {find,see,press}=ui;
  const rule=i=>find('select').selectOption({index:i});
  await rule(1);await visits(ui,seq(9,()=>[1,0]).flat());await see(/误报.*8 只没来过/);
  await press('backtrack');await see(/记了 8 次/,'.towerScene');
  await rule(2);await visits(ui,[1,2]);await see(/2 号错过/);
  await rule(3);await visits(ui,[1,1,2,2]);await see(/2 号错过/);
  await rule(0);await visits(ui,[1,2,0,1,0]);
  await see(/记了 1 次/,'.towerScene');
  await visits(ui,seq(8,i=>[i+2,0]).flat());
  await see(/报齐了/);await see(/记了 9 次.*10\s*\/\s*10/,'.towerScene');
  return '每次见灭就开时，只有两只来过也会报齐。限定某一次进塔会错过开灯机会。首次见灭才开时，第 9 次关灯全员到齐。';
 });
};
