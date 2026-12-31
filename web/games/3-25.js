(()=>{
'use strict';
const {clamp,round,num,range,mint,gold,ice,pink,grid,ink,pair,tip,win,line,dot,label,path,button,reset,controls,picture,registry,add,play,cool,cx,cy}=window.CatGames.parts["workshop-math"];
function axes(s,x,y){s.axes[s.axis]=[clamp(Math.round(x),0,5),clamp(Math.round(y),0,5)]}
function area(s){const [[x,y],[a,b]]=s.axes;return x*b-y*a}
const startIndex=Object.keys(registry).length;
add([25],'在格点上放好两个方向',()=>({axes:[[1,0],[0,1]],axis:0}),(s)=>{
 const [u,v]=s.axes,det=area(s),orange=u[0]===2&&u[1]===4,green=v[0]===3&&v[1]===1;
 const span=Math.max(5,u[0]+v[0],u[1]+v[1]),scale=170/span;
 const X=i=>65+i*scale,Y=j=>192-j*scale;
 let svg=range(span+1).map(i=>line(X(i),22,X(i),192)+line(65,Y(i),235,Y(i))+
  (i>5?'':label(X(i),210,i)+label(49,Y(i)+4,i))).join('');
 svg+=path([[65,192],[X(u[0]),Y(u[1])],[X(u[0]+v[0]),Y(u[1]+v[1])],[X(v[0]),Y(v[1])]],ice,1,'#50c4ef31',true);
 for(const i of [1-s.axis,s.axis]){
  const [x,y]=s.axes[i],c=i?mint:gold;
  svg+=line(65,192,X(x),Y(y),c,3)+dot(X(x),Y(y),c,s.axis===i?9:6);
 }
 const note=orange&&green?win('方向翻转，面积放大 '+Math.abs(det)+' 倍。'):
  (s.axis?green:orange)?win(s.axis?'绿点就位，换橙点。':'橙点就位，换绿点。'):
   '在图上放好 '+tip(s.axis?'(0, 1)':'(1, 0)')+' 变换后的点';
 return {svg,h:216,note,buttons:controls(button('u','橙 '+pair(...u),{on:!s.axis}),button('v','绿 '+pair(...v),{on:!!s.axis}))};
},(s,k)=>s.axis=k==='v'?1:0,
 (s,x,y)=>{
  const [u,v]=s.axes,span=Math.max(5,u[0]+v[0],u[1]+v[1]);
  axes(s,(x-65)*span/170,(192-y)*span/170);
 },(s,x,y)=>axes(s,s.axes[s.axis][0]+x,s.axes[s.axis][1]+y));


// Integer probes find counterexamples even at b = ±6. The origin
// must not be reported as one: the question only tests nonzero vectors.
 for(const game of registry.slice(startIndex))window.CatGames.register('3-'+game.n,game.name,(root,q,kit)=>play(root,q,kit,game));
})();
