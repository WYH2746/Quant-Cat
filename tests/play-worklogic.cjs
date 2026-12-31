'use strict';
const A=require('node:assert/strict');
module.exports=async t=>{
 const run=(id,goal,f)=>t.run(id,goal,async ({page,find,read,click})=>{
  const el=cmd=>find('[data-wl="'+cmd+'"]');
  const act=async(...cmds)=>{for(const cmd of cmds)await click(el(cmd))};
  const see=async re=>A.match((await read()).replace(/\s+/g,' '),re);
  async function drag(kind,start,end){
   const board=find('[data-wl-plane="'+kind+'"]');
   await board.scrollIntoViewIfNeeded();
   const r=await board.boundingBox();
   const at=i=>({x:r.x+r.width*(start[0]+(end[0]-start[0])*i/8),y:r.y+r.height*(start[1]+(end[1]-start[1])*i/8)});
   if(page.viewportSize().width<600){
    const session=await page.context().newCDPSession(page);
    const send=(type,i)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:i==null?[]:[at(i)]});
    try{await send('touchStart',0);for(let i=1;i<=8;i++)await send('touchMove',i);await send('touchEnd')}finally{await session.detach()}
   }else{
    await page.mouse.move(at(0).x,at(0).y);await page.mouse.down();
    await page.mouse.move(at(8).x,at(8).y,{steps:8});await page.mouse.up();
   }
  }
  return f(act,see,el,drag);
 });
 await run('2-8','拆开 25 的倍数，再把 125 多拆一次',async(act,see)=>{
  await act('factor:0');await see(/不能再整除/);
  for(const k of [24,4,14,9,19,24])await act('factor:'+k);
  await see(/33 个/);await act('undo');await see(/32 个/);await act('factor:24');await see(/都找齐了/);
  return '27 个数各取一个 5，五个数还能再拆一次，125 可以拆第三次，总共 33 个。';
 });
 await run('2-10','比较急速增大与趋近 1.5 的两种底数',async(act,see)=>{
  await act('base:5','power:10');await see(/显示范围/);
  await act('base:2','power:1','power:10','power:10');await see(/≈ 1.5/);
  return '底数为 2.25 时很快超过一百万。改用 1.5 的三分之二次方，读数逐渐稳定到 1.5。';
 });
 await run('2-46','给两只猫连线、撤线，再让它们和第三只握手',async(act,see,b)=>{
  A.ok(await b('cat:0').isDisabled());
  await act('cat:1','cat:2');await see(/握手 6 次/);await act('cat:2','cat:1');await see(/握手 5 次/);
  await act('cat:3','cat:1','cat:3','cat:2');await see(/握手 7 次/);A.match(await b('cat:3').getAttribute('aria-label'),/3 次/);
  return '船长的五条线始终保留。加两条线后，另五只猫的握手次数是 2、2、3、1、1。';
 });
 await run('2-54','分别装到第五层和第六层，再取走一层',async(act,see)=>{
  await act('layer:5');await see(/55 块/);await act('layer:6');await see(/91 块/);await act('undo');await see(/55 块/);
  return '装到第五层有 55 块，增加第六层后有 91 块，相差 6² 块。';
 });
 await run('2-58','改两次私下添加的数，传完纸条再分别扣除',async(act,see)=>{
  await act('mask:50','forward','forward','forward','forward','forward');await see(/T ＝ 110/);
  await act('clear');await see(/共赚 60/);await act('mask:10');await see(/T ＝ 70/);await act('clear');await see(/共赚 60/);
  return '额外加 50 或 10 币，传回来的数不同，扣除后总日薪都是 60 币。';
 });
 for(const degree of [3,6])await run(degree===3?'7-4':'7-39','点错系数后撤回，再算完整个多项式',async(act,see)=>{
  if(degree===6)await act('degree:6');
  await act('term:2');await see(/顺序变了/);await act('undo');
  for(let i=0;i<=degree;i++)await act('term:'+i);
  await see(new RegExp('已乘 '+degree+' 次'));await see(/3 → 4 → 13 → 22/);
  return degree===3?'正确顺序得到 3、4、13、22，乘了三次。':'六次多项式乘了六次，每一步都用到上一步的结果。';
 });
 await run('7-5','拖动报价窗口到最后，再往回移动',async(act,see,b,drag)=>{
  await drag('window',[.45,.6],[.96,.6]);await see(/均价 14/);await see(/移出 9，加入 19/);
  await act('move:-1');await see(/均价 12/);await act('move:1');await see(/均价 14/);
  return '移出 9 币、加入 19 币，最近五笔的总价增加 10 币，均价从 12 涨到 14。';
 });
 await run('7-40','缩短窗口，拖到最后一笔，改成长窗口',async(act,see,b,drag)=>{
  await act('size:-1','move:1');await see(/均价 9.5/);
  await drag('window',[.21,.5],[.95,.5]);await see(/共 7 个均价/);
  await act('size:1','size:1');await see(/共 5 个均价/);await see(/均价 13.5/);
  return '八笔报价，每两笔算一次有七个均价，换成四笔一个窗口有五个。';
 });
 await run('7-19','先翻成两个反面，再用两个正面中奖，另试随机局',async(act,see)=>{
  await act('flip:0','settle');await see(/再抛一轮/);
  await act('flip:0','flip:1','settle');await see(/中奖/);await see(/已抛 4 次/);
  await act('test');await see(/随机 1000 局中/);await act('flip:1','settle');await see(/出局/);
  return '反反重来后正正中奖，共抛四次。另开一局一正一反就出局。随机局单独统计。';
 });
 await run('7-21','给低于行权价的路径试买，再只买有利的两条',async(act,see)=>{
  await act('buy:0');await see(/亏钱/);await act('buy:0','buy:3','buy:2');await see(/2.64 币/);
  return '鱼价 30 时买入会亏损。只在 41、50 两种情况下买入，四条路径合计赚 11 币。';
 });
 await run('7-23','拖动抽样点穿过分界线，再用方向键微调',async(act,see,b,drag)=>{
  await drag('test',[.7,.1],[.7,.5]);await see(/接受。/);await see(/横坐标 0.7/);
  await act('up','up','up');await see(/拒绝。/);await act('down','down');await see(/接受。/);
  return '固定横坐标 0.7，高度 1 的点被接受，升到 1.6 后被拒绝，再降到 1.2 时被接受。';
 });
 await run('7-28','增加风暴样本，调整每条的权重以保持平均赔款',async(act,see)=>{
  await act('rate:2');await see(/每条平均 2 币/);await act('rate:20');await see(/每条平均 20 币/);
  await act('pay:10');await see(/和原模型一样/);await act('rate:40','pay:5');await see(/每条平均 2 币/);
  return '模拟占比从 2% 增到 20% 和 40%，每条风暴相应按 10 币和 5 币计，平均赔款仍为 2 币。';
 });
 await run('7-30','在圆内外分别放点，随机撒点，检查两种统计不混算',async(act,see,b,drag)=>{
  await drag('map',[.1,.1],[.5,.5]);await drag('map',[.5,.5],[.05,.05]);await see(/圆内 1 \/ 2/);
  await act('spray:100');await see(/÷ 100 ＝/);await act('spray:2000');await see(/÷ 2000 ＝/);await act('undo');await see(/÷ 100 ＝/);
  return '中心和角落各放一点，只有中心在圆内。随机撒点单独计数，撤销后能恢复上一批。';
 });
 await run('7-32','加密空间网格，试不同时间步长并更换热源',async(act,see)=>{
  await act('space:9','step');await see(/负温度/);await act('time:4','heat:2','step');await see(/＝ 0.4/);await see(/向两边扩散/);
  return '间距减半时用原步长会算出负温度。时间步长改为四分之一后，热量正常向两边扩散。';
 });
 await run('7-35','把目标放在最后一张和第一张，再重复同一位置',async(act,see)=>{
  await act('hide:6','one','scan');await see(/已查 6 张/);
  await act('hide:1','one','hide:1','one');await see(/已试 2 个位置，平均查 3.5 张/);
  return '目标在第六张需要查六次，在第一张只需一次。同一位置不重复计入均值。';
 });
};
