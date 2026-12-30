'use strict';
const A=require('node:assert/strict');
module.exports=async t=>{
 async function dragAcross(page,from,to){
  const x=from.x+from.width/2,end=to.x+to.width/2,y=from.y+from.height/2;
  if(page.viewportSize().width>=600){
   await page.mouse.move(x,y);await page.mouse.down();
   await page.mouse.move(end,y,{steps:10});await page.mouse.up();return;
  }
  const session=await page.context().newCDPSession(page);
  const send=(type,x)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y}]});
  try{
   await send('touchStart',x);
   for(let i=1;i<=7;i++)await send('touchMove',x+(end-x)*i/7);
   await send('touchEnd');
  }finally{await session.detach()}
 }
 const run=(id,goal,visit)=>t.run(id,goal,async tools=>{
  const {find,read,click}=tools;
  const button=cmd=>find('[data-'+(id.startsWith('7-')?'ap':'trip')+'="'+cmd+'"]');
  const doSteps=async(...ops)=>{for(const op of ops)await click(typeof op==='string'?button(op):op)};
  const see=async pattern=>A.match((await read()).replace(/\s+/g,' '),pattern);
  return visit(doSteps,see,button,tools);
 });
 await run('2-13','问甲走左路，再问乙走右路',async(act,see)=>{
  await act('ask:0');await see(/左边/);await act('road:0');await see(/断崖/);
  await act('undo','ask:1');await see(/左边/);await act('road:1');await see(/到港/);
  return '两只海鸥都回答左边。走左路到断崖，走右路才到港口。';
 });
 await run('4-54','把终点改到第 3 格，走完三种路线，再重走一条',async(act,see,b)=>{
  await act('minus','minus','pad:2');A.ok(await b('jump:2').isDisabled());
  await act('pad:3','next','jump:1','jump:2','next','jump:1','jump:1','jump:1');
  await see(/已走出 3 种/);await act('next','jump:2','jump:1');await see(/走过了/);await see(/3 种/);
  return '1＋1＋1、1＋2、2＋1 都能到达，重复走仍是 3 种。';
 });
 await run('4-86','往返都走乙栈道，试换回程船并重复路线',async(act,see,b)=>{
  await act('leg:0','leg:1','leg:1');A.ok(await b('leg:0').isDisabled());
  await act('leg:2','next','leg:0','leg:1','leg:1','leg:2');
  await see(/走过了/);await see(/1 种/);await act('next','leg:0','leg:1','leg:1','leg:1');await see(/2 种/);
  return '去程乘甲船，回程只能乘乙船或丙船。相同路线不重复计数。';
 });
 await run('5-16','依次经过东港和西港到灯塔',async(act,see)=>{
  await act('port:0','arrive');await see(/1 ＋ 6 ＝ 7/);
  await act('again','port:1','arrive');await see(/3 ＋ 2 ＝ 5/);
  return '经东港共花 7 币，经西港共花 5 币。';
 });
 await run('5-39','固定第一秒为红灯，改变后面的灯，逐条检查四个停笔规则',async(act,see)=>{
  await act('rule:0','light:1');await see(/第 2 秒停/);
  await act('rule:1','light:1');await see(/第 1 秒停/);
  await act('rule:2','light:9');await see(/第 10 秒停/);await act('light:9');await see(/第 1 秒停/);
  await act('rule:3','light:1');await see(/第 1 秒停/);await act('light:1');await see(/第 2 秒停/);
  return '第一秒看到的都相同，后三条规则却会因为后面的灯不同而改变第一秒的决定。';
 });
 await run('5-62','在揭晓风向前分别走东线、西线',async(act,see)=>{
  await act('port:0');await see(/6 币/);await act('again','port:1');await see(/5 币/);
  return '东线顺逆风的费用不同，平均 6 币。西线固定 5 币。';
 });
 for(const xor of [true,false])await run(xor?'7-2':'7-38','交换两个寄存器，撤销末步后换一种写法',async(act,see)=>{
  const start=xor?['xorX','xorY']:['add','subY'],end=xor?'xorX':'subX';
  await act(...start);await see(xor?/x = 9 .*y = 5/:/x = 5 .*y = 2/);
  await act(end);await see(/交换成功/);
  await act('undo',xor?'xorY':'rev');await see(xor?/y = 12/:/x = −3/);
  await act('undo',end);await see(/交换成功/);
  return xor?'两步后 x 为 9、y 为 5。最后写入 x，两个数交换成功。':'交换前两步得到 5 和 2，最后要把 5 减 2 的结果写回 x。';
 });
 await run('7-3','故意保留第二个 2，再换成第一个 2',async(act,see)=>{
  await act('keep:1','keep:2','keep:5','check');await see(/第一次出现/);
  await act('keep:1','keep:0','check');await see(/每种货号/);
  return '保留相同号码的第二箱不能通过。每种只选第一箱时，留下 2、4、9。';
 });
 for(const reverse of [true,false])await run(reverse?'7-6':'7-41',reverse?'故意插错一箱，再把倒序的八箱排好':'把随机顺序排好，再试倒序',async(act,see,b,{find,page})=>{
  async function sort(){
   let total=0;
   for(let j=1;j<8;j++){
    const a=(await find('.apBoxes .apCard').allTextContents()).map(Number);A.equal(a.length,8);
    const i=a.slice(0,j).filter(x=>x<a[j]).length;
    total+=j-i;
    if(reverse&&j<=3){
     const from=await find('.apBoxes .gold').boundingBox(),to=await b('insert:0').boundingBox();
     await dragAcross(page,from,to);await see(new RegExp('右移 '+total+' 次'));
     if(j===3){await act('undo');await see(/右移 3 次/);await act('insert:0')}
    }else await act('insert:'+i);
   }
   A.deepEqual((await find('.apBoxes .apCard').allTextContents()).map(Number),[1,2,3,4,5,6,7,8]);
   await see(new RegExp('右移 '+total+' 次'));return total;
  }
  if(reverse){await act('insert:1');await see(/右移 0 次/)}
  else {await sort();await act('reverse')}
  A.equal(await sort(),28);await act('undo','insert:0');await see(/右移 28 次/);
  return reverse?'插错不计移动。按价格插回正确位置后，右移 28 次。':'随机队列的移动数与逐箱计算一致。倒序时右移 28 次。';
 });
 for(const big of [true,false])await run(big?'7-7':'7-42',big?'先取错队首，再手动合一组并逐层合并':'改成有序输入，逐层合并并回退一次',async(act,see,b,{find})=>{
  if(big){await act('take:0');await see(/写入 0 次/);await act('take:1','take:0');await see(/写入 2 次/)}
  else await act('ordered');
  await act('level','level','undo','level','level');if(big)await act('level');
  const n=big?16:8;await see(new RegExp('写入 '+(big?64:24)+' 次'));
  A.deepEqual((await find('.apBoxes .apCard').allTextContents()).map(Number),Array.from({length:n},(_,i)=>i+1));
  return big?'取错队首没有写入。16 箱全部排好，共写入 64 次。':'即使 8 个数原本有序，三层合并也要写入 24 次。';
 });
 for(const pair of [true,false])await run(pair?'7-8':'7-43',pair?'比较先选中间数和先选区间端点的效果':'每次选最小值，再换一批从中间值开始',async(act,see,b,{find,click})=>{
  const pivot=async x=>click(find('[data-ap^="pivot:"]').filter({hasText:new RegExp('^'+x+'$')}));
  if(pair){
   await pivot(1);await pivot(5);await see(/分到|分开/);
   await act('undo');await pivot(3);await see(/直接比较了/);
   return '先选 5，3 和 7 被分开。退回改选 3，它们会直接比较。';
  }
  for(let i=1;i<10;i++)await pivot(i);
  await see(/比较 45 次/);await act('start');for(const i of [5,2,3,8,6,9])await pivot(i);
  await see(/本局结束/);await see(/比较 19 次/);
  return '每次选最小值要比 45 次，换成较均衡的分法只比 19 次。';
 });
 for(const tags of [false,true])await run(tags?'7-44':'7-9',tags?'对比随机编号排序与逐张交换':'先保留末票原位，再指定三次交换',async(act,see,b,{find})=>{
  const tickets=async()=>find('.apTicket').allTextContents();
  const first=await tickets();
  if(tags){await act('tag');await see(/随机数/);A.equal(new Set(await tickets()).size,5);await act('undo')}
  await act('ticket:4');A.deepEqual(await tickets(),first);
  await act('ticket:0','ticket:1','ticket:0');await see(/排定/);
  A.deepEqual(await tickets(),[first[2],first[3],first[1],first[0],first[4]]);
  return tags?'按随机数排序和逐张换位都得到五张不重复的票。':'第五张可以留在原位。四轮后所有票各出现一次。';
 });
 for(const short of [true,false])await run(short?'7-11':'7-45','从两端挑箱配对，逐步找全场最轻和最重',async(act,see,b,{read})=>{
  const x=short?0:1;
  for(let i=0;i<8;i++)await act('box:'+(x+i),'box:'+(x+15-i));
  if(short){
   for(let j=7;j>0;j--)await act('a:'+j);
   await see(/比较 15 次/);A.ok(await b('b:1').isEnabled());
   for(let j=7;j>0;j--)await act('b:'+j);
  }
  await see(short?/比较 22 次/:/比较 24 次/);
  const m=(await read()).match(/最轻(?:是)?\s*(\d+) 号[\s\S]*?最重(?:是)?\s*(\d+) 号/);A.ok(m);A.notEqual(m[1],m[2]);
  return '最轻是 '+m[1]+' 号，最重是 '+m[2]+' 号，共比较 '+(short?22:24)+' 次。';
 });

 for(const n of [10,60])await run('7-'+n,'对比固定概率与按消息序号调整替换概率',async(act,see,b,{find})=>{
  await act('prob:2','prob:2');await see(/机会不同|不相等/);await act('undo');
  for(let j=3;j<=8;j++)await act('prob:'+j);
  const list=await find('.apChance b').allTextContents();A.deepEqual(list,Array(8).fill('1/8'));
  return n===10?'第三条消息在第八步仍被保留的概率为 1/8。':'到第三条仍按 1/2 替换，机会不均。改用 1/i 后，八条各占 1/8。';
 });
 for(const [n,l,h] of [[15,1,3],[48,2,4],[62,1,1]])await run('7-'+n,'先选第一天，再反向选择一段并比较收益',async(act,see,b,{find,page})=>{
  await act('day:0','day:0');
  if(l===h)await act('day:'+h,'day:'+l);
  else{
   const from=await b('day:'+h).boundingBox(),to=await b('day:'+l).boundingBox();
   await dragAcross(page,from,to);
  }
  await see(n===62?/最高 −2 币/:/最高 9 币/);
  A.equal(await find('.apDay[aria-pressed=true]').count(),h-l+1);
  return n===62?'必须选至少一天。只选第二天亏 2 币，比第一天亏 8 币少。':'第 '+(l+1)+' 至 '+(h+1)+' 天合计赚 9 币。';
 });
 await run('7-16','把 12 变成 8、0 和 1，验证按位与的例外',async(act,see)=>{
  await act('bit:2');await see(/n ＝ 8/);await see(/000000/);
  await act('bit:3');await see(/0 不是/);await act('bit:0');await see(/只有一个 1/);
  return '8 和 1 都只有一个二进制位是 1，0 需要单独排除。';
 });
 await run('7-17','试加法，再退回改用减法',async(act,see)=>{
  await act('shift','shift','shift','plus');await see(/9x/);
  await act('undo','minus');await see(/正好七箱/);return '左移三位是 8x。加 x 得 9x，减 x 才是 7x。';
 });
 await run('7-18','分别选三次和四次抛币，勾选中奖结果',async(act,see)=>{
  await act('toss:3','coin:0','coin:1','coin:2');await see(/3\/8/);
  await act('toss:4','coin:2','coin:4','coin:8','coin:10','coin:15');await see(/5\/16/);
  return '抛三次时概率只能按 1/8 递增。抛四次，选中五种结果就能得到 5/16。';
 });
 await run('7-20','依次接通九盏灯，再补上最高位',async(act,see)=>{
  for(let i=0;i<9;i++)await act('bit:'+i);
  await see(/512 种/);await see(/相同/);await act('bit:9');await see(/700 个航标都能区分/);
  return '九盏灯只能产生 512 种结果，接上第十盏后能分清全部 700 个航标。';
 });
 await run('7-31','先推进题设的温度，再单独升高右端',async(act,see,b,{find})=>{
  await act('step');A.deepEqual(await find('.apTherm b').allTextContents(),['8°','9°','4°']);
  await act('undo','up:2','up:2','up:2','up:2','step');
  A.deepEqual(await find('.apTherm b').allTextContents(),['8°','10°','8°']);
  return '题设中间点变为 9 度。将右端从 4 度调到 8 度，中间点变为 10 度。';
 });
 await run('7-37','从边缘查一次，再换一排用二分法找船号',async(act,see,b,{read})=>{
  await act('peek:0','start');
  let times=0;
  while(times<4&&await b('mid').count()){await act('mid');times++}
  await see(/找到了/);A.equal(await b('mid').count(),0);
  return (await read()).match(/找 \d+ 号船/)[0]+'，对半查 '+times+' 次找到。';
 });
 await run('7-49','先写出相同的前两位，再让第三位不同',async(act,see)=>{
  await act('bit:0','bit:1','bit:1');await see(/没中奖/);
  await act('undo','bit:0','bit:0');await see(/更小，中奖/);
  return '目标从 0.0101 开始，0.011 已超过目标。改成 0.0100 则中奖。';
 });
 await run('7-50','照题目接灯，再尝试超出范围的组合',async(act,see)=>{
  for(const i of [0,3,6,8])await act('bit:'+i);
  await see(/＝ 329/);await act('bit:9');await see(/超出/);await act('bit:9');await see(/＝ 329/);
  return '四盏灯对应 1、8、64、256，相加是 329 号。再开第十盏会超过 512。';
 });
 await run('7-58','空间格数翻倍后连续推进，再配合四倍时间步数',async(act,see)=>{
  await act('space:2','step');await see(/−16.8 度/);await act('step');await see(/振荡/);
  await act('time:4','step');await see(/4.8 度/);await see(/0.3/);
  return '只把空间格数翻倍，中点先降到负温再升高。把时间步数改成四倍后，第一步是 4.8 度。';
 });
 await run('7-63','今天决定一次，再分别对两种明天做决定',async(act,see)=>{
  await act('p0:1');await see(/＝ 5 币/);await act('p0:0');await see(/＝ 6 币/);
  await act('mode','p0:0','p1:1');await see(/＝ 8 币/);
  return '今天拿 6 币好过等到明天平均拿 5 币。只有偷看结果后才算得出 8 币。';
 });
};
