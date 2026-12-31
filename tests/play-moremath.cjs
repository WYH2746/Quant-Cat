// One real interaction scenario for each newly playable chapter 3 question.
'use strict';
module.exports=async function play({run}){
 const exercise=(n,what,actions)=>run('3-'+n,what,async({find,read,click,assert,page})=>{
  const summary=async()=> (await read('.mmResult')).replace(/\s+/g,' ').trim();
  const check=async re=>assert.match(await summary(),re,'3-'+n+' '+await summary());
  const pick=(index,value)=>click('button[data-mm="'+index+'"][data-pick="'+value+'"]');
  // Ranges stay focusable and move by the stated precision.
  const set=async(i,x)=>{
   const el=find('input[data-mm="'+i+'"]');
   const [lo,hi,step,current]=await el.evaluate(e=>[+e.min,+e.max,+e.step,+e.value]);
   if(Math.abs(x-current)>Math.min(x-lo,hi-x))await el.press(x-lo<hi-x?'Home':'End');
   const amount=Math.round((x-Number(await el.inputValue()))/step);
   for(let k=0;k<Math.abs(amount);k++)await el.press(amount>0?'ArrowRight':'ArrowLeft');
   assert.equal(Number(await el.inputValue()),x);
  };
  const drag=async(x,y,u,v)=>{
   const scene=find('.mmScene');await scene.scrollIntoViewIfNeeded();
   const r=await scene.boundingBox();
   await page.mouse.move(r.x+x*r.width,r.y+y*r.height);await page.mouse.down();
   await page.mouse.move(r.x+u*r.width,r.y+v*r.height,{steps:4});await page.mouse.up();
  };
  await actions({find,read,click,assert,pick,set,check,drag,summary});
  return summary();
 });
 for(const n of [1,31])await exercise(n,'单独改变指数，再让底数和指数一起动',async({pick,summary,check,assert})=>{
  const initial=await summary();await pick(0,1);assert.notEqual(await summary(),initial);
  await pick(0,2);await pick(1,0);await check(n===1?/得 6\.7/:/得 0\.91/);
 });
 for(const [n,target]of [[5,1],[6,Math.log(5)],[34,1],[35,Math.log(1+Math.SQRT2)]])await exercise(n,'比较左右端和密集的中点采样',async({summary,pick,set,assert,drag})=>{
  const sample=async()=>Number((await summary()).match(/计约 ([\d.]+)/)[1]);
  const left=await sample();await drag(.04,.55,.17,.55);assert.ok((await sample())>left);
  await pick(1,2);assert.ok((await sample())>left);
  await pick(1,1);await set(0,60);assert.ok(Math.abs(await sample()-target)<.001);
 });
 await exercise(9,'把阈值移到零，改用保留的记录数作分母',async({set,pick,check})=>{
  await set(0,0);await check(/50%.*0\.3989/);await pick(1,1);await check(/50%.*0\.7979/);
 });
 await exercise(11,'换到帆顶再细分成四十条',async({set,check})=>{
  await set(1,100);await check(/0\.21875/);await set(0,40);await check(/1\.33375/);
 });
 await exercise(12,'把圆环移到外围，比较窄环和宽环',async({set,summary,assert,drag})=>{
  const val=async()=>Number((await summary()).match(/约为 ([\d.]+)/)[1]);
  const start=await val();await drag(.27,.5,.5,.5);assert.ok(await val()<start);
  await set(0,0);await set(1,.5);assert.ok(await val()>start);
 });
 await exercise(18,'从满箱回落再找不升不降的水位',async({set,check})=>{
  await set(0,6);await check(/速度 −/);await set(0,3);await set(1,2);await check(/水量 3，净流入速度 0/);
 });
 await exercise(44,'从题设密度观察鱼群散开',async({set,check})=>{
  await set(0,3);await set(1,0);await check(/密度 3，密度变化率 0/);
  await set(1,2);await check(/密度 0\.001，/);
 });
 await exercise(19,'改变系数配出零位和正初速',async({set,check})=>{await set(0,0);await check(/起点 0，初速 1/);await set(1,-1);await check(/初速 −1/)});
 await exercise(67,'同时匹配初始位移和初速',async({set,check})=>{await set(0,3);await set(1,-2);await check(/起点 1，初速 0/)});
 await exercise(20,'比较正弦试探和带时间的试探',async({pick,set,check})=>{
  await pick(0,2);await check(/sin/);await pick(0,1);await check(/cos/);await set(1,.5);await check(/重合/);
 });
 await exercise(47,'手动调一对特征根',async({set,check})=>{await set(0,1);await set(1,2);await check(/恰好得零/)});
 await exercise(48,'固定恒风偏移，改变起始摆幅',async({set,check})=>{await set(0,3);await check(/15/);await set(1,3);await check(/15/)});
 await exercise(27,'找方差边界，给仪器组加一台',async({set,check})=>{
  await set(1,-1);await check(/不能为负/);await set(1,-.5);await check(/恒为零/);await set(0,4);await check(/不能为负/);
 });
 await exercise(30,'逐格修正下三角矩阵',async({set,check})=>{await set(0,2);await check(/内积/);await set(1,1);await set(2,3);await check(/全部吻合/)});
 await exercise(37,'调出车时间和清雪能力',async({set,check,drag})=>{
  await drag(.56,.25,.62,.25);await set(0,.62);await set(1,6.2);await check(/接近目标/);
 });
 await exercise(40,'比较负增长和零增长时的差距',async({set,check})=>{await set(1,2);await check(/相差 0\.01/);await set(0,0);await check(/相差 0。/)});
 await exercise(52,'给精度不同的仪器重新分权',async({set,pick,check})=>{await set(1,80);await check(/等权估计更稳定/);await pick(0,1);await check(/调整权重后/)});
 await exercise(53,'先取负项，再取正项，撤销零项',async({click,check})=>{
  await click('[data-col="1"]');await check(/合计 −4/);
  await click('[data-col="0"]');await click('[data-col="2"]');await check(/3 项，合计 16/);
  await click('[data-col="2"]');await check(/2 项，合计 16/);
 });
 await exercise(57,'先试单位阵，再用非对角元区分两种次序',async({set,check,pick})=>{
  await set(0,0);await check(/单位矩阵/);await set(0,-2);await check(/目标却是 1/);await pick(1,1);await check(/吻合/);
 });
 await exercise(58,'独立调两方向的比例和转角',async({set,check})=>{await set(0,2);await set(1,3);await set(2,45);await check(/重合/)});
 await exercise(59,'把首帧移到两秒，逐渐缩短间隔',async({set,check,pick,drag})=>{await drag(.1,.35,.23,.35);await set(0,2);await check(/7\.5 米/);await pick(1,0);await check(/7\.01 米/)});
 await exercise(61,'在两个驻点旁取等距样本',async({set,pick,check})=>{await set(1,1);await check(/−2、2、0/);await pick(0,1);await check(/0、−2、2/)});
 await exercise(62,'固定横坐标后把两侧间隔缩小',async({set,check})=>{await set(0,2);await set(1,.05);await check(/7\.0025/)});
 await exercise(68,'只变一列，再把对应行变号',async({click,check})=>{await click('[data-sign="0"]');await check(/乘积变了/);await click('[data-sign="2"]');await check(/乘积和原来一样/)});
 await exercise(73,'让负方差通过后再引入非零协方差',async({set,check})=>{await set(0,0);await set(2,-1);await check(/漏检/);await set(1,1);await check(/拦下/)});
 await exercise(74,'试调两个输入直到上下格同时正确',async({set,check})=>{await set(1,2);await set(0,1);await check(/两个输出都对上/)});
 await exercise(76,'增加方向数，交换输入和输出的尺寸',async({set,check})=>{await set(0,4);await set(1,2);await set(2,2);await check(/大小和秩都吻合/)});
 await exercise(77,'把两方向方差调到题中数值',async({set,check})=>{await set(0,4);await set(1,9);await check(/0\.026526/)});
};
