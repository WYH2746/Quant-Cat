(()=>{
'use strict';
const {clamp,fmt,gain,btn,row,head,note,step,targets,run}=window.CatGames.parts["workshop-fin"];
function barrier(n,s,kit){
 const a=n===10?1:2,limit=15*a,den=n===10?6:10,payout=n===10?5:6;
 const last=s.path.at(-1),done=last===limit||last===0;
 const pts=s.path.slice(-10);
 const xy=pts.map((v,i)=>[16+i*268/Math.max(5,pts.length-1),76-57*v/limit]);
 const [x,y]=xy.at(-1);
 const cost=6*a*s.shares/den;
 const share=n===10?['0','1/6','1/3','1/2','2/3','5/6','1'][s.shares]:fmt(s.shares/10);
 const adjust=s.path.length===1?step('shares','先买股票',s.shares,share+' 股',0,den):head('买入 '+share+' 股','买入花 '+fmt(cost)+' 币');
 const plot='<div class="wfTrail"><svg viewBox="0 0 300 84" aria-hidden="true"><path d="M0 19h300" stroke="#ffce70" stroke-width="2" stroke-dasharray="4 5"/><polyline points="'+xy.map(p=>p.join(',')).join(' ')+'" stroke="#77dfc1" fill="none" stroke-width="3" stroke-linejoin="round"/><circle cx="'+x+'" cy="'+y+'" r="4" fill="#fff"/></svg><span style="left:'+x/3+'%;top:'+y*100/84+'%">'+kit.cat(n===10?0:3)+'</span></div>';
 return adjust+head(last?'股价 '+last+' 币':'股价趋近 0','触发价 '+limit)+plot+
  (!done?row(btn('move:'+(-2*a),'跌 '+2*a,last<=2*a?'disabled':''),btn('move:'+(4*a),'涨 '+4*a),btn('miss','始终没碰线')):'')+
  note(last===0?'股票价值趋近 0，合约也不用付钱。':done?
    '首次碰线卖得 '+fmt(limit*s.shares/den)+' 币，'+gain(limit*s.shares/den-payout)+'。':
    s.path.length>1?'持股市值 '+fmt(last*s.shares/den)+' 币。':'买入要花 '+fmt(cost)+' 币。')+
  (s.path.length>1?row(btn('undo','退一步','class="gameQuiet"'),btn('reset','重新配股','class="gameQuiet"')):'');
}

// For equal probabilities the two prices below have weights D/(D_low + D_high).
function experiment(n){switch(n){
  case 10:case 76:return ['触线卖股',{shares:0,path:[n===10?6:12]},(s,kit)=>barrier(n,s,kit)];
}}
for(const n of [10,76]){
 const [name]=experiment(n);
 window.CatGames.register('6-'+n,name,(root,q,kit)=>run(root,n,kit,experiment));
}
})();
