// Real input through the quiz, with visible decisions and outcome checks for each board.
'use strict';
module.exports=async function play(t){
 const run=(id,title,visit)=>t.run(id,title,async ctx=>{
  const {assert,find,read,click,page}=ctx;
  const key=value=>find('[data-pp-act="'+value+'"]');
  async function tap(...values){for(const value of values)await click(key(value))}
  const text=async()=>read();
  const has=async pattern=>assert.match(await text(),pattern,id+' '+pattern);
  // Operate only the visible control. PageUp increments vary with the range.
  const slide=async(sel,to)=>{
   const control=find(sel);
   await control.focus();
   const get=async()=>Number(await control.inputValue());
   if(await get()>to)await control.press('Home');
   let v=await get();
   if(to-v>10){
    await control.press('PageUp');
    const step=await get()-v;
    if(step>0)for(let j=v+step;j+step<=to;j+=step)await control.press('PageUp');
   }
   v=await get();
   for(let i=0;i<Math.abs(to-v);i++)await control.press(to>v?'ArrowRight':'ArrowLeft');
   assert.equal(await get(),to);
  };
  const point=async(sel,x,y)=>{
   const el=find(sel);
   await el.scrollIntoViewIfNeeded();
   const rect=await el.boundingBox();
   const position={x:rect.width*x,y:rect.height*y};
   if(page.viewportSize().width<600)await el.tap({position});else await el.click({position});
  };
  return visit({...ctx,key,tap,text,has,slide,point});
 });
 await run('4-4','让第一只猫占错座，再试两种空座选择',async({tap,has,key,assert})=>{
  await tap(4);await has(/5 号猫的座位被占/);assert.ok(await key(4).isDisabled());
  await tap(8);await has(/9 号猫的座位被占/);
  await tap(11,0);await has(/12 号座被 9 号猫占了/);
  await tap('undo','undo',0);await has(/12 号猫坐回了自己的座位/);
  return '1 号选 5，5 号选 9。让 9 号选 12 时末猫坐错，改选 1 时末猫坐对。';
 });
 await run('4-5','转动半圆网，让网边贴住首枚浮标',async({tap,has,point,find,assert,read})=>{
  assert.equal(await find('.ppNet text[font-size="17"]').textContent(),'2 / 4');
  await point('.ppNet',.69,.17);await has(/一网全收/);
  await tap('next');await has(/还有 1 枚在网外/);
  await find('.ppNet').press('ArrowLeft');await has(/一网全收/);
  assert.equal(await find('.ppNet text[font-size="17"]').textContent(),'4 / 4');
  return '手动把网边对齐 1 号，四枚都罩住。前进一枚漏掉 1 号，退回后全收。';
 });
 async function assign({tap,has,find,assert},count){
  // First teach too few cats. Then assign one skill to each complement.
  const cohort=count===5?3:4,groups=[];
  for(let mask=1;mask<(1<<count);mask++){
   const group=Array.from({length:count},(_,i)=>i).filter(i=>mask&(1<<i));
   if(group.length===cohort)groups.push(group);
  }
  await tap(0,'teach');await has(/搭班缺技能/);
  await tap('undo');await has(/点选学这项技能的猫/);
  for(const group of groups)await tap(...group,'teach');
  await has(/两条要求都满足/);
  await has(new RegExp('已分配 '+groups.length+' 项'));
  const tasks=await find('.ppPupil b').allTextContents();
  assert.deepEqual(tasks,Array(count).fill((count===5?6:20)+' 项'));
  await tap('inspect','remove0');await has(/能做完全部活/);
  await tap(...groups[0],'teach','inspect');await has(/两条要求都满足/);
  return '先只教一只猫，发现别组缺技能。给每组 '+cohort+' 只猫各教一项后满足要求，共 '+groups.length+' 项，每只猫会 '+tasks[0]+'。';
 }
 await run('4-10','实际分配五只猫的技能，再删除和补回一项',ctx=>assign(ctx,5));
 await run('4-11','把最强两艘船从同半区换到不同半区',async({tap,has,assert,key})=>{
  await tap('race');await has(/2 号在半区赛出局/);
  await tap('undo',2,3,'race');await has(/决赛是 1 号对 2 号/);
  assert.equal(await key('race').count(),0);
  return '1、2 号同区时 2 号提前出局。把 2、3 号换位后，决赛变成 1 号对 2 号。';
 });
 await run('4-12','先送对一箱，再试两种不同的全错送法',async({tap,has})=>{
  await tap(0,2,3,1);await has(/送对了 1 箱/);
  await tap('reset',1,0,3,2);await has(/已找到 1 种/);
  await tap('undo',2);await has(/已找到 1 种/);
  await tap('reset',1,2,3,0);await has(/已找到 2 种/);
  return '两两互换和四家轮换都能全错，重放同一顺序不会重复计数。';
 });
 await run('4-19','比较只在等概率时公平和对任何偏向都公平的规则',async({tap,has})=>{
  await tap(0,3,3,'p2');await has(/甲先走 50%，乙先走 50%/);
  await tap('p1');await has(/甲先走 10%，乙先走 90%/);
  await tap('reset',1,2,2,'p3');await has(/甲先走 50%，乙先走 50%/);await has(/任何比例都公平/);
  return '红灯占 25% 时，按同色分船只有甲 10%、乙 90%。改为红蓝选甲、蓝红选乙，红灯占 75% 时仍各半。';
 });
 await run('4-21','比较相邻队位，再逐位抽到首次重复',async({tap,has,find,assert,read})=>{
  await tap(3);await has(/18%/);
  await tap(5);await has(/20.16%/);
  await tap(4);await has(/21.6%/);
  await tap('draw','run');
  const values=await find('.ppRule b').allTextContents(),shown=values.filter(x=>x!=='·');
  const winner=shown.length,previous=shown.indexOf(shown.at(-1))+1;
  assert.ok(previous<winner&&new Set(shown.slice(0,-1)).size===winner-1);
  assert.match(await read(),new RegExp('第 '+winner+' 位免单，和第 '+previous+' 位相同'));
  return '第 3、4、5 位的机会为 18%、21.6%、20.16%。本局第 '+winner+' 位重复了第 '+previous+' 位的图案。';
 });
 await run('4-26','改变开头一盏灯，比较获胜的按键者',async({tap,has})=>{
  await tap('红','蓝');await has(/小白赢了/);
  await tap('reset','蓝','红','蓝');await has(/阿橘赢了/);
  return '红蓝由小白按出最后一盏。开头先闪一次蓝灯后，轮到阿橘获胜。';
 });
 await run('4-30','三盏金灯试集中和均分两种摆法',async({tap,has})=>{
  await tap(0,1,2);await has(/有船没有金灯/);
  await tap('undo','undo',3,6);await has(/已找到 1 种/);
  await tap(6,7);await has(/已找到 2 种/);
  await tap(7,6);await has(/这组排过了/);
  return '三盏放一船不能通过，三船各一盏可通过。第三艘换一个灯位算新方案，换回来没有重复计数。';
 });
 async function walk({tap,has,key,assert},start,max,expected){
  const left=Array(start).fill('left'),right=Array(max-start).fill('right');
  if(start>1){await tap('left','right');await has(/已走 2 步/)}else await tap('right');
  await tap('undo','reset',...left);await has(expected[0]);assert.equal(await key('left').count(),0);
  await tap('undo');assert.ok(await key('right').isEnabled());
  await tap('reset',...right);await has(expected[1]);assert.equal(await key('random').count(),0);
  await tap('sample');await has(/随机试 1,000 局/);
 }
 await run('4-31','从三箱冰出发，分别走到空仓和满仓',async ctx=>{
  await walk(ctx,3,8,[/空仓.*已走 3 步/,/满仓.*已走 5 步/]);
  return '连取 3 次空仓，撤销后能继续，重来连存 5 次满仓。';
 });
 await run('4-32','调整海鸥落船顺序并核对路径机会',async({tap,has,read,key,assert})=>{
  await tap(0);assert.match(await read(key(0)),/2\/3/);assert.match(await read(key(1)),/1\/3/);
  await tap(0,1,1);await has(/1\/30/);
  await tap('reset',0,1,0,1);await has(/东船 3 只/);await has(/西船 3 只/);await has(/1\/30/);
  return '连选东东西西和交替选东西东西，终点都是各 3 只，指定顺序的概率都为 1/30。';
 });
 await run('4-35','直接点时间图，再调到恰好相差十分钟',async({point,slide,has})=>{
  await point('.ppGeo svg',.2,.1);await has(/错过了/);
  await slide('[data-pp-cut=a]',5);await slide('[data-pp-cut=b]',15);await has(/碰面了，先到的等了 10 分钟/);
  await slide('[data-pp-cut=b]',16);await has(/相差 11 分钟/);
  return '12 点 05 分和 12 点 15 分能碰面。晚到的小白改为 12 点 16 分后错过。';
 });
 await run('4-36','改变两处切点，试出三角形的临界长度',async({slide,has,point})=>{
  await point('.ppCord svg',.1,.82);await has(/最长的一段太长了/);
  await slide('[data-pp-cut=a]',25);await slide('[data-pp-cut=b]',75);await has(/25、50、25.*只能拉成直线/);
  await slide('[data-pp-cut=b]',74);await has(/25、49、26.*可以合拢/);
  return '三段长 25、50、25 时只能排成直线。把第二刀移到 74，三段可以围成三角形。';
 });
 await run('4-40','把六个绳头分别系成三个环和一个环',async({tap,has,key,assert})=>{
  await tap(0,1,2,3,4,5);await has(/围成 3 个环/);
  await tap('undo');assert.ok(await key(4).isEnabled());assert.ok(await key(0).isDisabled());
  await tap('reset',0,2,3,4,5,1);await has(/围成 1 个环/);
  return '每根绳首尾相系得到 3 个环。改系 A–C、D–E、F–B 后三根绳只围成 1 个环。';
 });
 await run('4-50','移动小蟹、改方向、回看碰撞并跑到桥清空',async({find,click,page,read,assert,has})=>{
  const red=find('[data-crab="0"]'),green=find('[data-crab="2"]'),seek=find('.pierSeek input');
  await red.scrollIntoViewIfNeeded();
  const rect=await red.boundingBox(),rail=await find('.pierRail').boundingBox();
  const cx=rect.x+rect.width/2,cy=rect.y+rect.height/2;
  await page.mouse.move(cx,cy);await page.mouse.down();await page.mouse.move(cx+rail.width/8,cy,{steps:8});await page.mouse.up();
  assert.match(await red.getAttribute('aria-label'),/在 2 米处，向右/);
  await click(red);assert.match(await red.getAttribute('aria-label'),/在 2 米处，向左/);
  await click(red);await click(green);assert.match(await green.getAttribute('aria-label'),/向左/);
  await click('[data-run]');await page.waitForTimeout(320);await click('[data-run]');await has(/继续/);
  await seek.press('Home');await seek.press('PageUp');
  assert.match(await red.getAttribute('aria-label'),/向左/);
  await seek.press('End');await has(/全部离桥/);
  assert.equal(await read('.pierTop output'),'6.50 秒');
  assert.equal(await find('[data-crab]:visible').count(),0);
  await click('[data-rewind]');await has(/0.00 秒/);
  assert.equal(await find('[data-crab]:visible').count(),4);
  await click('[data-run]');await find('.pierTop span').filter({hasText:'全部离桥'}).waitFor({timeout:12000});
  await click('[data-sample]');const average=await read('.pierMean output');assert.match(average,/1,000 次平均 [0-8]\.\d\d 秒/);
  return '把红蟹拖到 2 米处，让绿蟹向左走。红蟹相撞后向左，整桥用 6.50 秒清空。另跑 '+average+'。';
 });
 await run('4-52','缩短围网后逐枚换起点，再换一组浮标',async({tap,has,read,find,assert})=>{
  await tap('next');await has(/一网全收/);await tap('span');await has(/1\/3 圈/);
  const seen=[];
  for(let i=0;i<4;i++){
   const value=await find('.ppNet text[font-size="17"]').textContent();
   seen.push(Number(value.split(' ')[0]));await tap('next');
  }
  assert.equal(Math.max(...seen),3);
  await tap('count');await has(/5 枚浮标/);
  await tap('prev','next');assert.match(await find('.ppNet text[font-size="17"]').textContent(),/\/ 5/);
  return '原来四枚浮标用半圈网能全罩住，缩成三分之一圈后逐个试起点，最多罩住 3 枚。换成 5 枚后仍可转网。';
 });
 await run('4-55','给七只猫分完三十五项技能，逐只查验',ctx=>assign(ctx,7));
 await run('4-56','八强每轮重配，比较决赛会师与首轮相遇',async({tap,has,key,assert})=>{
  await tap(0,1);await has(/最强两船在 8 强赛就碰面了/);
  await tap('undo');assert.ok(await key(0).isEnabled());
  await tap(0,7,1,6,2,5,3,4);await has(/4 强/);
  await tap(0,3,1,2);await has(/决赛/);
  await tap(0,1);await has(/1 号船夺冠/);await has(/最强两船在决赛相遇/);
  return '八强先让 1、2 号相遇，再撤销重配。分开两船直到决赛，最终 1 号夺冠。';
 });
 await run('4-64','比较偏向取冰时的两个终点',async ctx=>{
  await ctx.has(/取冰 2\/3/);await ctx.has(/存冰 1\/3/);
  await walk(ctx,2,6,[/空仓.*已走 2 步/,/满仓.*已走 4 步/]);
  return '取、存机会分别是 2/3、1/3。连取 2 次空仓，换成连存 4 次满仓。';
 });
 await run('4-65','让七十八只海鸥轮流落船，再改最后一只的去向',async({tap,has,key,assert})=>{
  for(let i=0;i<39;i++)await tap(0,1);
  await has(/东船 40 只/);await has(/西船 40 只/);assert.equal(await key('fast').count(),0);
  await tap('undo',0);await has(/东船 41 只/);await has(/西船 39 只/);
  await tap('undo',1);await has(/东船 40 只/);
  return '交替安排 78 只海鸥后两船各 40 只。把最后一只改到东船后是 41 比 39，撤销可恢复。';
 });
 for(const id of ['4-71','4-72'])await run(id,'移动冰铺断货日，比较全重合与全错开',async({tap,has})=>{
  const corr=id==='4-72';
  await has(corr?/相关系数为 0。/:/至少一家断货 6 天/);
  await tap('0-1','0-0');await has(corr?/相关系数为 0.5/:/至少一家断货 5 天/);
  await tap('0-0','0-1','0-2','0-3');await has(corr?/相关系数为 -0.5/:/至少一家断货 7 天/);
  await has(/冰铺断货 2 天/);await has(/鱼铺断货 5 天/);
  return corr?'两店各自断货天数不变，重叠 2、1、0 天时相关系数依次为 0.5、0、−0.5。':'两店各自断货天数不变，重叠 2 天时至少一家缺货 5 天，完全错开时缺货 7 天。';
 });
 await run('4-87','按红三蓝二白一排列，检查重复和换位',async({tap,has,key,assert})=>{
  await tap(0,0,0);assert.ok(await key(0).isDisabled());
  await tap(1,1,2);await has(/已找到 1 种/);
  await tap('undo',2);await has(/这组排过了/);
  await tap('undo','undo',2,1);await has(/已找到 2 种/);
  return '红红红蓝蓝白算一种，重新放同一盏白灯不重复计数。交换最后两盏后算第二种。';
 });
 await run('4-88','固定蓝灯位置，只换蓝光种类',async({tap,has,key,assert})=>{
  await tap(1,1,1);assert.ok(await key(2).isDisabled());await tap(0,0);await has(/已找到 1 种/);
  await tap('reset',1,2,1,0,0);await has(/已找到 2 种/);
  await tap('reset',1,2,1,0,0);await has(/这组排过了/);
  return '前三盏全浅蓝和中间改深蓝是两种不同信号。第三次重复同一序列未多计。';
 });
 await run('4-89','更换仓容、初始库存和存入概率，再试两个停止条件',async ctx=>{
  await ctx.tap('example');await ctx.has(/i＝1，N＝5，p＝1\/3/);
  await ctx.tap('left');await ctx.has(/空仓.*已走 1 步/);
  await ctx.tap('example');await ctx.has(/i＝4，N＝8，p＝2\/5/);
  await walk(ctx,4,8,[/空仓.*已走 4 步/,/满仓.*已走 4 步/]);
  return '起初 1 箱时一次取空。换成容量 8 箱、库存 4 箱、存入概率 2/5 后，上下各走 4 步到边界。';
 });
 await run('4-96','移动两端的小蟹，翻板再翻回',async({tap,slide,has,find,assert})=>{
  const red='[data-pp-lane="0"] input',pink='[data-pp-lane="3"] input';
  await slide(red,8);await slide(pink,85);await has(/最左 0.08，最右 0.85/);
  await tap('flip');await has(/最左 0.15，最右 0.92/);
  assert.equal(await find(red).inputValue(),'92');assert.equal(await find(pink).inputValue(),'15');
  await tap('flip');await has(/最左 0.08，最右 0.85/);
  return '两端改为 0.08、0.85。翻板后右端变成左侧的 0.15，左端变成右侧的 0.92，再翻一次复原。';
 });
 await run('5-1','从晴天走出后天有雾的两条路线',async({tap,has})=>{
  await tap(0,1);await has(/晴 → 晴 → 雾/);await has(/3\/16/);
  await tap('undo','undo',1,1);await has(/晴 → 雾 → 雾/);await has(/1\/8/);
  return '晴晴雾的路径概率为 3/16，晴雾雾为 1/8，两个分支独立重走都能停在后天。';
 });
 await run('5-2','从乙港出发，先返回再改道停在丙港',async({tap,has,find,assert})=>{
  await tap(1,0,1);await has(/第 2 步回到了起点/);
  await tap('undo',2);await has(/乙港 → 甲港 → 丙港/);await has(/一直停在这里/);
  assert.equal(await find('[data-pp-act="0"]').count(),0);
  return '从乙经甲可回乙，换成经甲去丙就再也不能离开。';
 });
 await run('5-3','先走回起点，随后试上下两个终点',async ctx=>{
  await ctx.tap('right','left');await ctx.has(/位置 1，已走 2 步/);await ctx.has(/上移 3\/4/);
  await ctx.tap('reset');
  await walk(ctx,1,3,[/第 0 格.*已走 1 步/,/第 3 格.*已走 2 步/]);
  return '先上后下回到第 1 格。重来后下移一次到 0，或上移两次到 3。';
 });
 await run('5-4','用铜鱼打断连银，再试两种获胜方式',async({tap,has})=>{
  await tap(1,2,1);await has(/再出一次/);
  await tap(1);await has(/小白赢了/);
  await tap('undo',0);await has(/阿橘赢了/);
  return '银铜银没有连胜，再开一条银鱼小白赢。撤销最后一箱改成金鱼，阿橘赢。';
 });
 async function spell(ctx,initial,remaining,partial,matched){
  const {tap,has,key,assert}=ctx;
  await tap(...initial);
  await has(new RegExp('末尾能接上 '+partial+' 盏'));
  await tap(...remaining);await has(new RegExp('共闪 '+matched+' 次'));
  assert.equal(await key('红').count(),0);await tap('undo');assert.ok(await key('红').isEnabled());
  await tap(remaining.at(-1));await has(new RegExp('共闪 '+matched+' 次'));
  await tap('sample');await has(/随机试 1,000 局，平均闪/);
 }
 await run('5-5','连按两次红灯，看后一盏能否接着用',async ctx=>{
  await spell(ctx,'红红','蓝红',1,4);return '红红后保留最后一个红，接蓝红后共 4 次命中红蓝红。';
 });
 await run('5-6','试红蓝蓝在失配后保留的开头',async ctx=>{
  await spell(ctx,'红蓝红','蓝蓝',1,5);return '红蓝红后只保留末尾红灯。再点两次蓝灯，第 5 次命中。';
 });
 await run('5-9','自己选择涂哪枚浮标、复制谁的颜色',async({tap,has,key,assert})=>{
  await tap(2,0);await has(/剩 2 种颜色/);
  assert.match(await key(2).getAttribute('aria-label'),/红色/);
  await tap(1,2);await has(/全部变成红色/);
  await tap('undo',2,1,0,1);await has(/全部变成蓝色/);
  return '先把 3 号涂成 1 号的红色，可两轮全红。撤销后改用 2 号的蓝色，第三轮全蓝。';
 });
 await run('5-11','操作木桥上的猫移动至两端',async ctx=>{
  await walk(ctx,3,10,[/左桥头.*已走 3 步/,/右桥头.*已走 7 步/]);
  return '从第 3 格出发，连走 3 步到左桥头。重来后连走 7 步到右桥头，抵达会停止。';
 });
 async function reflect(ctx,miss,success,before,after,win){
  const {tap,has,assert,read}=ctx;
  await tap(...miss);await has(before);
  const original=await read('.ppTrail');
  await tap('flip');await has(after);
  assert.notEqual(await read('.ppTrail'),original);
  await tap('flip');assert.equal(await read('.ppTrail'),original);
  await tap('reset',...success);await has(win);
 }
 await run('5-13','排出无法找零的队，再翻转首段并改为可找零',async ctx=>{
  await reflect(ctx,'01100101','01010101',/第 3 步首次无法找零/,/正号比负号多两个/,/全部顺利通过/);
  return '一币、两币、两币开头时第三位就缺零钱。翻转到第三位后正号多两个，重排为一币两币交替可通过。';
 });
 await run('5-14','先中断三连绿，再接满四连绿',async ctx=>{
  await spell(ctx,'绿绿绿红','绿绿绿绿',0,8);return '三连绿遇红后连续记录清零。再按四次绿灯，第 8 次出航。';
 });
 await run('5-15','测试红蓝红蓝的重叠前缀',async ctx=>{
  await spell(ctx,'红蓝红红','蓝红蓝',1,7);return '第四盏红灯打断原有序列，但可当作新开头，第 7 次接成红蓝红蓝。';
 });
 await run('5-33','自选两枚骰子的点数组合，比较双方胜负',async({tap,has})=>{
  await tap('1-4','1-1','2-3');await has(/再出一次/);
  await tap('4-1');await has(/小白赢了/);await has(/4＋1＝5/);
  await tap('undo','4-4');await has(/阿橘赢了/);await has(/4＋4＝8/);
  return '点数和 5、2、5 不构成连胜，补一个 5 小白赢。撤销后改掷两个 4，阿橘赢。';
 });
 await run('5-34','用同一串灯光先后试两个目标',async ctx=>{
  await spell(ctx,'蓝蓝红','蓝蓝蓝',0,6);
  await ctx.tap('swap');await spell(ctx,'蓝蓝红','蓝蓝',1,5);
  return '蓝蓝红之后，等蓝蓝蓝要再闪 3 次，等红蓝蓝只要再闪 2 次。';
 });
 await run('5-37','把浮标增加到六枚，手动合并为一种颜色',async({tap,has})=>{
  await tap('size');await has(/剩 6 种颜色/);
  await tap(0,5,1,5,2,5,3,5,4,5);await has(/第 5 轮/);await has(/全部变成粉色/);
  await tap('undo');await has(/剩 2 种颜色/);await tap(4,0);await has(/全部变成粉色/);
  return '6 枚浮标依次复制第 6 枚，5 轮全粉。撤销一步又剩两色，复制已经变粉的 1 号也能完成。';
 });
 await run('5-38','分别做出全蓝和全红结局，再筛全红样本',async({tap,has,read,assert})=>{
  await tap(0,2,1,2);await has(/最后没有全红，这局不计入/);
  await tap('reset',2,0,3,1,4,1,5,2);await has(/最后全红，第一轮后有 3 枚红色浮标/);
  await tap('count');
  const values=(await read()).match(/有 (\d+) 局最后全红，其中 (\d+) 局/);
  assert.ok(values&&+values[1]>0&&+values[1]<3000&&+values[2]>0&&+values[2]<+values[1]);
  return '全蓝不计入，全红时可回看首轮红标数。另试 3,000 局，全红 '+values[1]+' 局，其中首轮后有 3 枚红标的有 '+values[2]+' 局。';
 });
 await run('5-40','操作小船先到礁石再到灯塔，并更换距离',async ctx=>{
  await walk(ctx,3,7,[/礁石.*已走 3 步/,/灯塔.*已走 4 步/]);
  await ctx.tap('example','right','right');await ctx.has(/灯塔.*已走 2 步/);
  return '从 0 出发分别走 3 步到礁石、4 步到灯塔。改成 a＝2 后两步即可到灯塔。';
 });
 await run('5-41','安排送冰取冰顺序，翻转缺冰之后的路',async ctx=>{
  await reflect(ctx,'10011010','00001111',/第 1 步首次没有冰可取/,/终点是 −2/,/全部顺利通过/);
  await ctx.tap('n');await ctx.has(/送冰 × 5/);
  await ctx.tap(...'0101010101');await ctx.has(/全部顺利通过/);
  return '先取冰立即失败，翻转余下路径后终点是 −2。送冰船先到可通过，换成各 5 艘后交替进港也可通过。';
 });
 await run('5-42','制造碰零并返回的路径，与未碰零路径对照',async ctx=>{
  await reflect(ctx,'11000011','01010101',/第 2 步首次碰到 0/,/从 −2 出发，也走到 2/,/没碰到 0/);
  return '先连降两次会碰零，反射首段变为从 −2 走到 2。改成涨落交替则全程未碰零。';
 });
 await run('5-43','改成四连绿，再试中断与重接',async ctx=>{
  await ctx.tap('swap');await spell(ctx,'绿绿红','绿绿绿绿',0,7);
  return '把目标从 3 次改成 4 次。两绿一红后连按四次绿灯，第 7 分钟达到目标。';
 });
 await run('5-44','检验长串灯光的重叠长度',async ctx=>{
  await spell(ctx,'红红红','蓝蓝蓝红红',2,8);
  await ctx.has(/长度有 1、2、7/);
  return '先连闪三红仍保留两盏，再闪三蓝两红后命中，结尾与开头相同的长度为 1、2、7。';
 });
 await run('5-45','试卖超库存、买到满舱和手续费结算',async({tap,has,key,assert})=>{
  await tap('more','more');assert.ok(await key('sell').isDisabled());
  await tap('buy');await has(/库存 5 \/ 5 桶，余额 0 币/);assert.ok(await key('buy').isDisabled());
  await tap('skip','sell');await has(/库存 4 \/ 5 桶，余额 4 币/);await has(/共 20 币/);
  await tap('undo','skip');await has(/库存 5 \/ 5 桶，余额 0 币/);await has(/共 20 币/);
  return '库存 2 桶时不能卖 3 桶。买 3 桶后满仓且余额为 0，等待后卖 1 桶扣手续费，剩余 4 桶和 4 币，结算 20 币。';
 });
 async function finalMatch({tap,slide,has},initial){
  const stake=n=>slide('[data-pp-stake=stake]',n);
  await slide('[data-pp-stake=reserve]',32);await has(/现有 32 币/);
  if(initial===0)await tap('yes','no','yes','no');
  await stake(16);await has(/橘胜 48 币/);await has(/蓝胜 16 币/);
  await tap('yes');await stake(16);await tap('yes');await has(/目标 64 币.*达标/);
  await tap('undo','no');await has(/现有 32 币/);
  await stake(32);await tap('no');await has(/目标 0 币.*达标/);
 }
 await run('5-47','在两队打平后检验同一笔投入的两种结果',async ctx=>{
  await finalMatch(ctx,0);return '零投入走到 2 比 2。余额 32 时投 16，橘胜到 48、蓝胜到 16。随后分支实测能以 64 或 0 币结束。';
 });
 await run('5-48','真实拨转盘并自主离场，检查输赢与撤销',async({tap,has,read,assert,key})=>{
  let steps=0,first=0;
  do{
   await tap('roll');
   first=Number(await read('.ppHit'));steps++;
   if(first===6){await has(/清零/);assert.ok(await key('roll').count()===0);await tap('reset')}
  }while(first===6&&steps<20);
  assert.ok(first>=1&&first<=5);
  await has(new RegExp('现在有 '+first+' 币'));await has(/再拨一次，平均多/);
  await tap('cash');await has(new RegExp('带走 '+first+' 币'));
  await tap('undo');assert.ok(await key('roll').isEnabled());await tap('cash');
  return '本次拨到 '+first+'，余额增加到 '+first+' 币。选择离场，撤销后可继续，重新离场时带走相同金额。';
 });
 await run('5-57','从首日选港，走完两条三日路线',async({tap,has})=>{
  await tap(0,1,1);await has(/东港 → 西港 → 西港/);await has(/1\/15/);
  await tap('undo',0);await has(/东港 → 西港 → 东港/);await has(/1\/10/);
  return '东西西的路线概率为 1/15。只改第三天回东港，路径概率变成 1/10。';
 });
 await run('5-58','从三个港口试出离港、返回和永久停留',async({tap,has})=>{
  await tap(0,3);await has(/到了丁港，之后一直停在这里/);
  await tap('reset',1,2,1);await has(/第 2 步回到了起点/);
  await tap('reset',2,1,2);await has(/丙港 → 乙港 → 丙港/);
  return '从甲去丁后一直停靠。改从乙或丙出发，两步都能回到原港。';
 });
 await run('5-59','在雾区停留、返回甲区再驶出',async({tap,has})=>{
  await tap(2);await has(/已经过了 1 分钟/);
  await tap('undo',1,1,0,2);await has(/甲区 → 乙区 → 乙区 → 甲区 → 出雾/);await has(/已经过了 4 分钟/);
  return '从甲区可在第 1 分钟出雾。改为先驶入乙区，在乙区多留一分钟，再回甲区出雾，用了 4 分钟。';
 });
 await run('5-63','从二比二调整备币、试错，再验证两条夺冠分支',async ctx=>{
  await ctx.tap('yes','yes');await ctx.has(/目标 64 币，相差 44 币/);
  await ctx.tap('reset');await finalMatch(ctx,2);
  return '备 20 且不投入，橘队连胜会差 44。改备 32、投 16 后，橘队连胜正好剩 64，改走胜负负则剩 0。';
 });
};
