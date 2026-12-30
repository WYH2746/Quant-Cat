const test = require('node:test');
const assert = require('node:assert/strict');
const {
  captain, quoteMean, gullMean, drawGull, cardMean, sushiPair,
  matchStep, verifiedPaths, stairPaths, lampRun, lampWinner, trialRatio, nextCardMean, searchLamp, priceTable, excluded, validPriceStep, weightLoss, stockTrade
} = require('../market-games.js');

const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-10, `${x} ≠ ${y}`);

test('人工演练必须恰好以目标灯语结尾，允许共享前缀',()=>{
 const patterns=['蓝红红','红红蓝'];
 assert.equal(lampWinner('蓝红',patterns),-1);
 assert.equal(lampWinner('蓝蓝红红',patterns),0);
 assert.equal(lampWinner('红红蓝',patterns),1);
 assert.equal(lampWinner('红红',patterns),-1);
});
test('比较门槛时保留可读的精确均值',()=>{
 assert.equal(trialRatio(quoteMean([2,4,6,8,10,12],10,8),216),'28/3');
 assert.equal(trialRatio(quoteMean([1,2,3,4],3,3),64),'3.25');
 assert.equal(trialRatio(cardMean(2,1),6),'2/3');
});
test('抽签后若继续，计算的是包含已赚金额的最优期望',()=>{
 for(let b=0;b<=3;b++)for(let r=0;r<=3;r++){
  if(!b&&!r)continue;
  const best=(x,y)=>Math.max(x-y,nextCardMean(x,y));
  const gain=((b?b*best(b-1,r):0)+(r?r*best(b,r-1):0))/(b+r);
  close(nextCardMean(b,r),gain);
  if(!b)close(gain,0);
  if(!r)close(gain,b-1);
 }
 close(nextCardMean(2,2),2/3);
 close(nextCardMean(3,3),.85);
});
test('七级台阶及四箱换选', () => {
  assert.equal(stairPaths(), 9);
  for (let first = 0; first < 4; first++) {
    let swaps = 0;
    for (let hidden = 0; hidden < 4; hidden++) {
      const {pearl, other} = captain(first, () => (hidden + .5) / 4);
      assert.equal(pearl, hidden);
      assert.notEqual(first, other);
      assert.ok(pearl === first || pearl === other);
      if (pearl === other) swaps++;
    }
    assert.equal(swaps, 3);
  }
});

test('两份相邻的芥末在已知安全起点之后有六种摆法', () => {
  for (let i = 1; i <= 6; i++) {
    assert.deepEqual(sushiPair(true, () => (i - .5) / 6), [i, i+1]);
  }
});

test('卖鱼的门槛计算与所有三轮报价逐一比对', () => {
  for (const prices of [[1,2,3,4], [2,4,6,8,10,12]]) {
    const choices = [...prices, 99];
    for (const a of choices) for (const b of choices) {
      let total = 0;
      for (const x of prices) for (const y of prices) for (const z of prices)
        total += x >= a ? x : y >= b ? y : z;
      close(quoteMean(prices, a, b), total / prices.length ** 3);
    }
  }
});

test('海鸥清零、止盈同值、红黑签不放回', () => {
  for (let bag=0; bag<3; bag++) {
    const results = [0,1,2].map(i => drawGull(3, () => i/3, bag).balance);
    assert.deepEqual(results.sort(), [0,4,5]);
  }
  close(gullMean(3), 37/27);
  close(gullMean(4), 37/27);
  close(cardMean(2,1), 2/3);
  close(cardMean(2,2), 1/3);
});

test('橘队六条比赛路径的余额', () => {
  const walk = s => {
    if (s.wins===2 || s.losses===2) {
      assert.equal(s.coins, s.wins===2 ? 16 : 0);
      return 1;
    }
    const stake = s.path.length===2 ? 8 : 4;
    return walk(matchStep(s,stake,true))+walk(matchStep(s,stake,false));
  };
  assert.equal(walk({coins:8,wins:0,losses:0,path:''}),6);
});

