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
        explain:'每种鱼对均价的贡献，等于售价乘以出现概率。\n'+mix(p,x)+' = '+ev+' 币。\n按这个价格收箱，平均利润为零。哪怕一箱也开不出恰好值 '+ev+' 币的鱼，这个均价依然有意义。'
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
        explain:'平均每 100 箱里，三种鱼分别有 '+counts.join('、')+' 箱亮灯。亮灯的总共 '+total+' 箱，其中黄金鱼有 '+gold+' 箱。\nP(黄金鱼｜亮灯) = '+gold+' ÷ '+total+' ≈ '+answer+'%。\n已知鱼种求亮灯率，和已知亮灯求鱼种，分母不同。'
      });
    }else if(i===2){
      const a=round(p[0]**2),b=round((p[0]+p[1])**2);
      const odds=[a,round(b-a),round(1-b)];
      const answer=round(dot(odds,x));
      Object.assign(L,{answer,odds,
        story:'船长改了规矩。买一张票能独立开两箱，只带走更贵的那条，同价任选一条。',
        task:'每张票定价多少币，长期平均正好回本？',
        hint:'拿到沙丁鱼，必须两箱都是沙丁鱼。拿到黄金鱼，只要两箱里至少有一条黄金鱼。',
        explain:'两箱都是沙丁鱼的概率是 '+pct(p[0])+'² = '+pct(a)+'。两箱都没黄金鱼的概率是 '+pct(1-p[2])+'² = '+pct(b)+'。\n所以最后拿到三种鱼的概率依次是 '+odds.map(pct).join('、')+'。\n'+mix(odds,x)+' = '+answer+' 币。'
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
        explain:'第三网必须留，均值 '+ev+' 币。所以第二网只留不低于 '+ev+' 币的鱼，其余放回。\n这样从第二网开始，平均能得 '+second+' 币。第一网就该用 '+second+' 币作门槛。\n整套策略平均能赚 '+best+' 币。'+(bonus?'概率变了，红鲷鱼在第二网也不值得留。':'第一网嫌小的红鲷鱼，到第二网就值得留下了。')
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
          return {ok:false,feedback:'再看看第'+['一','二'][t]+'网的'+names[j]+'。拿到 '+L.x[j]+' 币和继续捞，哪个平均更值？'};
        }
      }
      return {ok:true};
    }
    if(!Number.isFinite(guess))return {ok:false,feedback:'先调整一下滑杆。'};
    if(Math.abs(guess-L.answer)<1e-7)return {ok:true};
    const high=guess>L.answer;
    const feedback=L.i===1?(high?'估高了。普通鱼的误报也要计入亮灯总数。':'估低了。已经知道灯亮了，没亮灯的箱子要剔除。'):
      (high?'报价偏高，长期这样收货会亏钱。':'报价偏低，还有利润，离刚好回本差一点。')+
      (L.i===2?'记住，每张票只能带走一条鱼。':'算均价时，别让稀有鱼和常见鱼占一样的分量。');
    return {ok:false,feedback};
  }
  const api={level,run,check};root.Market=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
