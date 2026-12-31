// The same 35 scenarios run on a touch viewport and on desktop.
// Use real control events and verify the values visible to the player.
'use strict';
module.exports=async function play({run}){
 const exercise=(n,title,steps)=>run('6-'+n,title,async({page,click,find,read,assert})=>{
  for(const step of steps){
   if(typeof step==='string'){
    await click('[data-mf="'+step+'"]');
   }else if(step instanceof RegExp){
    assert.match((await read('.mfResult')).replace(/\s+/g,' '),step);
   }else if(step[0]==='drag'){
    const chart=find('[data-mf-drag]');await chart.scrollIntoViewIfNeeded();
    const b=await chart.boundingBox();
    await page.mouse.move(b.x+b.width*.5,b.y+b.height*.5);await page.mouse.down();
    await page.mouse.move(b.x+b.width*step[1],b.y+b.height*step[2],{steps:3});await page.mouse.up();
   }else{
    const [i,target]=step,control=find('[data-mf-range="'+i+'"]');
    const {min,max,inc,now}=await control.evaluate(el=>({min:+el.min,max:+el.max,inc:+el.step,now:+el.value}));
    const offset=x=>Math.round((target-x)/inc);
    const choices=[[now,''],[min,'Home'],[max,'End']].sort(([a],[b])=>Math.abs(offset(a))-Math.abs(offset(b)));
    const [start,key]=choices[0];if(key)await control.press(key);
    const d=offset(start);
    for(let j=0;j<Math.abs(d);j++)await control.press(d>0?'ArrowRight':'ArrowLeft');
    assert.equal(+await control.inputValue(),target);
   }
  }
  return title+'。'+(await read('.mfResult')).replace(/\s+/g,' ');
 });
 await exercise(1,'对比提高波动率和提高利率',['0:3',[1,30],/看涨 14.23 .*＋3.78.*看跌 9.35 .*＋3.78/,'0:2',[1,10],/看涨 13.27 .*＋2.82.*看跌 3.75 .*−1.82/]);
 await exercise(5,'两种波动率下分别配平',[ [0,-2],/刚好抵消/,[1,30],/合计每年 ＋2.5/,[0,-4.5],/刚好抵消/ ]);
 await exercise(8,'调整定价概率使股价均值等于存款',[ [0,40],/股票均值 21 存款本息 21/,'0:up',/多 0.75 币/ ]);
 await exercise(11,'两种终价对称分开，比较平均支付',[ [0,5],/平均支付 13.33 按均价支付 10/,[0,9],/平均支付 52.63/ ]);
 await exercise(13,'把期限缩到最后半小时',[ '0:up',[0,7],/Delta 0.5008 .*0.5987/ ]);
 await exercise(16,'多次把剩余时间缩短到四分之一',[ [0,4],/2.001 倍/,[0,7],/2 倍/ ]);
 await exercise(17,'改为深度实值看跌，再让时间流逝',[ [0,50],/看跌变动 ＋0.01298/,[1,90],/看跌变动 ＋1.17783/ ]);
 await exercise(18,'把黄点从负三拖到正三',[ ['drag',.216,.5],/净损益 ＋3.6.*−3/,['drag',.784,.5],/净损益 ＋3.6.*\(3\)/ ]);
 await exercise(21,'让两次波动率的均值保持不变',[ [0,10],/波动率 10% .*波动率 30% .*7.9556.*7.9656/,[0,18],/低了 0.03209/ ]);
 await exercise(27,'在亏损时放弃，再以更高股价交换',['2:1',/净收入 −10/,'2:0',/净收入 0/,[0,75],'2:1',/净收入 ＋25 币 折成 B ＋0.5 股/]);
 await exercise(28,'把两船方向从斜角拖到同向，再反向',[ ['drag',.684,.235],/比值波动率 30%/,['drag',.865,.827],/比值波动率 0%/,['drag',.144,.827],/比值波动率 60%/ ]);
 await exercise(34,'更换贴现因子后解除相同利率约束',[ '1:0',/期货报价 100 远期报价 100/,[0,.75],/期货报价 100 远期报价 100/,[0,.8],'1:1',/远期报价 102.35/ ]);
 await exercise(36,'相同冲击下比较不同利率的波幅',['1:1','2:2',/随机冲击 ＋0.25/,[0,4],/随机冲击 ＋0.5/,[0,9],/随机冲击 ＋0.75/]);
 await exercise(37,'改变反馈正负，观察同一偏差四年后是收敛还是放大',['1:0',/四年后偏差 ＋0.4/,'1:2',/四年后偏差 ＋9.91/]);
 await exercise(39,'在除息前后选行权日，切换美式和欧式的可行权时段',['2:1',/欧式可收 还未到期 美式可收 10/,'3:1',/欧式可收 0 美式可收 0/,'1:1',/欧式可收 10 美式可收 10/]);
 await exercise(41,'把提前行权溢价调到上下界以外',[ [0,-1],/不能比欧式便宜/,[0,4],/看涨减看跌 4 币.*没有越界/,[0,5],/太贵了/ ]);
 await exercise(42,'在高低两种终价下选择买回办法',['1:1',/还股后剩下 ＋5/,[0,20],/可少付 30/,'1:0',/还股后剩下 ＋35/]);
 await exercise(45,'卖空配平一阶损益，再多卖一点',[ [0,.6],/组合 Delta 0 .*一阶损益抵消/,[0,1],/组合 Delta −0.4/ ]);
 await exercise(46,'在涨跌两条路径上检查条件均值',['0:1',/当前值 140 下年条件均值 154/,'1:1',/当前值 127.27 下年条件均值 127.27/,'0:2',/当前值 72.73 下年条件均值 72.73/]);
 await exercise(48,'先用整股对冲，再允许拆股',['1:up',/组合 Delta −0.63/,'0:1',[1,.37],/一阶损益抵消/,'0:0',/组合 Delta 0.37/]);
 await exercise(49,'比较按概率和按股价加权的行权路径',[ [1,60],/38.21%.*61.79%/,[0,140],/19.47%.*39.71%/ ]);
 await exercise(50,'把期限从一年拉到四年，比较核的标准差',[ [0,1],/高斯核标准差 0.2/,[0,4],/高斯核标准差 0.4/ ]);
 await exercise(51,'提高利率，看平均支付和现值各自变化',[ [0,5],/平均支付 0.99 .*0.9418/,[0,10],/平均支付 0.9418 .*0.8521/ ]);
 await exercise(53,'用两种股价检验密度抵消',['1:2',/19.05342 .*19.05342/,[0,150],/6.22728 .*6.22728/]);
 await exercise(55,'提高股价，再重建对冲组合',[ [0,120],/净值 3.16 剩余 Delta 0.2786/,'1:1',/0.8773 .*80.729 .*净值 0 剩余 Delta 0/ ]);
 await exercise(56,'把临期股价从价外拖到平值',[ [0,7],/看涨 Γ 0 看跌 Γ 0/,['drag',.5,.4],/看涨 Γ 2.55323 看跌 Γ 2.55323/ ]);
 await exercise(57,'把临期股价拖到时间损耗最陡处',[ [0,7],/Theta（币\/年） 0 /,['drag',.5,.4],/−512.1456/ ]);
 await exercise(59,'保持同样价格变动，延长等待时间',[ [0,1],/净损益 ＋0.4/,'1:up',/净损益 0/,'1:up',/净损益 −0.4/ ]);
 await exercise(62,'保持平均波动率，换行权价让两种报价的高低反转',[ [0,10],/低了 0.01236/,[1,140],/高出 0.66253/ ]);
 await exercise(65,'拖拢两点估算斜率，再把期限缩短到一天',[ ['drag',.5,.5],/斜率为 0.03986/,[0,1],/斜率为 0.38048/ ]);
 await exercise(71,'用持货收益抵消费用，再提高报价',[ [1,6],[2,100],/持货成本 100 到期净收入 0/,'2:up',/到期净收入 ＋1/ ]);
 await exercise(74,'在平均股价不变时先合并再拉开两种终价',[ [0,0],/贴现到今天 15/,[0,60],/贴现到今天 34.5/ ]);
 await exercise(83,'拖动面积，比较实现波动率相差五个百分点时的得失',[ ['drag',.625,.5],/净收 225 币/,['drag',.375,.75],/净付 175 币/ ]);
 await exercise(84,'改变相关性，再把两股波动率调成相同',[ [0,.5],/以货币账户计价 1% 以 B 股计价 0%/,[0,1],/以货币账户计价 −2%/,[1,30],/刚好抵消/ ]);
 await exercise(85,'在相同收益率下重配船队、改变相关性',[ [1,75],/9% 组合波动率 12.31%/,[0,20],[1,35],/9% 组合波动率 10.61%/,'2:1',/9% 组合波动率 11.37%/ ]);
};
