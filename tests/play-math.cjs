// Full in-page scenarios. No game state is read from scripts or changed by the tests.
'use strict';
module.exports=async function play(t){
 const exercise=(attr,id,what,visit)=>t.run(id,what,async context=>{
  const {page,click,find,read,assert}=context;
  const el=id=>find('['+attr+'="'+id+'"]');
  async function act(...ids){
   for(const id of ids)await click(el(id));
  }
  async function see(pattern,selector){
   const text=(await read(selector)).replace(/\s+/g,' ').trim();
   assert.match(text,pattern,id+' expected '+pattern+' in '+text);return text;
  }
  async function select(id,value){await el(id).selectOption(String(value))}
  async function drag(u,v=.5){
   const board=find('.mpGrab');await board.scrollIntoViewIfNeeded();
   const r=await board.boundingBox();
   // Grab the graphic, drag a short distance, then let go at the intended value.
   await page.mouse.move(r.x+r.width*.5,r.y+r.height*.5);
   await page.mouse.down();
   await page.mouse.move(r.x+r.width*u,r.y+r.height*v,{steps:3});await page.mouse.up();
  }
  return visit({...context,el,act,see,select,drag});
 });
 const math=(...args)=>exercise('data-mp-act',...args);
 const market=(...args)=>exercise('data-mk',...args);
 const X=t=>(14+272*t)/300,Y=(t,h)=>(h-13-(h-26)*t)/h;
 await math('3-3','试灯，比较多个功率的照射距离',async({drag,act,see})=>{
  await act('beam');await see(/0\.3894/);
  await drag(2/8);await act('beam');await see(/0\.73576/);
  await drag(4/8);await act('beam');await see(/照射距离 0\.54134.*最远 0\.73576.*功率是 2/);
  await act('reset','beam');await see(/照射距离 0\.3894.*功率 .*0\.5/);
  await drag(2/8);await act('beam');await see(/照射距离 0\.73576/);
  return '功率从 0.5 调到 2，照射距离增至 0.73576。再调到 4 反而降至 0.54134。';
 });
 await math('3-15','从 3 沿切线走一步，再试水平切线',async({act,see,el,assert})=>{
  await act(2);await see(/3 → 2\.666667/);
  await act('undo',...Array(6).fill('seed-'));await see(/切线水平/);assert.ok(await el(2).isDisabled());
  await act('reset',2);await see(/2\.666667/);
  return '从 3 出发走到 2.666667。改成 0 后切线水平，不能继续，复位后可重新计算。';
 });
 await math('3-41','连续两次估计边长，撤回后重算',async({act,see})=>{
  await act(2);await see(/4 → 4\.125/);
  await act(2);await see(/4\.125 → 4\.123106/);
  await act('undo');await see(/4 → 4\.125/);
  await act(2);await see(/4\.123106/);
  return '第一步得到 4.125 米，第二步得到 4.123106 米，回退重算一致。';
 });
 await math('3-42','分别操作二分、割线、牛顿三台仪器',async({act,see})=>{
  await act(0);await see(/二分法.*2\.5/);
  await act(1);await see(/割线法.*2\.2/);
  await act(2);await see(/二分 2\.5 割线 2\.2 牛顿 2\.25/);
  await act(0);await see(/二分法.*2\.25/);
  await act('undo');await see(/二分 2\.5 割线 2\.2 牛顿 2\.25/);
  return '三台仪器各走一步，得到 2.5、2.2、2.25。单独推进二分再撤销，另两台保持原值。';
 });
 await math('3-65','复现循环，另选起点验证可收敛',async({act,see})=>{
  await act(2);await see(/0 → 1/);
  await act(2);await see(/1 → 0.*还会重复/);
  await act(2);await see(/0 → 1.*还会重复/);
  await act('reset',...Array(4).fill('seed-'),2,2,2,2);
  await see(/−1\.769292/);
  return '起点 0 会在 0 和 1 间反复跳。改从 −2 出发，四步后接近 −1.769292。';
 });
 for(const [id,px,py,length] of [['3-21',1,2,'4.472'],['3-24',2.4,3.2,'3']]){
  await math(id,'移动投影点，检验剩余向量与给定方向是否垂直',async({drag,act,see,read,assert})=>{
   await drag(X((px+3.6)/12.2),Y((py+.5)/6,160));
   await see(/垂直，点积为 0/);
   await act('t+');await see(/点积为 −/);
   await act('t-');const result=await read('.mpRead');
   assert.ok(result.includes('长度 '+length));assert.ok(result.includes('点积为 0'));assert.equal(await read('.mpEdit strong'),'('+px+', '+py+')');
   return '落点移到 ('+px+', '+py+') 后点积为 0，剩余向量长度为 '+length+'。再往前移动，点积变负。';
  });
 }
 await math('3-23','拖动过原点的直线，比较最优斜率两边的误差',async({drag,act,see})=>{
  await see(/平方和 11/);
  await drag(X(3/3.5),Y(3*13/7/8,152));await see(/平方和 0\.714.*13\/7/);
  await act('s-');await see(/平方和 0\.786/);
  await act('s+','s+');await see(/平方和 0\.786/);
  await act('s-');await see(/平方和 0\.714.*13\/7/);
  return '斜率为 13/7 时误差平方和约 0.714，向两边各调一步都会升到约 0.786。';
 });
 await math('3-43','拖锚到垂足附近，分别微调两个坐标',async({drag,act,see})=>{
  await drag(X(31/77),Y(22/42,174));await see(/锚绳 5 高度 z＝4\.286.*10\/7.*15\/7/);
  await act('x+','y-');await see(/锚绳 5\.0\d+.*最短记录 5/);
  await act('y+','x-');await see(/锚绳 5 高度 z＝4\.286/);
  return '锚点坐标取 x＝10/7、y＝15/7 时绳长 5，横纵坐标稍微偏移后绳子变长。';
 });
 await math('3-26','从题设向量连续校准三次，尝试另一方向',async({act,see})=>{
  await act('step','step','step');await see(/第 3 次校准后 \(8, −8\)/);
  await act('back');await see(/第 2 次校准后 \(4, −4\)/);
  await act('reset','y+','y+','step');await see(/第 1 次校准后 \(4, 4\)/);
  await act('reset','step','step','step');await see(/\(8, −8\)/);
  return '从 (1, −1) 校准三次得到 (8, −8)。换成 (1, 1)，只校准一次就到 (4, 4)。';
 });
 for(const id of ['3-54','3-72']){
  await math(id,'对照两条特征方向，试一个会转向的向量',async({act,see})=>{
   await see(/方向改变了/);
   await act('y-');
   if(id==='3-54')await see(/方向和长度都没变/);else await see(/原来的 3 倍/);
   await act('y+','y+');await see(id==='3-54'?/\(5, 5\).*原来的 5 倍/:/单位方向.*原来的 5 倍/);
   if(id==='3-72')await see(/\(1, 1\)\/√2/);
   return '(1, 1) 的长度变为原来的 5 倍，(1, −1) '+(id==='3-54'?'保持不变。':'的长度变为原来的 3 倍。');
  });
 }
 await math('3-71','固定同一向量，在矩阵 A 与 B 之间切换',async({act,see})=>{
  await act('y+');await see(/\(2, 2\).*原来的 2 倍/);
  await act('swap');await see(/\(3, 2\).*方向改变了/);
  await act('y-');await see(/\(2, 0\).*原来的 2 倍/);
  return 'A 将 (1, 1) 放大至 (2, 2)，B 把它变为 (3, 2)。改用 (1, 0)，B 保持方向。';
 });
 await math('3-22','调整两列倍数，拼出第三列',async({act,see})=>{
  await act('0+','0+','1+','1+');await see(/两列相加得到 \(2, 2, 4\)/);
  await act('1+');await see(/\(2, 3, 5\).*正好等于第三列/);
  return '两列都取 2 倍只能得到 (2, 2, 4)，把第二列改为 3 倍就拼成 (2, 3, 5)。';
 });
 await math('3-69','改变回归系数，恢复完全相同的预测',async({act,see})=>{
  await act('2-');await see(/x 的系数是 0，y 的系数是 0/);
  await act('0+','1+');await see(/预测仍是 x＋y/);
  await act('0-','1-','2+','0-','1-','2+');await see(/预测仍是 x＋y/);
  return '将 (1, 1, 0) 换成 (2, 2, −1) 或 (0, 0, 1)，合并后的预测始终为 x＋y。';
 });
 for(const [id,lo,hi] of [['3-50','−0.28','1'],['3-55','0','0.96']]){
  await math(id,'把剩余向量转到同向、反向和垂直',async({drag,act,read,assert,see})=>{
   await act('r+');await see(/95°/);
   for(const [x,value,angle] of [[.32,lo,180],[.68,hi,0]]){
    await drag(x,.5);const r=await read('.mpRead');assert.ok(r.includes('夹角为 '+angle+'°')&&r.endsWith('＝ '+value),r);
   }
   await drag(.5,.2);await see(/90°/);
   return '夹角为 180° 时得到 '+lo+'，同向时得到 '+hi+'，转回 90° 后读数回到区间中点。';
  });
 }

 for(const [id,a,b,end,s,net] of [['6-4',3,2,80,40,40],['6-44',5,3,70,30,60]]){
  await math(id,'先单卖低行权价，再买高档，使所有到期价都不用倒贴',async({act,drag,see})=>{
   await act(...Array(a).fill('a-'));await see(/到期最多赔/);
   await act(...Array(b).fill('b+'));await see(/到期不会亏/);
   await drag(X(0));await see(/到期净收 0 币/);
   await drag(X(s/end));await see(new RegExp('到期净收 '+net+' 币'));
   await see(id==='6-4'?/今天净收 2 币/:/今天净收 0 币/);
   return '卖低档 '+a+' 张、买高档 '+b+' 张，今天'+(id==='6-4'?'净收 2 币':'收支相等')+'。到期价为 0 和 '+s+' 时，分别收 0 和 '+net+' 币。';
  });
 }
 for(const [id,orders,end,points] of [
  ['6-64',['a+','b+'],85,[[36,14],[50,0],[64,14]]],
  ['6-79',['a-','b+'],80,[[35,15],[50,10],[70,0]]],
  ['6-80',['a-','a-'],80,[[40,0],[50,10],[70,0]]]
 ]){
  await math(id,'自主搭配两端与中间档，拖动到期价格核对不同区间',async({act,drag,see,read,assert})=>{
   await act(orders[0]);assert.doesNotMatch(await read('.mpRead'),/都吻合/);
   await act(orders[1]);await see(/所有到期价都吻合/);
   for(const [s,v] of points){
    await drag(X(s/end));await see(new RegExp('目标 '+v+' 币 到期净收 '+v+' 币'));assert.equal(await read('.mpEdit:first-child strong'),String(s));
   }
   return (id==='6-64'?'各买一张看涨和看跌。':id==='6-79'?'卖 45 档、买 60 档各一张。':'卖出 2 张 50 档。')+'到期价为 '+points.map(p=>p[0]).join('、')+' 时，分别收到 '+points.map(p=>p[1]).join('、')+' 币。';
  });
 }
 await math('6-23','拖到价差上限，逐次补存直至够付',async({act,drag,see})=>{
  await drag(X(42/60));await see(/应付 12 币/);
  await act(...Array(11).fill('n+10'),'n+','n+','n+');await see(/最坏时还缺 0\.105 币/);
  await act('n+');await see(/到期价怎么变都够付.*11\.4 币/);
  return '到期最多付 12 币。预存 11.3 币仍缺约 0.105 币，补到 11.4 币就够了。';
 });
 await math('6-63','切换存款与持股，寻找两种覆盖方式的最低成本',async({act,drag,see})=>{
  await drag(X(40/60));await act(...Array(9).fill('n+10'));await see(/存款到期得 10 币.*都够付/);
  await act('n-');await see(/还缺/);
  await act('n+','switch','n-10','n-10','n-10');await see(/1\/4 股值 10 币.*都够付/);
  await act('n-');await see(/还缺/);
  await act('n+');await see(/都够付.*6 币/);
  return '存款至少花 9 币，买 1/4 股只花 6 币。两边各少花 0.1 币，都会在股价 40 时出现缺口。';
 });
 await math('6-24','先放弃两张期权，再只行使看跌',async({act,see})=>{
  await act('settle');await see(/亏 7 币.*多收 11 币/);
  await act('other','settle');await see(/赚 4 币/);
  await act('buy','settle');await see(/亏 7 币/);
  await act('buy','settle');await see(/赚 4 币/);
  return '到期价 39 时，两张都放弃或都行权都会亏 7 币，只行使看跌能赚 4 币。';
 });
 await math('6-26','在严格触发点及其两侧比较价差与数字期权',async({act,see})=>{
  await act('buy','p-','settle');await see(/组合 0\.45 币，数字期权 0 币/);
  await act('p+','p+','settle');await see(/组合 0\.55 币，数字期权 1 币/);
  await act('p-','settle');await see(/组合 0\.5 币，数字期权 0 币/);
  return '49.9、50、50.1 三档下，价差支付 0.45、0.5、0.55 币，数字期权分别支付 0、0、1 币。';
 });
 await math('6-78','测试到期价低于和高于 50 时的两种持仓',async({act,drag,see})=>{
  await drag(X(.35));await act('settle');await see(/阿橘 35 币，阿白 35 币.*多收 15 币/);
  await act('other','settle');await see(/阿橘 35 币，阿白 50 币/);
  await drag(X(.7));await act('other','settle');await see(/阿橘 50 币，阿白 70 币/);
  return '到期价为 35 时阿白行使看跌，两人分别有 35 和 50 币。涨到 70 后阿白放弃行权，两人分别有 50 和 70 币。';
 });
 await math('6-66','改变两个行权价的间距，再调每档张数',async({act,see})=>{
  await see(/上档后收 2 币/);await act('d+');await see(/上档后收 1 币.*每档 1\/2 张/);
  await act('w+','w+');await see(/上档后收 2 币/);
  await act('d+','d+');await see(/上档后收 1 币.*相差 4 币，每档 1\/4 张/);
  return '间距为 2 时每档用 1/2 张，间距增至 4 时改用 1/4 张，高价段都付 1 币。';
 });
 await math('6-14','先买回过多股票，再微调净敞口',async({act,see,read,assert})=>{
  await act('s10+','s10+');assert.equal(await read('.mpMeter b'),'3');await see(/卖空 35 股/);
  await act('s-','s-','s-');assert.equal(await read('.mpMeter b'),'0');await see(/目前卖空 38 股.*本次交易.*买回17股/);
  return '买回 20 股后 Delta 为 3，再卖 3 股变为 0。共买回 17 股，最终卖空 38 股。';
 });
 await math('6-77','比较只卖股票和同时交易两种工具',async({act,see,find,assert})=>{
  const vals=async()=>find('.mpMeter b').allTextContents();
  await act('s10-','s10-','s10-');assert.deepEqual(await vals(),['0','6']);
  await act('reset','o10-','o10-','o10-');assert.deepEqual(await vals(),['15','0']);
  await act('s10-',...Array(5).fill('s-'));assert.deepEqual(await vals(),['0','0']);await see(/两项都抵消/);
  return '单卖 30 股只能消除 Delta。改卖 30 张期权和 15 股后，Delta 与 Gamma 同时归零。';
 });
 for(const [id,w,share] of [['6-29',.8,'80%'],['6-68',11/14,'11/14']]){
  await math(id,'拖动资金分配，比较相邻三种组合的方差',async({act,drag,see,read,assert})=>{
   const amount=async()=>Number(await read('.mpRead b'));
   await drag(.08+w*.84);const v=await amount();
   assert.equal(await read('.mpStack:first-child b'),share);
   await act('w-');assert.ok((await amount())>v);
   await act('w+','w+');assert.ok((await amount())>v);
   await act('reset');await see(/第一/);
   await drag(.08+w*.84);assert.equal(await amount(),v);
   return '第一'+(id==='6-29'?'个渔场':'支船队')+'分到 '+share+' 时，组合方差约为 '+v+'。往左或往右再调一份，方差都会升高。';
  });
 }
 await math('6-30','比较不同预留金额能覆盖哪些损失',async({act,see})=>{
  await act('n5+','n-');await see(/够付的概率 90%.*预留 − 4 币/);
  await act('n+');await see(/够付的概率 97%.*预留 − 5 币/);
  return '从 4 币补到 5 币，够付的概率从 90% 升到 97%，第一次达到 95% 的要求。';
 });
 await math('6-31','比较单船与两船合算的风险',async({act,see})=>{
  await see(/单船够付概率 96%/);
  await act('pool');await see(/两船合算够付概率 92\.16%/);
  await act('n5+','n5+','n-');await see(/够付概率 92\.16%.*预留 − 9 币/);
  await act('n+');await see(/够付概率 99\.84%.*预留 − 10 币/);
  return '单船不预留也有 96% 够付。两船合计不预留只有 92.16%，预留 10 币后升到 99.84%。';
 });
 await math('6-86','先漏选一次大额亏损，再补齐最差五天',async({act,see,el,assert})=>{
  await act('1+','1+','2+','2+','2+');await see(/还有损失更大的日子没选/);
  assert.ok(await el('0+').isDisabled());
  await act('2-','0+');await see(/共亏 100 币.*平均亏 20 币/);
  return '将一日零损失换成亏 80 币的一日，最差五天合计亏 100 币，平均亏 20 币。';
 });
 await math('6-81','修改第二天收盘价，核对触线与未触线的结算',async({act,see})=>{
  await act('settle');await see(/第 2 天触线，第一张支付 0 币.*第二张支付 5 币/);
  await act(...Array(5).fill('p-'));await see(/触线.*第二张支付 3\.333/);
  await act('p-');await see(/未触线，第一张支付 5 币.*第二张支付 3 币/);
  await act('reset','settle');await see(/第 2 天触线.*第二张支付 5 币/);
  return '第二天收盘价为 70 和 65 时第一张都作废。改到 64，第一张恢复支付 5 币，均价期权付 3 币。';
 });

 await market('4-9','跳完整条路线，试重复与撤销，再找齐九条不同走法',async({act,el,assert,click,see,find})=>{
  await act(3,3);assert.ok(await el(3).isDisabled());await act(1);await see(/已找到 1 种跳法/);
  await act('undo',1);await see(/已经走过/);await see(/已找到 1 种跳法/);
  const routes=['313','133','31111','13111','11311','11131','11113','1111111'];
  for(const [i,route] of routes.entries()){
   await act('reset',...route);await see(new RegExp('已找到 '+(i+2)+' 种跳法'));
  }
  await see(/全部找齐/);await click('summary');
  const names=await find('.mkRoutes li').allTextContents();
  assert.equal(new Set(names).size,9);assert.ok(names.every(n=>n.split('＋').reduce((s,x)=>s+Number(x),0)===7));
  return '在第六级不能跳三级，走重复路线不重计。最终走完全部 9 种跳法，逐条核对总和都为 7。';
 });
 await market('4-23','各试一次保留和换箱，再比较相同局面的胜负',async({act,find,click,see,read,assert})=>{
  await act(1);assert.equal(await find('.mkObject:enabled').count(),2);await act(1);await see(/保留了原箱/);
  const first=await read('.mkState');
  await act('reset',3);await click(find('.mkObject:enabled').filter({hasText:'换箱'}));await see(/换了箱子/);
  const other=await read('.mkState');
  await act('batch');const tally=await see(/同一批 102 局，换箱赢 \d+ 局，保留赢 \d+ 局/);
  const [,wins,kept]=tally.match(/换箱赢 (\d+) 局，保留赢 (\d+) 局/);assert.equal(+wins + +kept,102);
  return first+other+'计入模拟共 102 局，其中换箱赢 '+wins+' 局，保留赢 '+kept+' 局。';
 });
 for(const [id,n,player] of [['4-27',7,'阿橘'],['4-62',8,'先手']]){
  await market(id,'逐口试吃，比较不补和每次补回打乱两种规则',async({act,el,see,find,read,assert})=>{
   const results=[];
   for(const replenish of [false,true]){
    if(replenish)await act('mode');
    let i=0;
    for(;i<160;i++){
     const pos=(3*i+2)%n;
     assert.ok(await el(pos).isEnabled());
     await act(pos);
     if(await el('reset').count())break;
     assert.equal(await find('.mkSushi:enabled').count(),replenish?n:n-i-1);
    }
    const turn=i+1,text=await read('.mkState');
    assert.ok(text.includes('第 '+turn+' 口')&&text.includes('芥末'));assert.equal(text.includes(player),turn%2===1);
    results.push(text);await act('batch');await see(new RegExp((replenish?'补回':'不补')+' 101 局'));
    await act('reset');assert.equal(await find('.mkSushi:enabled').count(),n);
   }
   return '不补时，'+results[0]+'补回时，'+results[1]+'两种规则又各模拟了 100 局。';
  });
 }
 for(const id of ['4-28','4-29','4-63']){
  await market(id,'从安全起点挪一格、重新转动，核对辣寿司位置',async({act,find,see,read,assert})=>{
   const report=[];
   for(const adjacent of id==='4-63'?[false,true]:[id==='4-29']){
    if(id==='4-63'&&adjacent)await act('mode');
    const verify=async wanted=>{
     const labels=await find('.mkSlice span').allTextContents();
     const hot=labels.map((v,i)=>v==='辣'?i:-1).filter(i=>i>=0);
     assert.equal(hot.length,2);assert.ok(!hot.includes(0));if(adjacent)assert.equal(hot[1]-hot[0],1);
     const focus=await find('.mkSlice').evaluateAll(items=>items.findIndex(e=>e.classList.contains('mkFocus')));
     assert.ok(focus>=0&&focus<8);if(wanted!=null)assert.equal(focus,wanted);
     const text=await read('.mkState');assert.equal(text.includes('吃到了芥末'),hot.includes(focus));
     return text;
    };
    await act('move');const move=await verify(1);await act('reset','spin');const spin=await verify();
    await act('batch');await see(/前进 101 次/);await see(/重转 101 次/);
    report.push((adjacent?'相邻摆放':'随机摆放')+'，'+move+spin);
   }
   return report.join('')+'核对两种操作的落点后，各追加 100 次模拟。';
  });
 }
 for(const [id,values,optimal,mean,baseline] of [
  ['5-17',[1,2,3,4],[3,3],'3.25','2.5'],
  ['5-46',[2,4,6,8,10,12],[10,8],'28/3','7']
 ]){
  await market(id,'放弃前两次报价，比较起卖价并再试首轮成交',async({act,select,see,find,el,read,assert})=>{
   await act('wait','wait');await see(/第三轮，按 \d+ 币成交/);
   const offers=(await find('.mkOffer strong').allTextContents()).map(v=>parseInt(v));
   assert.ok(offers.every(x=>values.includes(x)));assert.ok((await read('.mkState')).includes(offers[2]+' 币'));
   await select('a',99);await select('b',99);await see(new RegExp('平均卖 '+baseline+' 币'));
   await act('reset');const first=parseInt(await read('.mkCurrent strong'));await act('sell');await see(new RegExp('卖了 '+first+' 币'));
   assert.equal(await el('wait').count(),0);
   await select('a',optimal[0]);await select('b',optimal[1]);
   await see(new RegExp('全部 '+values.length**3+' 种报价平均卖 '+mean+' 币'));
   return '连续报价 '+offers.join('、')+'，等到第三轮按 '+offers[2]+' 币成交。把前两轮起卖价设为 '+optimal.join('、')+' 币，全部报价平均卖 '+mean+' 币。';
  });
 }
 await market('5-18','尝试错误支持额，撤销后验证同一策略的六种赛果',async({act,select,see,read,assert})=>{
  await select('stake',8);await act('loss','win','win');await see(/夺冠，目标余额是 16 币/);
  await act('reset');
  for(const [i,path] of ['胜胜','胜负胜','胜负负','负胜胜','负胜负','负负'].entries()){
   if(i)await act('reset');
   for(const [index,letter] of Array.from(path).entries()){
    await select('stake',index===2?8:4);await act(letter==='胜'?'win':'loss');
   }
   await see(/余额正好/);await see(new RegExp('已通过 '+(i+1)+' / 6 种赛果'));
   const expected=path.endsWith('胜')?'16':'0';assert.ok((await read('.mkScene')).includes(expected+' 币'));
  }
  await act('undo');await select('stake',3);await see(/已通过 3 \/ 6/);
  await select('stake',4);await act('loss');await see(/已通过 6 \/ 6/);
  return '首局用完 8 币后，即使先输再连赢两次，余额也达不到 16 币。前两局各支持 4 币，打到第三局再支持 8 币，六种赛果全部达标。临时把第二局改为 3 币，只剩三种通过。';
 });
 await market('5-19','自己选择钱袋和离场时机，再试多个停手门槛',async({act,el,read,select,see})=>{
  await act('bag2');if(await el('leave').count())await act('leave');
  const result=await read('.mkState');
  await act('reset','draw');if(await el('leave').count())await act('bag1');if(await el('leave').count())await act('leave');
  for(const [stop,avg] of [[2,'1.222'],[4,'1.37'],[5,'1.292'],[3,'1.37']]){
   await select('threshold',stop);await see(new RegExp('长期平均带走 '+avg+' 币'));
  }
  return '第一局'+result.replace('这局','')+'比较 2、3、4、5 币四个门槛，3 币和 4 币时的长期平均收入都约为 1.37 币。';
 });
 await market('5-20','逐袋攒钱，核对达到门槛时是否自动结算',async({act,el,read,see,assert})=>{
  const ended=[];
  for(let round=0;round<2;round++){
   if(round)await act('reset');
   for(const id of round?['bag1','draw','bag2']:['bag2','bag1','draw']){
    await act(id);
    const balance=parseInt(await read('.mkScene strong'));
    assert.equal(await el('reset').count()>0,balance===0||balance>=3);if(!balance||balance>=3)break;
   }
   ended.push(await read('.mkState'));
  }
  await act('batch');const sample=await see(/模拟 100 局，平均带走 [0-9.]+ 币/);
  return '第一局'+ended[0].replace('这局','')+'第二局'+ended[1].replace('这局','')+'攒够 3 币或被海鸥叼走后自动结束。'+sample.match(/模拟 100 局，平均带走 [0-9.]+ 币。/)[0];
 });
 for(const [id,n] of [['5-21',4],['5-49',6]]){
  await market(id,'按自选顺序翻完一局，重开后主动停手',async({act,find,read,see,select,assert})=>{
   let balance=0,sequence='';
   for(let i=0;i<n;i++){
    const pos=n-1-i;await act(pos);const text=await read('[data-mk="'+pos+'"]');
    sequence+=text.includes('红')?'红':'黑';balance+=text.includes('红')?1:-1;
    assert.equal(await find('.mkCard:enabled').count(),n-1-i);
    if(i<n-1){
     const state=await read('.mkState');assert.ok(state.includes('余额 '+balance+' 币'));
     if(n===6){
      const r=3-sequence.split('红').length+1;
      assert.ok((await read('.mkInfo')).includes('红签的机会是 '+r+'/'+(n-1-i)));
     }
    }
   }
   await see(/不赚不亏/);
   await act('reset',1,'stop');const stopped=await read('.mkState');
   assert.match(stopped,/这局[赚亏]了 1 币/);assert.equal(await find('.mkCard:enabled').count(),0);
   if(n===6)await see(/若多抽一张.*平均净赚/);
   if(n===4){
    await select('goal',2);await see(/平均 1\/3 币/);
    await select('goal',1);await see(/平均 2\/3 币/);
   }
   return '第一局翻出'+sequence+'，翻完余额归零。第二局翻一次就停，'+stopped.replace('这局','')+(n===4?'按赚 1 币即停的门槛，六种牌序平均赚 2/3 币。':'逐次核对了剩余红黑签和下一次抽中的概率。');
  });
 }

 for(const [id,pattern,owner] of [['5-7','红蓝蓝','小白'],['5-8','蓝红红','你'],['5-35','红红蓝','你'],['5-36','蓝红红','你']]){
  await market(id,'亲手排灯并撤回一步，再切回随机闪灯检验计数',async({act,el,read,see,find,assert})=>{
   if(id==='5-35'){
    await act('lamp00','lamp02');await see(/灯语不能相同/);assert.ok(await el('all').isDisabled());
    await act('lamp02','lamp01');
   }
   if(id==='5-36')await act('lamp11','lamp12','lamp01','lamp02');
   const seq=Array.from(pattern,x=>x==='红'?'red':'blue');
   await act('manual',seq[0],seq[1],'undo');
   assert.equal(await find('.mkFlash').count(),1);
   await act(seq[1],seq[2]);await see(new RegExp('第 3 下，'+owner+'赢了'));
   assert.equal((await find('.mkLast').allTextContents()).join(''),pattern);
   assert.equal(await find('.mkInfo').count(),0);
   await act('manual','once');await see(/已闪 1 下/);await act('all');await see(/赢了！/);
   const winning=(await find('.mkLast').allTextContents()).join('');
   assert.equal((await find('.mkWin .mkOrb').allTextContents()).join(''),winning);
   await act('batch');await see(/赢了 \d+ \/ 201 局/);
   return '手动闪出'+pattern+'，第 3 下判定'+owner+'胜。随机局由'+winning+'先出现，追加模拟后统计为 201 局，未混入演练。';
  });
 }
 await market('7-12','切换最坏情况，试查已知亮灯，再撤回并连续二分',async({act,see,read,assert})=>{
  await act('mode',64);await see(/剩 32 个可能位置/);
  await act('undo');assert.doesNotMatch(await read(),/已查/);
  for(const [i,lamp] of [48,40,36,34,33].entries()){
   await act(lamp);await see(new RegExp('已查 '+(i+1)+' 次'));
   if(i<4)await see(new RegExp('剩 '+(16>>i)+' 个可能位置'));
  }
  await see(/第 33 盏最先亮/);
  return '先查已知的第 64 盏并未缩小范围。撤回后查第 48、40、36、34、33 盏，五次锁定第 33 盏。';
 });
 await market('7-46','拒绝非法灯号，再倍增寻找亮灯上界并二分',async({act,el,see,read,assert})=>{
  const probe=async n=>{await el('lampField').fill(String(n));await act('probe')};
  await probe(0);await see(/有效的正整数灯号/);assert.doesNotMatch(await read(),/已查/);
  await probe(2);await act('undo');assert.doesNotMatch(await read(),/已查/);
  let low=1,high=null,steps=0,lastDark=0,firstLight=Infinity,round=1;
  while(steps<64){
   if(low===high){
    if(steps>=5||round===6)break;
    // Some valid random layouts start at lamp 1. Play a longer layout too.
    await act('reset');low=1;high=null;steps=0;lastDark=0;firstLight=Infinity;round++;
   }
   const i=high==null?2**steps:Math.floor((low+high)/2);
   await probe(i);steps++;
   const current=await read('.mkRecent span:last-child');
   const lit=current.includes('亮');
   if(lit){high=i;firstLight=Math.min(i,firstLight)}else{low=i+1;lastDark=Math.max(lastDark,i)}
   assert.ok(lastDark<firstLight);
   await see(new RegExp('已查 '+steps+' 次'));
  }
  assert.equal(low,high);assert.equal(firstLight,lastDark+1);
  await see(new RegExp('第 '+low+' 盏最先亮'));
  return '灯号 0 被拒绝。'+(round>1?'重新抽取灯带后，':'')+(steps>=4?'先倍增再二分，':'')+'查了 '+steps+' 次，找到第 '+low+' 盏最先亮。';
 });
 for(const [id,size] of [['7-13',6],['7-61',12]]){
  await market(id,'按可见价格选下一格，验证排除规则和撤回',async({act,read,find,el,see,assert})=>{
   if(size===6){
    await see(/第 1 行第 6 列，63 大于 50/);
    await act(35);assert.equal(await find('.mkTable .mkOut').count(),4);
    await act('undo');await see(/已查 1 次/);
   }else{
    await act(0);await see(/应向[左下]移一格/);await see(/已查 1 次/);
   }
   async function chase(){
    const target=parseInt((await read('.mkToggle strong')).match(/\d+/)[0]);
    let seen=1;
    while(!await el('reset').count()&&seen<20){
     const v=Number(await read('.mkTileHere'));
     assert.notEqual(v,target);
     await act(v>target?'left':'down');seen++;
     await see(new RegExp('已查 '+seen+' 次'));
    }
    assert.ok(await el('reset').count());const note=await read('.mkState');
    if(note.includes('找到了'))assert.equal(Number(await read('.mkTileHere')),target);
    else{assert.match(note,/表里没有/);assert.ok(!(await find('.mkTile').allTextContents()).includes(String(target)))}
    return {seen,note};
   }
   const result=await chase();
   if(size===6){
    assert.ok(result.seen<=11);
    return '先验证最右列剩余四格都被排除，撤回后按大小查找，第 '+result.seen+' 次结束。'+result.note;
   }
   await act('long');const worst=await chase();
   assert.equal(worst.seen,19);assert.equal(await read('.mkTileHere'),'85');
   await act('undo');await see(/已查 18 次/);await act('left');await see(/已查 19 次/);
   return '跳格被拦下且没有增加次数。随机表查了 '+result.seen+' 次，最长路线查了 19 次，在左下角找到 85。';
  });
 }
 await market('3-16','双边移配重，验证最小损失和复位',async({act,see,find,assert})=>{
  await act('plus','plus');await see(/x＝8.*y＝4/);await see(/最低损失 96/);
  await act('plus');assert.equal(await find('.mkReadout strong').innerText(),'99');
  await act('reset');await see(/最低损失 108/);
  await find('input').press('End');await see(/x＝12.*y＝0/);
  await act('minus','minus','minus','minus');assert.equal(await find('.mkReadout strong').innerText(),'96');
  return '配重 8 和 4 时损失为 96，继续挪到 9 和 3 时上升为 99。复位后从边界也能调回最低点。';
 });
 await market('6-12','先卖出已有股票再卖空，核对涨跌两种情形',async({act,see,find,read,assert})=>{
  await act(...Array(5).fill('minus'));await see(/现持 0 股/);
  await find('input').press('Home');await see(/现在卖空 55 股/);
  for(let j=0;j<29;j++)await find('input').press('ArrowRight');
  await see(/卖出 31 股，现在卖空 26 股/);
  const meters=()=>find('.mkBalance b').allTextContents();
  assert.deepEqual(await meters(),['＋2.6','−2.6','0']);
  await act('flip');assert.deepEqual(await meters(),['−2.6','＋2.6','0']);
  assert.ok((await read('.mkInfo')).endsWith('＝ 0'));
  return '先卖掉原有 5 股，再卖空 26 股。股价涨跌 0.1 币时，期权与股票的估算盈亏都正好抵消。';
 });
};
