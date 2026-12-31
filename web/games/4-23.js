(()=>{
'use strict';
const {pick,range,svg,path,btn,action,status,info,reset,sample,add}=window.CatGames.parts["market-games"];
function captain(first,rng=Math.random){
 const ids=range(4),pearl=pick(ids,rng);
 const other=pearl===first?pick(ids.filter(i=>i!==first),rng):pearl;
 return {first,pearl,other};
}
function chest(open,pearl){
 const lid=open?'M8 20V5H56V20Z':'M5 30V17L12 10H52L59 17V30Z';
 return svg('<ellipse cx="32" cy="47" rx="30" ry="4" fill="#081933"/>'+path(lid,'#ad5733','stroke="#f3b550" stroke-width="3"')+
 (open?path('M5 26L10 17H54L60 26Z','#512c36','stroke="#fab962" stroke-width="2"')+
 (pearl?'<circle cx="32" cy="17" r="13" fill="#9ce6ea"/><circle cx="30" cy="15" r="11" fill="#f5faff"/><circle cx="25" cy="11" r="3" fill="#fff"/>'+path('M48 9h4V5h2v4h4v2h-4v4h-2v-4h-4z','#fff49f'):''):
 path('M8 19H56V23H8Z','#e38d41'))+
 path('M6 26H58V45H6Z','#92492e')+path('M8 28H56V35H8Z','#c97036')+
 path('M5 25H59V29H5ZM6 42H58V46H6ZM13 27H18V45H13ZM46 27H51V45H46Z','#ffbd50')+
 path('M26 24H38V35H26Z','#ffe07c')+path('M30 27H34V32H30Z','#60342c'));
}
add(['4-23'],'挑宝箱',()=>{
 let game=null,final=-1,n=0,swaps=0;
 const count=run=>{n++;if(run.other===run.pearl)swaps++};
 return {
  act(id){
   if(id==='reset'){game=null;final=-1}
   else if(id==='batch'){for(let i=0;i<100;i++)count(captain(0))}
   else if(!game)game=captain(+id);
   else if(final<0){final=+id;count(game)}
  },
  html(){
   const done=final>=0;
   const boxes=range(4).map(i=>{
    const first=i===game?.first,second=i===game?.other;
    const open=done||game&&!first&&!second;
    const pearl=done&&i===game.pearl;
    const label=done?(pearl?'珍珠':first?'初选':'空'):(first?'保留':second?'换箱':open?'空':(i+1)+' 号');
    return btn(i,chest(open,pearl)+label,'mkObject'+((done?i===final:first)?' mkChosen':''),open,(i+1)+' 号箱，'+label);
   });
   const text=!game?'珍珠藏在哪一箱？':!done?'船长打开了两个空箱。你选哪一个？':
     (final===game.first?'你保留了原箱，':'你换了箱子，')+(final===game.pearl?'拿到了珍珠！':'珍珠在 '+(game.pearl+1)+' 号箱。');
   return '<div class="mkShelf">'+boxes.join('')+'</div>'+status(text)+
    (done?action(reset(),sample(100)):'')+(n?info('同一批 '+n+' 局，换箱赢 '+swaps+' 局，保留赢 '+(n-swaps)+' 局。'):'');
  }
 };
});
})();
