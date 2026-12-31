'use strict';
module.exports=async t=>{
 const run=(id,goal,visit)=>t.run(id,goal,async ({page,find,click,assert,read})=>{
  const el=key=>find('[data-wp="'+key+'"]');
  async function act(...keys){for(const key of keys)await click(el(key))}
  const check=async re=>assert.match(await read(),re);
  async function drag(a,b){
   const slider=typeof a!=='string',srcEl=slider?a:el(a);
   await srcEl.scrollIntoViewIfNeeded();
   const src=await srcEl.boundingBox(),dst=slider?src:await el(b).boundingBox();
   const from={x:src.x+src.width/2,y:src.y+src.height*(slider?0.35:0.5)},to={x:dst.x+dst.width/2,y:dst.y+dst.height*(slider?b:.5)};
   if(page.viewportSize().width<600){
    const client=await page.context().newCDPSession(page);
    const send=(type,point)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
    try{
     await send('touchStart',from);
     for(let i=1;i<=6;i++)await send('touchMove',{x:from.x+(to.x-from.x)*i/6,y:from.y+(to.y-from.y)*i/6});
     await send('touchEnd');
    }finally{await client.detach()}
   }else{
    await page.mouse.move(from.x,from.y);await page.mouse.down();
    await page.mouse.move(to.x,to.y,{steps:8});await page.mouse.up();
   }
  }
  return visit(act,check,{find,el,drag,assert,page});
 });
 await run('4-2','只改第八面旗，再交换所有旗色',async(a,c)=>{
  await a('flag:7');await c(/阿橘赢了/);await a('flip');await c(/最后打平/);
  return '前七面各有三红，第八面红时阿橘赢。全部旗色交换后打平。';
 });
 for(const [key,cards,count] of [[6,[0,1,3,4],54],[7,[0,1,2,3,4],36],[8,[0,1,2,3,4],24],[53,[0,1,3,4,6],324]]){
  await run('4-'+key,'自己凑齐指定花纹，退回一枚再重选',async(a,c)=>{
   await a(...cards.map(i=>'card:'+i));await c(/凑齐了/);
   const last='card:'+cards.at(-1);await a(last,last,'count');
   await c(new RegExp('，'+count+' 种是这种组合'));
   return '重新选齐仍符合要求。逐手枚举后，有 '+count+' 种拿法符合条件。';
  });
 }
 for(const [id,n] of [['4-20',2],['4-59',7]])await run(id,'逐个试最后一投的远近名次',async(a,c)=>{
  if(n===7)await a('size:7');
  await a('slot:0');await c(/比第 1 投近/);
  for(let i=1;i<=n;i++)await a('slot:'+i);
  await c(new RegExp('较远的有 '+n+' 个'));
  return '共有 '+(n+1)+' 个位置，只有排在最前面才比第一投近。';
 });
 await run('4-22','报出乱序价格，再排好并重复报价',async(a,c)=>{
  await a('price:4','price:2','price:5','sort');await c(/已找到 1 种/);
  await a('again','price:2','price:4','price:5');await c(/已经报过/);
  return '4、2、5 排成 2、4、5 才连涨。重复报价不重复计数。';
 });
 for(const [id,last] of [['4-25',3],['4-61',9]])await run(id,'拖动最后一枚红贝，再用点选换到末尾',async(a,c,{drag})=>{
  await drag('shell:'+last,'shell:0');await c(/两色都在/);
  await a('shell:0','shell:'+(last+2));await c(/剩 0 枚蓝贝、0 枚白贝/);
  await a('undo','undo');await c(/两色都在/);
  return '把末尾的红贝往前移能留下蓝、白贝。移到整袋最后就两色都不剩。';
 });
 await run('4-43','埋三张金卡，逐张追踪普通卡能否被翻到',async(a,c)=>{
  await a('gold:8','gold:5','gold:3','gold:1');await c(/能翻到/);
  await a('gold:6');await c(/翻不到/);await a('gold:6');await c(/3、1、2、3 张/);
  return '金卡在第 4、6、9 张，翻 4 张就停。第 2 张能看到，第 7 张看不到。';
 });
 for(const key of [45,46])await run('4-'+key,'选重复款，再试换成新款',async(a,c)=>{
  await a('cat:1','cat:1');await c(/这一款重复了/);await a('cat:0');
  if(key===45){await c(/1\/3/);await a('cat:2');await c(/共拿 4 枚/)}
  else {await c(/2 款贴纸/);await a('undo','undo','cat:3','cat:0');await c(/3 款贴纸/)}
  return key===45?'拿四枚才集齐三款，其中有一枚重复。':'三箱有一款重复时只收两款，换掉后能收三款。';
 });
 await run('4-70','把六条鱼分进两个篓，再拖鱼换篓',async(a,c,{drag})=>{
  await a('bin:0','bin:1','bin:0','bin:0','bin:1','bin:0');await c(/空篓 2 个/);await c(/六条鱼都没进丙篓/);
  await drag('fish:0','bin:3');await c(/空篓 1 个/);await c(/都没进丙篓/);
  await a('fish:2','bin:2');await c(/空篓 0 个/);
  return '六条鱼只进甲乙时有两个空篓。分两条到丙丁后没有空篓。';
 });
 await run('4-80','把第三次成功从第四步推迟到第五步',async(a,c)=>{
  await a('light:0','light:1','light:3');await c(/第 4 次/);await a('light:3','light:4');await c(/刚好第五次/);
  await a('light:1','light:2','show','load:11001');await c(/找到 2 种/);
  return '11001 和 10101 都在第五次点亮第三盏，可以回看已找到的排法。';
 });
 await run('5-10','先升两步，再换读数比较平均值',async(a,c)=>{
  await a('step:1','step:1');await c(/平均 5/);await a('dial:1');await c(/读数 2/);await c(/平均 2/);
  return '走两步到 2，平方读数从 4 平均升到 5。减去秒数后，当前和下一步平均都为 2。';
 });
 await run('5-12','先捕三条、四条，最后一网改成两条',async(a,c)=>{
  await a('net:3','net:4','net:1');await c(/8 条/);await a('undo','net:2');await c(/9 条/);
  return '收工的一网也算在内，三网依次捕到 3、4、2 条，共 9 条。';
 });
 await run('5-26','移动轨迹点，核对首次触线后的镜像终点',async(a,c,{find,el,assert,drag})=>{
  const control=find('[data-wp-tide="2"]');await drag(control,.98);assert.equal(await control.inputValue(),'-1');
  await c(/没碰到/);assert.ok(await el('fold').isDisabled());
  await control.press('End');await a('fold');await c(/翻折后 4/);
  await find('[data-wp-tide="4"]').press('ArrowUp');await a('fold');await c(/翻折后 3.5/);
  return '没触线时不能翻折。过线后把终点从 0 调到 0.5，镜像就从 4 变为 3.5。';
 });
 await run('5-60','向东走两步，回头再走一步',async(a,c)=>{
  await a('step:1','step:1','step:-1');await c(/位置 1 格|位置 1/);await c(/平均位置 1.5/);
  return '现在位置是 1，往东概率更大，下一步平均位置是 1.5。';
 });
 await run('5-61','到达一格后再继续下降两步',async(a,c)=>{
  await a('step:-1','step:1','step:1','step:-1','step:-1');await c(/潮位 −1/);await c(/第 3 步停表/);await c(/读数停在 1/);
  return '第 3 步到达 1。以后潮位回到 −1，仪表仍固定显示 1。';
 });
};
