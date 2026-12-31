'use strict';
const A=require('node:assert/strict');
module.exports=async t=>{
 const run=(n,title,visit)=>t.run('3-'+n,title,async({click,read,find,page})=>{
  const scene=find('.wmScene');
  const act=async(...keys)=>{for(const key of keys)await click('[data-wm="'+key+'"]')};
  const see=async re=>A.match((await read()).replace(/\s+/g,' '),re);
  const at=async(x,y)=>{
   await scene.scrollIntoViewIfNeeded();
   const width=(await scene.boundingBox()).width;
   const position={x:x*width/300,y:y*width/300};
   if(page.viewportSize().width<600)await scene.tap({position});else await scene.click({position});
  };
  const move=async(x,y,toX,toY)=>{
   await scene.scrollIntoViewIfNeeded();
   const b=await scene.boundingBox(),c=b.width/300;
   const pos=f=>({x:b.x+c*(x+f*(toX-x)),y:b.y+c*(y+f*(toY-y))});
   if(page.viewportSize().width<600){
    const session=await page.context().newCDPSession(page);
    const send=(type,f)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:f===null?[]:[pos(f)]});
    try{
     await send('touchStart',0);
     for(let j=1;j<=7;j++)await send('touchMove',j/7);
     await send('touchEnd',null);
    }finally{await session.detach()}
   }else{
    const a=pos(0),z=pos(1);
    await page.mouse.move(a.x,a.y);await page.mouse.down();
    await page.mouse.move(z.x,z.y,{steps:7});await page.mouse.up();
   }
  };
  const key=k=>scene.press('Arrow'+k);
  return visit({act,see,at,move,key,find});
 });
 for(const n of [7,36])await run(n,n===7?'从舱尖滑到中间，翻倍增加切片':'把切面从管底抬到中心，检查两条带的交叠面积',async({at,move,key,act,see})=>{
  const pipe=n===36;
  if(pipe){await at(76,126);await see(/面积 0 平方米/);await move(76,126,76,74)}
  else{await at(38,155);await see(/面积 0 平方米/);await move(38,155,150,155)}
  await see(pipe?/面积 36 平方米/:/面积 16 平方米/);await key('Right');await see(pipe?/35.91/:/15.96/);
  await act('stack');await see(pipe?/148.5/:/44 立方米/);
  await act('more','more','more');await see(pipe?/144.07/:/42.69/);
  await at(26,70);await see(/第 1 片/);await key('Right');await see(/第 2 片/);
  return pipe?'管口高度处重叠面积为零，中心为 36 平方米。取 32 层近似得到 144.07 立方米。':'两端截面缩成一点，中间面积为 16 平方米。把 4 片改为 32 片，体积估计从 44 降到约 42.69 立方米。';
 });
 await run(8,'单独平分前段，再撤销并等分整趟车程',async({act,see})=>{
  await act('all');await see(/7 ＜ 路程 ＜ 10/);
  await act('split1');await see(/7.4 ＜ 路程 ＜ 9.4/);
  await act('undo');await see(/7 ＜ 路程 ＜ 10/);
  await act('all','all','all','all');await see(/8\.2\d+ ＜ 路程 ＜ 8\.4/);
  return '只分前一小时也能缩小估计范围。按 32 段算，路程在 8.2 到 8.5 千米之间。';
 });
 await run(10,'先分开改变两轴坐标，再把速度拖到题设值',async({act,move,see})=>{
  await act('x');await see(/＝ 12/);await act('y');await see(/＝ −6/);await move(150,120,261,120);await see(/12 − 6 ＝ 6/);
  return '横向运动让读数每秒增加 12，纵向运动让读数每秒减少 6，一起运动时每秒增加 6。';
 });
 await run(17,'比较过一分钟和温差减半，再看两轮减半',async({act,see})=>{
  await act('minute');await see(/18.69/);await act('reset','half');await see(/温差 12 度/);await act('half');await see(/5.55 分钟，温差 6 度/);
  return '温差从 24 度降到 12 度再降到 6 度，两次减半共花约 5.55 分钟。';
 });
 await run(25,'把两个基向量依次移到变换后的格点',async({at,act,see})=>{
  await at(133,56);await see(/橙 \(2, 4\)/);await act('v');await at(167,158);await see(/方向翻转.*10/);
  return '橙点在 (2,4)，绿点在 (3,1)，朝向翻转。原来的单位正方形变成面积为 10 的平行四边形。';
 });
 await run(28,'把 b 从 5 调到 7，再换方向找负的损失',async({act,at,see})=>{
  await at(60,48);await act('b+');await see(/＝ 12/);await act('b+');await see(/＝ 0，找到反例/);
  await act('b+');await see(/＝ −12/);await act('flip');await at(240,48);await see(/＝ −12/);
  return 'b 为 6 时，(−3,2) 让损失为零。b 为 −7 时，(3,2) 的损失是 −12。';
 });
 await run(29,'从第二行减去第一行的不同倍数',async({act,see,find})=>{
  await act('k+','k+');await see(/还剩 2/);await act('k+');await see(/已消成 0/);
  A.equal(await find('.wmMatrix span').last().textContent(),'2');
  return '减去第一行的两倍，左下角还剩 2。减去三倍后第二行变成 (0,2)。';
 });
 await run(45,'走两大步再撤销，改用四小步并与真实航线比较',async({act,see})=>{
  await act('step1','step1');await see(/\(2, 1\)/);
  await act('undo','undo','step0.5','step0.5','step0.5','step0.5','trace');
  await see(/\(2, 1\.2\d+\).*1.464/);
  return '同样走到 x＝2，步长从 1 减到 0.5，船的高度更接近真实航线的 1.464。';
 });
 await run(49,'先对齐斜率，再抵消多出的常数',async({act,see})=>{
  await act('a+','a+');await see(/10t ＋ 4/);await act('b-','b-','b-','b-');await see(/10t.*吻合/);
  return '先把一次项系数调到 2，仍多出 4。常数调到 −0.8 后与目标重合。';
 });
 await run(51,'先满足第二行，再调第一行而不改动第二行',async({act,see})=>{
  await act('b+','b+','b+');await see(/9 \/ 9/);await act('a+','a+','a+','a+');await see(/7 \/ 7.*9 \/ 9.*对上/);
  return 'β₂＝3 时第二行已经满足。再把 β₁ 调到 2，第一行也满足，第二行保持不变。';
 });
 await run(56,'拖到单位圆上，再反转独立噪声的系数',async({move,act,see})=>{
  await move(204,68,78,50);await see(/方差 1，相关系数 −0.8/);await act('flip');await see(/−0.8U − 0.6V.*吻合/);
  return 'U 的系数取 −0.8，V 的系数在 0.6 和 −0.6 之间切换，方差和相关系数都保持不变。';
 });
 await run(66,'先单独走二分法，再比较三种方法的收敛速度',async({act,see,find})=>{
  await act('m0');await see(/区间长 0.5/);await act('reset','each','each','each','each','each');
  A.ok(await find('[data-wm=m2]').isDisabled());A.ok(await find('[data-wm=m0]').isEnabled());
  await see(/0.0313/);
  return '五轮之后，牛顿法已把误差压到十亿分之一以下，二分法的区间长度仍约为 0.0313。';
 });
 await run(75,'尝试消元，再交换两行验证主元的作用',async({act,see,find})=>{
  await act('k+','k+');await see(/左下角的 1 不会变/);await act('swap');await see(/已消成 0/);
  A.deepEqual(await find('.wmMatrix span,.wmMatrix b').allTextContents(),['1','0','0','1']);
  return '不换行时左下角始终是 1，换行后得到单位矩阵。';
 });
};
