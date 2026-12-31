(()=>{
'use strict';
const {pick,btn,action,status,info,reset,sample,add}=window.CatGames.parts["market-games"];
function lampWinner(seq,patterns){
 return patterns.findIndex(p=>seq.endsWith(p));
}
// With b black and r red slips left, today's gain is b-r. After the
// next draw the player can again choose the better of stopping and drawing.
function lampRun(a,b,rng=Math.random){
 let tail='';
 // Trials only need a 3-flash suffix. Each draw is independent.
 for(let i=0;i<4096;i++){
  tail=(tail+pick(['红','蓝'],rng)).slice(-3);
  if(tail===a||tail===b)return tail===a;
 }
 return null;
}

// Here lo is the first possible index and hi the last (null = still unbounded).
add(['5-7','5-8','5-35','5-36'],'斗灯语',(key,kit)=>{
 const editable=key==='5-35'||key==='5-36',both=key==='5-36';
 const yours=key==='5-7'?'阿橘':'你',theirs=key==='5-7'?'小白':'船长';
 const patterns=key==='5-7'?['蓝蓝蓝','红蓝蓝']:key==='5-8'?['蓝红红','红红蓝']:['蓝蓝蓝','红蓝红'];
 const stats=new Map();
 let tail='',steps=0,winner=-1,manual=false,flashes='';
 const history=()=>stats.get(patterns.join(''))||{n:0,wins:0};
 const record=won=>{
  const prev=history();prev.n++;if(won)prev.wins++;
  stats.set(patterns.join(''),prev);
 };
 function clear(){tail='';steps=0;winner=-1;flashes=''}
 function flash(color){
  if(manual){
   flashes=color?flashes+color:flashes.slice(0,-1);
   tail=flashes.slice(-7);steps=flashes.length;
  }else{
   tail=(tail+pick(['红','蓝'])).slice(-7);steps++;
  }
  winner=lampWinner(tail,patterns);
  if(!manual&&winner!==-1)record(winner===0);
 }
 function line(p,i){
  const name=i?theirs:yours;
  const lamps=[...p].map((color,j)=>{
   const style='mkOrb '+(color==='红'?'mkWarm':'mkCold');
   return (!i&&editable)||both?btn('lamp'+i+j,color,style,false,name+'第 '+(j+1)+' 盏是'+color+'灯，点击换色'):'<span class="'+style+'">'+color+'</span>';
  });
  return '<div class="mkPattern'+(winner===i?' mkWin':'')+'">'+kit.cat(i?1:0)+'<strong>'+name+'</strong>'+lamps.join('')+'</div>';
 }
 return {
  act(id){
   if(id.startsWith('lamp')){
    const i=+id[4],j=+id[5];
    const p=patterns[i];
    patterns[i]=p.slice(0,j)+(p[j]==='红'?'蓝':'红')+p.slice(j+1);
    clear();
   }else if(id==='manual'){manual=!manual;clear()}
   else if(id==='red'||id==='blue')flash(id==='red'?'红':'蓝');
   else if(id==='undo')flash('');
   else if(id==='reset')clear();
   else if(id==='once')flash();
   else if(id==='all'){for(let i=0;i<4096&&winner<0;i++)flash()}
   else if(id==='batch')for(let i=0;i<200;i++){
    const result=lampRun(...patterns);
    if(result!=null)record(result);
   }
  },
  html(){
   const same=patterns[0]===patterns[1],done=winner>=0,{n,wins}=history();
   const text=same?'双方灯语不能相同。':done?'第 '+steps+' 下，'+(winner===0?yours:theirs)+'赢了！':steps?'已闪 '+steps+' 下':manual?'自由演练，不计入随机胜率。':editable?'点灯换色，再比一局。':'哪组灯语先出现？';
   const sequence=[...tail].map((c,i)=>'<span class="mkFlash '+(c==='红'?'mkWarm':'mkCold')+(done&&i>=tail.length-3?' mkLast':'')+'">'+c+'</span>').join('');
   return patterns.map(line).join('')+(steps?'<div class="mkSeq">'+(steps>7?'…':'')+sequence+'</div>':'')+
    status(text)+(manual?
      action(done?reset():btn('red','闪红灯','mkManualRed',same),done?'':btn('blue','闪蓝灯','',same),btn('undo','撤销','gameQuiet',!steps),btn('manual','随机闪','gameQuiet')):
      done?action(reset(),sample(200)):action(btn('once','闪一下','gameGo',same),btn('all','闪到决胜','',same),btn('manual','自己闪','gameQuiet',same)))+
    (n&&!manual?info('随机闪灯时，'+yours+'赢了 '+wins+' / '+n+' 局。'):'');
  }
 };
});
})();
