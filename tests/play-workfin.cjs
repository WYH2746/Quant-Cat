'use strict';
// Play the finance boards through their visible controls, including wrong
// positions, reversals, an incomplete barrier path and a zero-rate comparison.
module.exports=async function play(t){
 const run=(n,scenario,visit)=>t.run('6-'+n,scenario,async({click,read,find,page,assert})=>{
  const act=async(...ids)=>{for(const id of ids)await click('[data-wf="'+id+'"]')};
  const see=async re=>assert.match((await read()).replace(/\s+/g,' '),re);
  const labels=async xs=>assert.deepEqual(await find('.wfCells strong').allTextContents(),xs);
  return visit({act,see,find,page,assert,labels});
 });
 await run(2,'改看跌报价，分别在涨跌两端核对两种买法',async({act,see})=>{
  await see(/乙今天比甲便宜 2 币/);await act('quote:4','quote:5','x:30');await see(/都值 50 币。今天两边也同价/);
  await act('x:70');await see(/都值 70 币。今天两边也同价/);
  return '看跌报价 5 币时，两边今天都花 57 币。到期股价为 30 时两边都值 50，为 70 时两边都值 70。';
 });
 await run(3,'卖空一股，试着用存款在市价和行权价之间选低的买回',async({act,see})=>{
  await act('buy:1');await see(/还差 3.125 币/);
  await act('cash:46','cash:47','cash:48');await see(/正好够付/);
  await act('x:40','buy:0');await see(/多出 10 币/);
  return '存入 48 币，手里能留 12 币。到期用 50 币行权，或在股价为 40 时直接买回，还能多留 10 币。';
 });
 for(const n of [10,76])await run(n,'先少买股票试一次，再沿不同路径测试首次碰线和始终没碰线',async({act,see,find,assert})=>{
  const a=n===10?1:2,up='move:'+4*a,down='move:'+(-2*a);
  await act('shares:1',up,up,up);await see(/还差/);assert.equal(await find('[data-wf="miss"]').count(),0);
  await act('undo','miss');await see(/趋近 0/);
  await act('reset','shares:1','shares:2',down,up,up,up);
  await see(n===10?/买入花 2 币.*卖得 5 币，正好够付/:/买入花 2.4 币.*卖得 6 币，正好够付/);
  return n===10?'先跌后涨，首次到 15 币就卖掉 1/3 股。买入花 2 币，卖出恰好收到 5 币。':'先跌后涨，首次到 30 币就卖掉 0.2 股。买入花 2.4 币，卖出恰好收到 6 币。';
 });
 for(const n of [20,61])await run(n,'拖动共用的波动率，再逐档对齐市场',async({act,see,find,assert,page})=>{
  const plot=find('.wfSurface');await plot.scrollIntoViewIfNeeded();
  const r=await plot.boundingBox();
  if(page.viewportSize().width<600){
   const client=await page.context().newCDPSession(page);
   const touch=(type,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:y==null?[]:[{x:r.x+r.width/2,y:r.y+y*r.height/105}]});
   try{
    await touch('touchStart',54.5);
    for(let j=1;j<=6;j++)await touch('touchMove',54.5-3.5*j);
    await touch('touchEnd');
   }finally{await client.detach()}
  }else{
   await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.down();
   await page.mouse.move(r.x+r.width/2,r.y+r.height*33.5/105,{steps:5});await page.mouse.up();
  }
  await see(/32%/);
  await act('snap:0');await see(/对上 1/);await act('snap:2');await see(/对上 1/);
  const total=n===20?3:4;
  await act('split:1',...Array.from({length:total},(_,i)=>'snap:'+i));await see(/每档都和市场吻合/);
  await act('split:0');await see(/对上 1/);await act('split:1');await see(/每档都和市场吻合/);
  assert.equal(await plot.count(),1);
  return n===20?'共用一个波动率只能对上一档，三档分开才配出 31%、21%、30%。':'四档的行权价从 40 到 70，波动率要从 30% 逐档降到 20% 才能匹配。';
 });
 await run(32,'调高收益率并加上凸性，再向下调同样多',async({act,labels})=>{
  await act('rate:3.5','rate:4');await labels(['−4','未计入','96']);
  await act('curve:1');await labels(['−4','＋0.1','96.1']);
  await act('flip');await labels(['＋4','＋0.1','104.1']);await act('flip');
  return '收益率从 3% 变到 2% 或 4%，估价分别为 104.1 和 96.1 币，凸性都加回 0.1 币。';
 });
 await run(33,'配三张固定债，分别试买入和卖空浮息债',async({act,labels,see,find,page})=>{
  const add=find('[data-wf="a:1"]');
  await add.focus();for(let i=0;i<3;i++)await page.keyboard.press('Enter');
  await act('b:1','b:2');await labels(['＋1050','＋100','1150']);
  await act('b:1','b:0','b:-1','b:-2');await labels(['＋1050','−100','950']);await see(/9.5 年/);
  return '卖空两张浮息债要扣掉 100 的金额久期，组合修正久期为 9.5 年。';
 });
 await run(35,'把高终价分别配上较大、相同和较小的贴现因子',async({act,labels})=>{
  await act('high:10');await labels(['100','101.05']);
  await act('high:9');await labels(['100','100']);
  await act('high:8','low:10');await labels(['100','97.78']);
  return '两种终价各占一半。终价 120 配 0.8，终价 80 配 1，远期约报 97.78，低于期货的 100。';
 });
 await run(38,'改变行权价和当天股价，辨别不变与下降',async({act,labels,see})=>{
  await act('k:45','k:50','k:55','k:60');await labels(['0 币','10 币']);
  await act('spot:45','spot:40');await see(/看涨不变，看跌多得 20/);
  await act('spot:45','spot:50','spot:55','spot:60');await see(/看涨少得 20，看跌不变/);
  return '行权价从 40 升到 60，股价为 40 时看涨收益始终为零，股价为 60 时看跌收益始终为零。';
 });
 await run(40,'买股票、借款并卖掉分红权，再去掉一笔验证',async({act,labels,see,find,assert})=>{
  await act('stock:1','loan:1');await see(/还会收到分红/);
  await act('div:1','x:40');await labels(['−10','−10','4']);
  await act('stock:0');assert.ok(await find('[data-wf="div:1"]').isDisabled());
  await act('stock:1','div:1','x:60');await labels(['＋10','＋10','4']);
  return '买股花 48 币，卖分红权收 3 币，借到 41 币。净付 4 币，到期涨跌都能配出相同收付。';
 });
 await run(43,'在股票始终为零的例子里改变行权日与利率',async({act,see})=>{
  await act('year:0');await see(/119.1 币/);await act('rate:4','rate:2','rate:0');await see(/含利息 0 币/);
  await act('rate:2','year:2');await see(/含利息 2 币/);
  return '股价始终为零时可以提前拿到 100 币。年利率 2% 时早一年拿能多收 2 币，利率为零时没有这笔利息。';
 });
 await run(70,'先用一张固定债试配，再改变浮息年率并重配',async({act,see})=>{
  await act('a:1');await see(/这一档配平/);
  await act('resetRate:10','a:2','b:-1');await see(/1.405 年/);
  await act('resetRate:12','resetRate:14','resetRate:16','resetRate:18');await see(/1.405 年/);
  return '只买一张固定债，浮息一变就不匹配。买两张固定债、卖空一张浮息债，末期年率调到 18% 也能配出负利息。';
 });
 await run(72,'把结算时的存款利率和补款利率对调',async({act,see})=>{
  await act('save:2','borrow:6');await see(/少收 0.2 币/);
  await act('save:4','save:6','borrow:4','borrow:2');await see(/多收 0.2 币/);
  return '两种收付各占一半时，存款利率 6%、补款利率 2% 比到期结算平均多收 0.2 币，反过来则少收 0.2 币。';
 });
 await run(82,'用一张看涨和一张看跌配出到期买股',async({act,see,labels})=>{
  await act('c:1','p:1');await labels(['−10','＋10']);
  await act('p:0','p:-1');await labels(['−10','−10']);
  await act('x:70');await labels(['＋20','＋20']);await see(/净付 2 币/);
  return '买看涨、卖看跌，能配出到期付 50 买一股的收付。今天股价比行权款现值高 2 币。';
 });
 await run(87,'做空等市值的短久期债，再调数量使利率风险对消',async({act,labels,see})=>{
  await act('b:-1');await labels(['−0.5','＋0.2','−0.3']);
  await act('a:2','b:-2','b:-3','b:-4','b:-5');await see(/利率风险正好抵消/);
  await act('bp:0','bp:-1');await labels(['＋1','−1','0']);
  return '买卖各一张时利率上升一个基点约亏 0.3 币。改成买两张、卖空五张，利率反向变化也能对消。';
 });
};
