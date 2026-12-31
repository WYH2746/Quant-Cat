(()=>{
'use strict';
const {clamp,round,num,plus,mint,gold,ice,pink,grid,ink,tip,win,line,dot,label,path,button,reset,adjust,controls,picture,registry,add,play,cool,cx,cy}=window.CatGames.parts["workshop-math"];
function wind(a,b){return [5*a,2*a+b]}
const startIndex=Object.keys(registry).length;
add([49],'调整一次项和常数项',()=>({a:0,b:0}),s=>{
 const [m,c]=wind(s.a,s.b);
 const Y=y=>114-y*2.6;
 const svg=line(32,114,270,114,grid)+line(32,12,32,161,ice)+
  line(32,Y(0),252,Y(20),mint,4)+label(216,35,'目标 10t',mint)+
  line(32,Y(c),252,Y(2*m+c),gold,2)+dot(32,Y(c))+dot(252,Y(2*m+c))+
  label(18,119,'0')+label(280,119,'t');
 const note='试 y＝'+(s.a?s.a+'t'+(s.b?plus(s.b/5):''):num(s.b/5))+'，左边得到 '+tip((m?m+'t':'')+(m?(c?plus(c):''):num(c)))+(m===10&&!c?win('　吻合'):'');
 return {svg,h:168,note,buttons:controls(adjust('a','t 的系数',s.a,0,3),adjust('b','常数',s.b,-6,2,num(s.b/5)))};
},(s,k)=>{
 const a=k[0]==='a';
 s[k[0]]=clamp(s[k[0]]+(k[1]==='+'?1:-1),a?0:-6,a?3:2);
});


// Follow the slope at the current point for a step of the player's choice.
// The exact integral curve is a separate reference, never used for stepping.
 for(const game of registry.slice(startIndex))window.CatGames.register('3-'+game.n,game.name,(root,q,kit)=>play(root,q,kit,game));
})();
