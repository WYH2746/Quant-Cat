(()=>{
'use strict';
const {clamp,btn,row,head,note,choice,targets,run}=window.CatGames.parts["workshop-fin"];
function volatility(n,s){
 const market=targets(n),values=s.split?s.rates:market.map(()=>s.rate);
 const labels=n===20?['低','中','高']:['40','50','60','70'];
 const x=i=>(i+.5)*300/market.length,y=v=>23+(35-v)*3.5;
 const line=vs=>vs.map((v,i)=>x(i)+','+y(v)).join(' ');
 const matched=market.filter((v,i)=>v===values[i]).length;
 return head(n===20?'行权价从低到高':'例：四档行权价','对上 '+matched+' / '+market.length+' 档')+
  choice('split',[0,1],['共用波动率','逐档调节'],s.split)+
  '<div class="wfSurface"><svg viewBox="0 0 300 105" aria-hidden="true"><polyline points="'+line(market)+'" stroke="#ffd67c" stroke-dasharray="5 5" fill="none" stroke-width="2"/>'+
  '<polyline points="'+line(values)+'" stroke="#7ae2d9" fill="none" stroke-width="3"/>'+
  values.map((v,i)=>'<circle cx="'+x(i)+'" cy="'+y(market[i])+'" r="5" fill="#ffd67c"/><circle cx="'+x(i)+'" cy="'+y(v)+'" r="8" fill="#193454" stroke="#7ae2d9" stroke-width="3"/><text x="'+x(i)+'" y="'+(y(v)-10)+'" fill="#affff8" text-anchor="middle" font-size="14">'+v+'%</text><text x="'+x(i)+'" y="100" text-anchor="middle" fill="#e0edff" font-size="14">'+labels[i]+'</text>').join('')+
  '</svg></div><div class="wfTargets">'+market.map((v,i)=>btn('snap:'+i,v+'%','aria-label="对准第 '+(i+1)+' 档的 '+v+'%"')).join('')+'</div>'+
   note(matched===market.length?'每档都和市场吻合了。':'拖动蓝线，或点金色数字对准市场。');
}
function experiment(n){switch(n){
  case 20:case 61:return ['调出市场波动率',{split:0,rate:26,rates:targets(n).map(()=>26)},s=>volatility(n,s)];
}}
for(const n of [20,61]){
 const [name]=experiment(n);
 window.CatGames.register('6-'+n,name,(root,q,kit)=>run(root,n,kit,experiment));
}
})();
