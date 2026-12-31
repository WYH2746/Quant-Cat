// Curated interactions for the tide and simulation exercises.
'use strict';
module.exports=async({run})=>{
 const cases=[
  ['4-90','让窗口对准 2，再收窄到一个点','two pin','箱数落在窗口内：40%'],
  ['5-22','往前多预测一小时，再换一批样本','t=5 sample','后 3 小时'],
  ['5-23','换到负潮位，确认平方值不变','x=2 flip','平方表显示 4'],
  ['5-24','找到起初上涨，后来落到零以下的方向','angle=300','符合！'],
  ['5-25','改变警戒范围，再试一千次','a=4 a=3 many','1000 趟平均耗时'],
  ['5-27','移远临时停止线','b=50','平均要等 100 个'],
  ['5-28','把起点放在边界，检查立即停表','x=4 one','100%'],
  ['5-29','反向漂移后重新统计','many mu=-0.5 one','/ 1 趟'],
  ['5-30','将上界移远到 12','b=12','5%'],
  ['5-31','预测负潮位的读数','b=-2','预测值 −4'],
  ['5-32','用相反潮位测试漂移的符号','flip','平均变化是 −3'],
  ['5-50','比较重用同一个数和每步独立抽样','fresh again','独立抽'],
  ['5-51','把两个漂移都调平','a=1 b=4.5','漂移消失'],
  ['5-53','修改上下界，单步后再批量实验','a=5 b=3 one many','1001 趟'],
  ['5-55','比较未来预测和零潮位特例','b=2 zero','预测值 0'],
  ['5-56','调平立方表后反向验证','k=3 flip','剩 0'],
  ['5-64','先交换两次读数时刻，再试原题','s=9 s=2 t=8','相关系数约 0.5'],
  ['5-65','先试常数，再抵消漂移','k=0 k=-2','漂移消失'],
  ['7-14','查看相邻调用数的比例','n=19 next','1.618'],
  ['7-22','放大三倍再取高分位','sd=3 p=90','方差变成 9'],
  ['7-24','把原有模拟量扩大九倍','m=9','标准误 0.2'],
  ['7-25','调低相关系数，换一组风','r=-0.5 wind','理论方差为 4'],
  ['7-26','完成平移和缩放','center=3 scale=2','原来的 7 → 2'],
  ['7-29','移动中点，比较左右斜率','mid=5.6 orig','右斜率减去左斜率得 0.2'],
  ['7-36','在同一规模下比较三种合并成本','one square linear','全树共 80 步'],
  ['7-47','撤销一步再用平方跳到第 13 项','plus back double plus double double plus','到达目标'],
  ['7-52','给同一批数加符号再恢复','draw coin positive','正数 500'],
  ['7-53','四批合计 100 条路径','m=4 reroll','方差为 0.25'],
  ['7-54','三种配对方式都试一次','fresh same opposite wind','冲击能抵消'],
  ['7-55','把点数扩大再换随机点','k=5 again','Sobol 空 0 格'],
  ['7-56','先跳层，再从已知温度填满网格','cell32 cell11 cell13 cell12 cell21 cell23 cell22 cell31 cell32 cell33','填完了'],
  ['7-57','试出后向欧拉的平衡温度','v=4','两边相等'],
  ['7-59','展开四叉树并折回一层','down down up down down','全树共 2816 步'],
  ['7-65','压低倍数找到缺口，再覆盖全区间','x=1 m=1.31 m=1.32','盖住整条绿线'],
  ['7-66','缩小差分步长重新抽样','h=0.01 draw','每次贡献 50'],
  ['7-67','改变步长再恢复原题','r=1 r=0.5 v=4','两边相等']
 ];
 for(const [id,title,steps,needle] of cases)await run(id,title,async({find,click,read,assert,root})=>{
  for(const action of steps.split(' ')){
   if(action.startsWith('cell'))await click('[data-cell="'+action.slice(4)+'"]');
   else if(action.includes('=')){
    const [key,value]=action.split('='),input=find('[data-dn="'+key+'"]');
    const [min,max,step]=await input.evaluate(el=>[+el.min,+el.max,+el.step]);
    const current=Number(await input.inputValue());
    const nearest=Math.min(Math.abs(current-value),value-min,max-value);
    if(nearest===value-min)await input.press('Home');
    else if(nearest===max-value)await input.press('End');
    const now=Number(await input.inputValue());
    for(let j=0;j<Math.round(Math.abs(value-now)/step);j++)await input.press(value>now?'ArrowRight':'ArrowLeft');
    assert.equal(+await input.inputValue(),+value);
   }else await click('[data-dn-act="'+action+'"]');
   if(id==='7-56'&&action==='cell32'&&!await find('[data-cell="32"]').isDisabled())assert.match(await read(),/还缺温度/);
   if(id==='4-90'&&action==='pin')assert.match(await read(),/鱼长落在窗口内：0%/);
   if(id==='5-65'&&action==='k=0')assert.match(await read(),/恒为 1/);
   if(id==='7-65'&&action==='m=1.31')assert.match(await read(),/低于/);
  }
  const text=await read();
  assert.ok(text.includes(needle),id+' expected '+needle+' in '+text);
  const clipped=await root.evaluate(e=>[...e.querySelectorAll('button,output,.dnNote')].filter(n=>n.scrollWidth>n.clientWidth+2&&n.clientWidth).map(n=>n.textContent));
  assert.deepEqual(clipped,[]);
  return (await read('.dnNote')).trim();
 });
};
