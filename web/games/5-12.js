(()=>{
'use strict';
const {seq,draw,value,btn,label,grid,head,status,reg,fishIcon,reflection,xx,yy,water,tideStatus}=window.CatGames.parts["workshop-prob"];
reg(['5-12'],'收网还是继续',()=>({nets:[],catch:0}),s=>{
 const end=s.nets.length&&s.nets.at(-1)<=2;
 const catchTiles=seq(5).map(i=>btn('net:'+(i+1),fishIcon(i)+(i+1),'wpSwim',label('这网 '+(i+1)+' 条'))).join('');
 const last=s.nets.at(-1);
 return {body:head(end?'收工了':'这一网有几条？',s.nets.length+' 网 · '+s.catch+' 条')+
  (end?'':grid(5,catchTiles)),note:s.nets.length?'最后一网 '+last+' 条，'+(end?'也算进总数。':'还要再撒一网。'):'',
  tools:end?btn('clear','再出海','gameGo'):btn('net:0','随机撒网','gameQuiet')};
},(s,op,i)=>{
 if(op==='clear'){s.nets=[];s.catch=0;return}
 const n=i||1+draw(5);s.nets.push(n);s.catch+=n;
});
})();
