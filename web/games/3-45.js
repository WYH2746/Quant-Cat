(()=>{
'use strict';
const {round,num,range,mint,gold,ice,pink,grid,ink,pair,tip,win,line,dot,label,path,cat,button,reset,undo,controls,picture,registry,add,play,cool,cx,cy}=window.CatGames.parts["workshop-math"];
function sail([x,y],step){return [x+step,y+step*(x-y)/(x+y)]}
const coast=x=>Math.sqrt(2*x*x+4)-x;
const startIndex=Object.keys(registry).length;
add([45],'沿当前斜率航行',()=>({pts:[[0,2]],ref:false}),(s,n,kit)=>{
 const [x,y]=s.pts.at(-1),slope=(x-y)/(x+y),X=a=>27+61*a,Y=b=>191-b*46;
 let svg='';
 for(let j=1;j<=3;j+=.5)for(let i=0;i<=4;i+=.5){
  const m=(i-j)/(i+j);
  svg+=line(X(i-.13),Y(j-.13*m),X(i+.13),Y(j+.13*m),'#5c849f',1.7);
 }
 svg+=line(X(0),Y(0),X(4),Y(0),ice)+line(X(0),Y(0),X(0),Y(3.4),ice)+
  range(5).map(i=>label(X(i),209,i)).join('')+range(3).map(i=>label(12,Y(i+1)+5,i+1)).join('');
 if(s.ref)svg+=path(range(81).map(i=>[X(i/20),Y(coast(i/20))]),mint,2);
 svg+=path(s.pts.map(([a,b])=>[X(a),Y(b)]),gold,2.5)+s.pts.map(([a,b])=>dot(X(a),Y(b),gold,3)).join('');
 svg+=line(X(x),Y(y),X(Math.min(4,x+.75)),Y(y+slope*Math.min(4-x,.75)),gold,2,'4 3')+cat(kit,X(x),Y(y),30);
 return {svg,h:216,note:'船在 '+tip(pair(x,y))+'，斜率 '+num(slope)+(s.ref?'<br>同一横坐标的真实高度为 '+win(num(coast(x)))+'。':''),
  buttons:controls(...[1,.5,.25].map(step=>button('step'+step,'走 '+step,{off:x+step>4})))+
   controls(button('trace',s.ref?'收起轨迹':'对照真航线',{on:s.ref}),undo(s.pts.length>1),reset())};
},(s,k)=>{
 if(k==='trace')s.ref=!s.ref;
 else if(k==='undo'){if(s.pts.length>1)s.pts.pop()}
 else{const step=+k.slice(4),p=s.pts.at(-1);if(p[0]+step<=4)s.pts.push(sail(p,step))}
});

// For f(x) = x² − 2 the secant update simplifies to (ab+2)/(a+b).
// The bisection readout is bracket length; the other two are point errors.
 for(const game of registry.slice(startIndex))window.CatGames.register('3-'+game.n,game.name,(root,q,kit)=>play(root,q,kit,game));
})();
