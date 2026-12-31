'use strict';
// In the real quiz each trial starts on a new, empty board.
module.exports=async ({run})=>{
 const test=(n,task,visit)=>run('4-'+n,task,async ctx=>{
  const {assert,read,click,find}=ctx;
  const key=k=>find('[data-mp="'+k+'"]');
  const tap=async(...steps)=>{for(const k of steps)await click(key(k))};
  const has=async re=>assert.match((await read()).replace(/\s+/g,' '),re);
  async function move(k,target){
   const r=find('[data-mp-range="'+k+'"]');
   const v=+await r.inputValue(),step=+await r.getAttribute('step');
   await r.focus();
   for(let i=0;i<Math.round(Math.abs(target-v)/step);i++)await r.press(target>v?'ArrowRight':'ArrowLeft');
   assert.equal(+await r.inputValue(),target);
  }
  return visit({...ctx,key,tap,has,move});
 });
 for(const [id,goal,pattern] of [[1,8,/准时 58%/],[47,8,/相关系数 0.25/]]){
  await test(id,'改变重叠人数，让两类总数各自保持不变',async({move,has})=>{
   await move('n',goal);await has(pattern);
   await move('n',10);await has(id===1?/准时 60%/:/相关系数 0.375/);
   await move('n',goal);await has(pattern);
   return id===1?'重叠 8% 时准时 58%，把重叠增加到 10% 时准时 60%。':'两家各有 20% 的逾期率，共同逾期占 8% 时相关系数达到 0.25。';
  });
 }
 await test(3,'发两张同号牌，再发不同的牌并互换',async({tap,has})=>{
  await tap(6);await has(/6 张更小，2 张同号/);await tap(7);await has(/平局/);
  await tap(0,14);await has(/小白赢/);await tap('swap');await has(/阿橘赢/);
  return '同号平局。互换 1、5 号后，赢家从小白变成阿橘。';
 });
 for(const id of [13,57]){
  await test(id,'把票一张张加到出现重复，再撤销重排',async({tap,has})=>{
   await tap(1,2,3,1);await has(/这组已有重复/);
   await tap('undo',0);await has(/下张票有 4 种/);
   if(id===13){await has(/80.8%/);return '同色票撤掉后四张各不相同。随机四张的撞色概率仍是 80.8%。'}
   await tap(4);await has(/41.86%/);await tap(5);await has(/56.395%|56.4%/);
   return '从五张加到六张，随机撞号的概率从 41.86% 增到 56.4%。';
  });
 }
 await test(15,'比较同尾号、不同百位的鱼票',async({tap,has})=>{
  await tap('tens','test');await has(/11³ = 1331/);await tap('next','test');
  await has(/末两位 31/);await has(/已试 1 种/);await tap('unit','test');await has(/已试 2 种/);
  return '11、111 的立方都以 31 结尾，而且只记作一种尾号。';
 });
 for(const id of [16,58]){
  await test(id,'换一种验箱办法，比较筛选后的样本',async({tap,has})=>{
   await tap('lamp',3);await has(/3 种等可能结果中，1 种/);await tap(3,'filter');await has(/3 种等可能结果中，1 种/);
   await tap('coin','filter');await has(/4 种等可能结果中，2 种/);
   await tap('filter');await has(/8 种等可能结果/);
   return '亮灯保留三种，双金占一种。掷币验金保留四种，双金占两种。';
  });
 }
 for(const [id,seq,pattern,stop] of [[17,[0,0,1],/金章 1 枚，共 3 枚/,1],[42,[3,3,0],/共 9 币/,0],[79,[0,0,1],/共 3 竿/,1]]){
  await test(id,'手动控制何时停止，再单独抽样',async({tap,has,key,assert})=>{
   await tap(...seq);await has(pattern);await has(/本轮结束/);assert.ok(await key(0).isDisabled());
   await tap('undo');await has(/可以继续/);await tap(stop,'sample','sample');
   await has(/随机统计 1000/);await has(pattern);
   return '手动演练三次停止，撤销后可重开。两次抽样合计一千局，手动记录保留。';
  });
 }
 await test(18,'先报三次金签，再报银签，然后撤销',async({tap,has})=>{
  await tap('gold','gold','gold');await has(/特殊筒 8/);await tap('silver');await has(/不可能/);
  await tap('undo');await has(/特殊筒 8/);
  return '三金把相对权重改为 8 比 9，银签使特殊筒出局。';
 });
 for(const id of [24,60]){
  await test(id,'让第一代分成两支，再让两支全部消失',async({tap,has})=>{
   await tap(2);await has(/25%/);
   await tap(0);await has(/还有 1/);await tap(0);await has(/已消失|已经安静/);
   await tap('undo');await has(/25%/);await tap('clear','next');await has(/25%/);
   return '第一代有两支，两支都没有后代时消失。撤销后能重新推演，第一代消失概率为 25%。';
  });
 }
 await test(34,'收集两种银鳞鱼配对，拒绝重复',async({tap,has,key,assert})=>{
  await tap(0,1,'keep');await has(/8\/243/);assert.ok(await key('keep').isDisabled());
  await tap(2,'keep');await has(/16\/243/);await tap('clear');await has(/选中 0/);
  return '同一配对不能重复收集。两种不同排列的概率合计 16/243。';
 });
 await test(51,'让泊位依次过闸，再关闭一项筛查',async({tap,has})=>{
  await tap(1,2,3,4,5,6,7,8);await has(/其中 2 个/);
  await tap('a');await has(/其中 4 个/);await tap('b');await has(/其中 4 个/);
  return '单闸都有四个泊位能过，两闸同时筛查仅两个通过。';
 });
 for(const [id,x] of [[37,30],[66,20],[78,30],[83,5]]){
  await test(id,'试过一段船期，再改变观测条件',async({move,tap,has})=>{
   await tap('single','batch');await has(/随机 1001 次/);await move('x',x);
   await tap('batch');await has(/随机 1000 次/);
   await has(id===37?/等满 30 分钟/:id===66?/前后各 20 分钟/:id===78?/恰好两单/:/方差/);
   return '切换条件后统计从零开始，新一千次记录不含上轮结果。';
  });
 }
 for(const id of [38,67]){
  await test(id,'比较正负成对的读数，重新采样',async({move,tap,has})=>{
   await move('x',2);await has(id===38?/256/:/16/);await tap('pair','pair');await has(/10000 对/);
   return id===38?'误差从 2 变为 4，四次方从 16 变为 256。用同一批随机样本比较两种标准差。':'读数为正负 2 时，两次四次方都是 16。连续采样的样本对数累计正确。';
  });
 }
 for(const [id,h,value] of [[41,1.5,/-9/],[68,.5,/32/]]){
  await test(id,'标出低点，再向两边探测',async({move,tap,has})=>{
   await move('x',h);await has(value);await tap('pin');
   await move('x',h+.1);await has(/这次波动更大/);await move('x',h-.1);await has(/这次波动更大/);
   return '记下 h='+h+' 的点，上下各改变 0.1 都会增大波动。';
  });
 }
 for(const id of [44,69]){
  await test(id,'改变杯中水量，试出装满和溢出的边界',async({move,tap,has})=>{
   await tap('empty',0,0,0,0,1,1,1,2,2,2);await has(/刚好装满/);
   await tap(1);await has(/溢出 0.1/);await tap('batch');await has(/5000 次/);
   if(id===69){await move('count',5);await tap('batch');await has(/5 桶水/)}
   return '将 0.4、0.3 和 0.3 升合并，恰好满一升。再加 0.1 升会溢出。';
  });
 }
 for(const id of [48,49,76]){
  await test(id,'把第一项越过最后一项，检查重新排序',async({move,tap,has})=>{
   if(id===48){await move('0',20);await has(/最高 20，最低 10/)}
   if(id===49){await move('0',60);await has(/最早 30 分，最晚 60 分/)}
   if(id===76){await move('0',.8);await has(/左瓶 0.75 米，右瓶 0.8 米/)}
   await tap('sample','shuffle','sample');await has(/6000 次试验/);
   return '位置交叉后重新确定首末项，新旧顺序不会混淆。独立采样累计六千组。';
  });
 }
 for(const id of [73,74]){
  await test(id,'改时刻、移动观察窗，再增加船或灯',async({move,tap,has})=>{
   await tap(0);await has(/0.3/);await move('x',id===73?.9:.1);
   await has(id===73?/全到齐/:/都没亮/);await tap('many');await has(/2000 次/);
   await move('n',4);await has(/4 次方/);await tap('many');await has(/2000 次/);
   return '手动调整单个时刻，并改变观察窗口和数量。数量变化时重新统计等待时间。';
  });
 }
 for(const id of [75,94,95]){
  await test(id,'改变视野和阈值，再交换两个取值',async({move,tap,has,find,page})=>{
   await move('top',.8);await move('low',.2);
   await has(id===95?/绿色面积 0.28/:/绿色 0.36/);
   const field=find('[data-mp-field]');await field.scrollIntoViewIfNeeded();
   const rect=await field.boundingBox(),position={x:rect.width*.12,y:rect.height*.4};
   if(page.viewportSize().width<600)await field.tap({position});else await field.click({position});
   await tap('swap');await has(id===95?/两条都满足/:/只满足第一条/);
   if(id!==95){await move('low',.85);await has(/没有可行水位/)}
   return '上限 0.8、下限 0.2 时面积正确。手动点位后互换两轴，判定不变。';
  });
 }
 await test(77,'把中心移到两端，再按对称配平',async({move,tap,has})=>{
  await move('x',2);await has(/9.167/);await tap('pair');await has(/2.917/);
  await move('x',7);await has(/9.167/);
  return '中心放在两端的平方距离均值相同，配平到中间后下降。';
 });
 await test(93,'改变天气，比较两种方差来源',async({tap,has})=>{
  await tap(3);await has(/日均 7 箱/);await has(/天气之间 3/);
  await tap(2);await has(/天气之间 0/);await tap(2,0,1,3);await has(/日均 4 箱/);
  return '三晴一雾时平均七箱。改成全晴后天气之间的波动消失，全雾时固定四箱。';
 });
};
