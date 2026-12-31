(()=>{
'use strict';
const {names,bit,btn,group,pic,mount,mass,pressed}=window.CatGames.parts["harbor-games"];
function burnStart(fog,round){
 const total=fog?40:48;
 const left=fog?[[6,14,8,12],[14,6,12,8],[10,14,7,9]][round%3]:[6,9,11,22];
 const stick=load=>({load,left:0,right:0,fire:0,fixed:0,ended:null});
 return {t:0,total,fog,cut:false,horn:false,sticks:[stick(left),stick(fog?[14,10,11,5]:[19,10,12,7])]};
}
const remaining=(s,w)=>s.total-w.left-w.right;
const heads=w=>bit(w.fire,0)+bit(w.fire,1);
function burnMove(s,a){
 if(s.horn)return s;
 const sticks=s.sticks.slice();
 if(a==='cut'&&s.fog&&!s.t&&!sticks[0].fire&&!s.cut){
  sticks[0]={...sticks[0],left:sticks[0].load[0]};
  return {...s,sticks,cut:true};
 }
 if(/^ignite[01][01]$/.test(a)){
  const i=+a[6],flag=1<<(+a[7]),w=sticks[i];
  if(remaining(s,w)<=0||(w.fixed&flag))return s;
  sticks[i]={...w,fire:w.fire^flag};
  return {...s,sticks};
 }
 if(a==='wait'){
  const dt=Math.min(...sticks.map(w=>heads(w)?remaining(s,w)/heads(w):Infinity));
  if(!isFinite(dt)||dt<=0)return s;
  return {...s,t:s.t+dt,sticks:sticks.map(w=>{
   const left=w.left+bit(w.fire,0)*dt,right=w.right+bit(w.fire,1)*dt;
   const fire=left+right>=s.total?0:w.fire;
   return {...w,left,right,fire,fixed:fire,ended:w.ended??(left+right>=s.total?s.t+dt:null)};
  })};
 }
 if(a==='horn'&&s.fog&&s.t)return {...s,horn:true};
 return s;
}
function position(load,used){
 let x=0;
 for(const mass of load){
  if(used<=mass)return x+used/mass*25;
  used-=mass;x+=25;
 }
 return 100;
}
function wick(s,w,i){
 const rest=remaining(s,w),start=position(w.load,w.left),end=position(w.load,s.total-w.right);
 const rope=pic(160,32,w.load.map((m,j)=>{
  const h=2+Math.round(m*.56);
  return '<rect x="'+(j*40)+'" y="'+(16-h/2)+'" width="40" height="'+h+'" rx="1" fill="'+(s.fog?'#efb766':'#d67552')+'"/>'+
   '<path d="M'+j*40+' '+(17-h/2)+'h40" stroke="#ffd58a" stroke-width="2"/>';
 }).join('')).replace('<svg ','<svg preserveAspectRatio="none" ');
 const flame=pic(22,32,`<path d="M8 2Q18 9 15 15L20 11Q26 31 11 31Q-3 31 2 16L6 20Q4 12 8 2" fill="#ff7339"/>
  <path d="M10 9Q17 18 12 21L17 18Q20 28 11 29Q2 29 5 21L8 24Q7 18 10 9" fill="#ffdf6e"/>
  <path d="M11 19Q16 28 11 28Q7 28 11 19" fill="#fff4c2"/>`);
 const blaze=x=>'<span class="hgBlaze" style="--hg-factor:'+(x/100)+'">'+flame+'</span>';
 function tip(j){
  const on=bit(w.fire,j),side=j?'右端':'左端';
  return btn('ignite'+i+j,on?'已点':'点'+side,'hgTip',!rest||s.horn||bit(w.fixed,j),
    ' aria-pressed="'+!!on+'" aria-label="'+names[i]+side+(on?'已点燃':'点火')+'"');
 }
 const ash=s.cut&&i===0?25:0;
 const body='<div class="hgFuse"><div class="hgAsh" style="--hg-factor:'+(ash/100)+'"></div><div class="hgRope" style="clip-path:inset(0 '+(100-end)+'% 0 '+start+'%)">'+rope+'</div>'+
   (bit(w.fire,0)?blaze(start):'')+(bit(w.fire,1)?blaze(end):'')+'</div>';
 return '<div class="hgWick"><strong>'+names[i]+'</strong>'+
  (rest?tip(0)+body+tip(1):'<div class="hgAshEnd">'+(!s.fog||s.horn?'第 '+w.ended+' 分钟烧完':'已烧完')+'</div>')+'</div>';
}
function burnDraw(s){
 const complete=s.sticks.every(w=>!remaining(s,w)),live=s.sticks.some(w=>w.fire);
 const gone=s.sticks.map((w,i)=>remaining(s,w)?'':names[i]).filter(Boolean).join('、');
 const rails=s.sticks.map((w,i)=>wick(s,w,i)).join('');
 let status=s.fog?'':s.t+' 分钟';
 if(gone&&s.fog)status=gone+(complete?'都':'')+'烧完了';
 else if(gone&&!complete){
  const left=s.sticks.findIndex(w=>remaining(s,w)>0);
  const fire=heads(s.sticks[left]);
  status=names[left]+['还没点燃','只有一头在烧','两头都在烧'][fire];
 }else if(complete)status='共用 '+s.t+' 分钟';
 else if(s.fog)status=s.cut?'甲剪掉了左边的 ¼':live?'火头已点燃':'两根引线都还没点燃';
 const cut=s.fog&&!s.t&&!s.sticks[0].fire&&!s.cut?btn('cut','剪去甲的 ¼','gameQuiet'):'';
 const horn=s.fog&&s.t?btn('horn','鸣笛',live?'':'gameGo'):'';
 const wait=!complete?btn('wait','等到有一根烧完','gameGo',!live):'';
 const success=s.fog?s.horn&&s.t===30&&!s.cut:s.sticks[0].ended===24&&s.sticks[1].ended===36;
 if(s.horn){
  const delay=s.t-30;
  status='第 '+s.t+' 分钟鸣笛，'+(delay?(delay>0?'晚了 ':'早了 ')+Math.abs(delay)+' 分钟':s.cut?'这次碰巧准时':'准时！');
  if(s.cut)status+='。剪下的那段能烧 '+s.sticks[0].load[0]+' 分钟，换根引线就可能不同。';
 }
 return ['<div class="hgWicks">'+rails+'</div>'+(!s.horn&&(cut||wait||horn)?group(cut,wait,horn):''),status,success];
}
function burn(root,q){
 mount(root,round=>burnStart(q.key==='2-56',round),burnMove,burnDraw);
}


// A quick flip changes light only. Waiting a long time makes the heat
// distribution match the current switches. Each guess is checked against
// a fixed hidden wiring, never against the solution's prescribed sequence.
window.CatGames.register("2-6","点香",burn);
window.CatGames.register("2-56","点引线",burn);

})();