test('5-18 临时换投入额时只保留与当前分支无关的赛果，改回不丢进度', () => {
 const victories=new Set(['胜胜','胜负胜','胜负负','负负','负胜负','负胜胜']);
 const bets=new Map([['',4],['胜',4],['负',4],['胜负',8],['负胜',8]]);
 assert.equal(verifiedPaths(victories,bets,'',3),0);
 assert.equal(verifiedPaths(victories,bets,'胜',2),3);
 assert.equal(verifiedPaths(victories,bets,'负胜',1),4);
 assert.equal(verifiedPaths(victories,bets,'负胜',8),6);
 assert.equal(verifiedPaths(victories,bets,'胜胜',0),6);
 assert.equal(victories.size,6);
});

test('灯语取第一个连续匹配，区分重叠和先后', () => {
  for (const [a,b,tape,expect] of [
    ['蓝蓝蓝','红蓝蓝','蓝蓝蓝红蓝蓝',true], ['蓝蓝蓝','红蓝蓝','蓝红蓝蓝蓝',false],
    ['蓝红红','红红蓝','蓝红蓝红红蓝',true], ['蓝红红','红红蓝','红红红红蓝',false],
    ['红红蓝','红蓝红','红红蓝红',true]
  ]) {
    let i=0;
    assert.equal(lampRun(a,b,()=>tape[i++]==='蓝'?.75:.25),expect);
  }
});

test('查询灯号时，两边界始终包含真实起点，最坏情况保留较多的可能', () => {
  for (let i = 33; i < 64; i++) {
    const {lo,hi} = searchLamp(33,64,i,null);
    assert.equal(hi-lo+1, Math.max(i-32,64-i));
  }
  for(let target=1;target<=1024;target++) {
    let lo=1,hi=null,idx=1,calls=0;
    while (lo!==hi) {
      ({lo,hi}=searchLamp(lo,hi,idx,target));
      assert.ok(lo<=target && (hi===null || target<=hi));
      assert.ok(++calls<25);
      idx=hi===null ? idx*2 : Math.floor((lo+hi)/2);
    }
    assert.equal(lo,target);
  }
});

test('报价表严格递增，排除规则不会误删目标，最坏实例确实有 19 步', () => {
  for(const [small,long] of [[true,false],[false,false],[false,true]]) {
    const m = priceTable(small,long,()=>.65);
    const w=m[0].length,h=m.length;
    if(small)assert.equal(m[0][5],63);
    for (const row of m) for(let i=1;i<w;i++)assert.ok(row[i-1]<row[i]);
    for (let r=1;r<h;r++) for(let c=0;c<w;c++)assert.ok(m[r-1][c]<m[r][c]);
    for(const target of [50,...m.flat()]) {
      let r=0,c=w-1;
      const trace=[];
      while (r<h && c>=0) {
        const v=m[r][c];
        trace.push({r,c,v});
        if(v===target)break;
        if(v<target)r++;
        else c--;
      }
      assert.equal(trace.at(-1).v===target,m.flat().includes(target));
      if(long&&target===m[h-1][0])assert.equal(trace.length,19);
      for (let i=0;i<h;i++) for (let j=0;j<w;j++) {
        if(m[i][j]===target)assert.equal(excluded(i,j,trace,target),false);
      }
    }
  }
});

test('两边配重总和不变，损失按配重平方和计算', () => {
  for(let t=0;t<=120;t++) {
    const x=t/10,{y,total}=weightLoss(x);
    close(x+y,12);
    close(total,96+3*(y-4)**2);
  }
});

test('7-61 点击跳格、回头或反方向都不能给规定路线增加步数', () => {
 const grid=priceTable(false,true);
 for(const target of grid.flat()){
  let r=0,c=11,count=1;
  while(grid[r][c]!==target){
   const last={r,c,v:grid[r][c]};
   const next=last.v>target?[r,c-1]:[r+1,c];
   for(let i=0;i<8;i++)for(let j=0;j<12;j++){
    assert.equal(validPriceStep(last,target,i,j),i===next[0]&&j===next[1]);
   }
   [r,c]=next;
   assert.ok(++count<=19);
  }
  assert.equal(validPriceStep({r,c,v:grid[r][c]},target,r+1,c),false);
  if(r===7&&c===0)assert.equal(count,19);
 }
});

test('调股时把已有的 5 股计入，盈亏随小幅涨跌反转', () => {
  for(let n=-60;n<=30;n++){
    const up=stockTrade(n,.1),down=stockTrade(n,-.1);
    close(up.total,up.stock+up.options);
    close(up.total,-down.total);
    assert.equal(up.delta===0,n===-31);
    assert.equal(up.shares,n+5);
  }
});
