(()=>{
'use strict';
const {clamp,near,round,fmt,pair,anchor,gold,blue,mint,red,ink,button,reset,stat,tag,edit,drawing,register,at,delta}=window.CatGames.parts["math-play"];
function project(key,t){
 const qr=key==='3-24',v=qr?[0,5]:[5,0],u=qr?[.6,.8]:[1,2];
 const p=u.map(x=>x*t),rest=v.map((x,i)=>x-p[i]);
 return {v,u,p,rest,dot:round(rest[0]*u[0]+rest[1]*u[1]),length:Math.hypot(...rest)};
}
register('3-21 3-24','找到垂线的落点',key=>{
 const qr=key==='3-24',scale=qr?1:Math.sqrt(5);
 let n=qr?10:5;
 return {
  drag(x,y){
   const px=at(x,-3.6,8.6),py=at(1-y,-.5,5.5,13,160),{u}=project(key,0);
   n=clamp(Math.round(10*(px*u[0]+py*u[1])/(scale*scale)),0,qr?60:25);
  },
  play(id){n=clamp(n+delta(id),0,qr?60:25)},
  view(){
   const t=n/10,{u,v,p,rest,dot,length}=project(key,t),g=drawing(-3.6,8.6,-.5,5.5,160);
   g.axes();g.line(0,0,5.5*u[0]/u[1],5.5,mint,3);g.arrow(...v,blue);
   g.line(...p,...v,gold,2,'5 3');g.dot(...p);
   if(near(dot)){
    const d=u.map(x=>x*.42/scale),r=rest.map(x=>x*.42/length),a=p.map((x,i)=>x+d[i]),b=p.map((x,i)=>x+r[i]),c=a.map((x,i)=>x+r[i]);
    g.line(...a,...c,mint,2);g.line(...b,...c,mint,2);
   }
   g.text(v[0]+.4,v[1],pair(v),blue,'start',-3);
   const info=stat('剩余向量 '+pair(rest)+'，长度 '+tag(fmt(length)),near(dot)?tag('两条线垂直，点积为 0。',mint):'它与'+(qr?'第一列单位向量':'航道方向')+'的点积为 '+tag(fmt(dot)));
   return {image:g.svg(),info,controls:edit('t','落点',pair(p),0,qr?60:25,n)};
  }
 };
});
})();
