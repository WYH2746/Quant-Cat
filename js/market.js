// All coin values are in game currency. The random sampler never decides a pass.
(function(root) {
  'use strict';
  const names=['沙丁鱼','红鲷鱼','黄金鱼'];
  const titles=['盲盒鱼市','金鳞警报','双箱竞拍','最后一网'];
  const topics=['数学期望','贝叶斯公式','最大值分布','最优停止'];
  const round=n=>Math.round(n*1e8)/1e8;
  const sum=arr=>arr.reduce((a,b)=>a+b,0);
  const dot=(a,b)=>sum(a.map((v,i)=>v*b[i]));
  const pct=x=>round(x*100)+'%';
  const mix=(p,x)=>x.map((v,i)=>v+' × '+pct(p[i])).join(' + ');
  const choose=(p,rng)=>{const x=rng();return x<p[0]?0:x<p[0]+p[1]?1:2;};
  function level(i,bonus=false){
    if(!Number.isInteger(i)||i<0||i>3) throw new RangeError('invalid level');
    const [p,x]=[
      bonus?[[.6,.3,.1],[2,8,18]]:[[.5,.4,.1],[2,6,16]],
      bonus?[[.7,.2,.1],[2,8,18]]:[[.5,.4,.1],[2,6,16]],
      bonus?[[.6,.3,.1],[2,7,17]]:[[.5,.3,.2],[2,6,16]],
      bonus?[[.4,.4,.2],[2,6,16]]:[[.5,.4,.1],[2,6,16]]
    ][i];
    const L={i,title:titles[i],topic:topics[i],p,x,names,bonus};
    const ev=round(dot(p,x));
    if(i===0){
      Object.assign(L,{
        story:bonus?'今天进了新货，黄金鱼也涨价了。昨天的报价还管用吗？':'新人，来收鱼啦！每箱随机一条，按标价卖。',
        task:'每箱出多少币，长期平均刚好不赚不亏？',
        hint:'想象收了 100 箱。每种鱼大约有几条？把预计卖到的钱加起来，再除以 100。',
        answer:ev,
        explain:'先把每种鱼的售价乘以它出现的概率，再相加。\n每箱平均能卖 '+mix(p,x)+' = '+ev+' 币。\n每箱也按 '+ev+' 币收，长期平均利润就为 0。单独一条鱼不必正好值这个价。'
      });
    }else if(i===1){
      const glow=bonus?[.1,.2,.7]:[.1,.2,.9];
      const counts=p.map((z,j)=>round(z*glow[j]*100));
      const total=round(sum(counts)),gold=counts[2];
      const answer=Math.round(100*gold/total);
      Object.assign(L,{glow,answer,
        story:'探测灯亮了！黄金鱼容易触发它，可普通鱼偶尔也会让灯亮。',
        task:'从全部亮灯的箱子里随机选一箱，开出黄金鱼的概率是多少？四舍五入到整数百分比。',
        hint:'从 100 箱出发，用每种鱼的占比乘以它的亮灯率。分母只算亮灯的箱子。',
        explain:'按 100 箱算，三种鱼平均各有 '+p.map(v=>round(v*100)).join('、')+' 箱。乘上各自的亮灯率，平均各亮 '+counts.join('、')+' 箱。\n已经知道灯亮了，所以只看这 '+total+' 箱。其中有 '+gold+' 箱黄金鱼。\nP(黄金鱼｜亮灯) = '+gold+' ÷ '+total+' ≈ '+answer+'%。若问黄金鱼亮灯的概率，才用全部黄金鱼作分母。'
      });
    }else if(i===2){
      const a=round(p[0]**2),b=round((p[0]+p[1])**2);
      const odds=[a,round(b-a),round(1-b)];
      const answer=round(dot(odds,x));
      Object.assign(L,{answer,odds,
        story:'船长改了规矩。买一张票能独立开两箱，只带走更贵的那条，同价任选一条。',
        task:'每张票定价多少币，长期平均正好回本？',
        hint:'拿到沙丁鱼，必须两箱都是沙丁鱼。拿到黄金鱼，只要两箱里至少有一条黄金鱼。',
        explain:'要带走沙丁鱼，两箱都得是沙丁鱼。概率是 '+pct(p[0])+' × '+pct(p[0])+' = '+pct(a)+'。\n两箱都没黄金鱼的概率是 '+pct(1-p[2])+' × '+pct(1-p[2])+' = '+pct(b)+'。所以带走黄金鱼的概率是 1 − '+pct(b)+' = '+pct(odds[2])+'。\n没黄金鱼，又不全是沙丁鱼，就带走红鲷鱼。概率是 '+pct(b)+' − '+pct(a)+' = '+pct(odds[1])+'。\n把三种售价分别乘以带走它的概率，平均每张票值 '+mix(odds,x)+' = '+answer+' 币。'
      });
    }else{
      const second=round(dot(p,x.map(v=>Math.max(v,ev))));
      const thresholds=[second,ev];
      const policy=thresholds.map(t=>x.map(v=>v>=t));
      const best=round(dot(p,x.map(v=>Math.max(v,second))));
      Object.assign(L,{thresholds,policy,best,
        story:'收市前能免费捞三网。每网独立，留鱼就结束，放回就失去这条，第三网必须留。',
        task:'点选前两网每种鱼的去留，让最终平均收入最高。',
        hint:'从最后一网倒推。把手中的鱼价与放回后还能获得的平均收入比较。',
        explain:'第三网必须留，平均能卖 '+mix(p,x)+' = '+ev+' 币。\n第二网若放回，就只能等第三网。所以手里的鱼至少值 '+ev+' 币才留下。\n每种鱼都选更划算的做法，第二网开始平均能得 '+mix(p,x.map(v=>Math.max(v,ev)))+' = '+second+' 币。\n第一网就用 '+second+' 币来比较。'+(bonus?'所以前两网捞到红鲷鱼都放回。':'所以第一网放回红鲷鱼，第二网却留下。')+'\n从第一网算起，平均收入是 '+mix(p,x.map(v=>Math.max(v,second)))+' = '+best+' 币。'
      });
    }
    return L;
  }
  function run(L,policy,rng=Math.random){
    let j=choose(L.p,rng),first=j,draws=[j];
    if(L.i===1)return {j,value:L.x[j],lit:rng()<L.glow[j],draws};
    if(L.i===2){const k=choose(L.p,rng);draws.push(k);j=Math.max(first,k);}
    if(L.i===3)for(let t=0;t<2&&!policy[t][j];t++){j=choose(L.p,rng);draws.push(j);}
    return {j,value:L.x[j],draws};
  }
  function check(L,guess){
    if(L.i===3){
      for(let t=1;t>=0;t--)for(let j=0;j<3;j++){
        if(guess[t][j]!==L.policy[t][j]){
          const fish='第'+['一','二'][t]+'网的'+names[j]+'值 '+L.x[j]+' 币。';
          const next=t===1?'最后一网':'从第二网开始按最优策略捞';
          return {ok:false,cell:[t,j],feedback:fish+next+'平均能得 '+L.thresholds[t]+' 币，哪边更多？'};
        }
      }
      return {ok:true};
    }
    if(!Number.isFinite(guess))return {ok:false,feedback:'先调整一下滑杆。'};
    if(Math.abs(guess-L.answer)<1e-7)return {ok:true};
    const high=guess>L.answer;
    if(L.i===1){
      const gold=round(100*L.p[2]*L.glow[2]);
      const step=high?'普通鱼也会亮灯，一共亮了几箱？':'只在亮灯的箱子里算黄金鱼的占比。';
      return {ok:false,feedback:(high?'估高了':'估低了')+'，平均每 100 箱有 '+gold+' 箱黄金鱼亮灯。'+step};
    }
    const price='你的报价'+(high?'偏高':'偏低')+'，每 10 '+(L.i===2?'张票':'箱鱼')+'共 '+round(10*guess)+' 币。';
    const step=L.i===2?(high?'每次只能带走一条，两箱都没黄金鱼的概率是多少？':'只要一箱有黄金鱼就能带走它，两箱都没有的概率是多少？'):
      '按比例，这些鱼平均能卖 '+L.p.map((p,i)=>round(p*10)+'×'+L.x[i]).join('＋')+' 币。';
    return {ok:false,feedback:price+step};
  }
  const api={level,run,check};root.Market=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
