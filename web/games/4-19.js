(()=>{
'use strict';
const {sum,fmt,btn,quiet,row,grid,status,again,pressed,disabled,add}=window.CatGames.parts["prob-play"];
function lampOdds(rule,p){
 const weights=[p*p,p*(1-p),p*(1-p),(1-p)**2];
 const prob=who=>sum(weights.map((w,i)=>rule[i]===who?w:0));
 const a=prob(1),b=prob(2);
 return a+b?a/(a+b):null;
}
add(['4-19'],'设定放行规则',()=>{
 const rule=[0,0,0,0],cases=['红红','红蓝','蓝红','蓝蓝'];
 let fraction=1;
 return {
  view(){
   const prob=lampOdds(rule,fraction/4),fair=rule[0]===0&&rule[3]===0&&rule[1]!==rule[2]&&rule[1]*rule[2]===2;
   return status('点每组灯光，改派甲、乙或重来。')+
    grid(4,cases.map((s,i)=>btn(i,'<span>'+s+'</span><b>'+['重来','甲','乙'][rule[i]]+'</b>','class="ppRule" '+pressed(rule[i]!==0))))+
    row(...[1,2,3].map(p=>btn('p'+p,'红 '+p*25+'%',pressed(fraction===p))))+
    status(prob===null?'没有船能靠岸。':'甲先走 '+fmt(100*prob)+'%，乙先走 '+fmt(100*(1-prob))+'%。'+(fair?'换任何比例都公平。':prob===.5?'换个红灯概率再试。':''))+
    row(again());
  },
  act(a){
   if(a==='reset'){rule.fill(0);fraction=1}
   else if(a[0]==='p')fraction=+a[1];
   else rule[+a]=(rule[+a]+1)%3;
  }
 };
});
})();
