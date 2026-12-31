(()=>{
'use strict';
const {range,total,svg,button,pressed,off,actions,note,board}=window.CatGames.parts["shell-games"];
const signed=n=>n>0?'＋'+n:n<0?'−'+(-n):'0';
const isle=svg('<path fill="#3077a0" d="M0 32l4-6 13-4 14 1 9 6-2 6-21 4Z"/><path fill="#ffcd74" d="M3 30l3-5 11-4 13 1 8 6-3 4-16 3-13-2Z"/><path fill="#ffd" d="M6 30l12 2 14-3-7 4-14-1Z"/><path d="M14 27l3-8 1-10h3v12l-2 7" fill="#bb773c"/><path fill="#35b680" d="M19 10L8 16l3-5-8 4 3-7 10-3L10 2l7-1 5 5 8-3 5 3-9 2 8 3 2 6-10-5 1 7Z"/><path fill="#89e993" d="M5 10l12-4-7 1zm16-3 10-3-2-1zM14 19l5-11-6 5z"/><circle cx="20" cy="10" r="2.5" fill="#a76537"/>');
const ship=svg('<path d="M20 3v26" stroke="#ecad66" stroke-width="3"/><path d="M18 4L5 24h13Z" fill="#fffae1"/><path d="M22 6v18h13Z" fill="#ff9260"/><path d="M2 26h36l-8 8H9Z" fill="#ffcb66" stroke="#7b462d"/><path d="M2 35q7-3 14 0t14 0l8-1" fill="none" stroke="#89f8ef" stroke-width="3"/>');
function voyage(root,q,kit){
 const general=q.key==='2-50';
 function make(route=[-3,1,-2,6,-2]){return {route,start:null,fuel:0,step:0,stuck:false,msg:''}}
 function view(s){
  const {route,start,fuel,step,stuck}=s,n=route.length,here=start===null?null:(start+step)%n;
  const coord=i=>[50+37*Math.sin(i*2*Math.PI/n),50-35*Math.cos(i*2*Math.PI/n)];
  const departed=i=>start!==null&&((i-start+n)%n)<step;
  const path=route.map((x,i)=>{
   const [a,b]=coord(i),[c,d]=coord(i+1);
   return '<path d="M'+a+' '+b+'L'+c+' '+d+'" stroke="'+(i===here&&stuck?'#fd9186':departed(i)?'#ffdc86':'#87d9ec')+'" stroke-width="1" '+(departed(i)?'':'stroke-dasharray="2 1.6"')+'/>';
  }).join('');
  const canSail=here!==null&&step<n&&!stuck;
  const land=route.map((x,i)=>{
   const [a,b]=coord(i);
   return button('island'+i,isle+'<span>'+(i+1)+' 岛</span><b>'+signed(x)+'</b>','sgIsland','style="left:'+a+'%;top:'+b+'%" aria-label="'+(i+1)+' 号岛，净变化 '+signed(x)+' 升，'+(canSail&&(here+1)%n===i?'驶向此岛':'从此出发')+'" '+pressed(i===here));
  }).join('');
  const pref=general?'<div class="sgPrefix">'+route.map((v,i)=>'<span class="'+(here===i?'sgHere':'')+'">P<sub>'+i+'</sub><br>'+total(route.slice(0,i))+'</span>').join('')+'</div>':'';
  const status=s.msg||'点一座岛，空箱出发。';
  const [x,y]=coord(here||0),[a,b]=coord(step&&!stuck?here-1:here||0);
  const boat=here===null?'':'<span class="sgBoat" style="left:'+x+'%;top:'+y+'%;--sgFromX:'+a+'%;--sgFromY:'+b+'%">'+ship+'</span>';
  const sail=step<n&&!stuck?button('sail',here===null?'开船':'驶向 '+((here+1)%n+1)+' 岛','gameGo',off(here===null)):'';
  return '<div class="sgSea"><svg class="sgCourse" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+path+'</svg>'+land+boat+
   '<div class="sgCabin">'+kit.cat(1)+'<strong>'+fuel+' 升</strong></div></div>'+pref+note(status)+actions(sail+(general?button('new','换航线'):''));
 }
 function act(s,id){
  const {start,route,step}=s,n=route.length;
  if(id==='new'){
   const m=n===6?4:n+1;
   const levels=range(m).map(i=>i?Math.floor(Math.random()*11)-5:0);
   if(levels.every(x=>!x))levels[1]=1;
   return make(levels.map((x,i)=>levels[(i+1)%m]-x));
  }
  if(id.startsWith('island')){
   const i=+id.slice(6);
   if(start===null||step===n||s.stuck||i!==(start+step+1)%n){
    return {...make(route),start:i,msg:'从 '+(i+1)+' 岛出发，先走第 '+(i+1)+' 段。'};
   }
  }
  if(start===null||s.stuck||step===n)return;
  const i=(start+step)%n,next=(i+1)%n,net=route[i],fuel=s.fuel+net;
  if(fuel<0)return {...s,stuck:true,msg:'去 '+(next+1)+' 岛还缺 '+(-fuel)+' 升。换个起点试试。'};
  const msg=step+1===n?'回到 '+(start+1)+' 岛，跑完一圈，剩 '+fuel+' 升。':'到 '+(next+1)+' 岛，余油 '+s.fuel+' '+signed(net)+' ＝ '+fuel+' 升。';
  return {...s,fuel,step:step+1,msg};
 }
 board(root,make,view,act);
}
window.CatGames.register("2-35","开小船",voyage);
window.CatGames.register("2-50","换岛试航",voyage);

})();
