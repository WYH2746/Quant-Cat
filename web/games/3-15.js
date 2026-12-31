(()=>{
'use strict';
const {clamp,round,fmt,curves,anchor,gold,blue,mint,red,ink,button,reset,group,stat,tag,edit,drawing,register,at,delta}=window.CatGames.parts["math-play"];
function stepRoot(key,m,xs){
 const {f,df}=curves[key],a=xs.at(-2),b=xs.at(-1);
 if(m===0){
  const mid=(a+b)/2;
  // The chart shows six decimal places. Never add a step that repeats the bracket.
  return mid===a||mid===b||Math.abs(b-a)<1e-6?null:mid;
 }
 if(Math.abs(f(b))<1e-12)return null;
 const slope=m===1?(f(b)-f(a))/(b-a):df(b);
 if(!Number.isFinite(slope)||Math.abs(slope)<1e-12)return null;
 const x=b-f(b)/slope;
 return Number.isFinite(x)&&Math.abs(x)<1e12?x:null;
}
function findNext(key,m,xs){
 const next=stepRoot(key,m,xs);
 if(next===null)return xs;
 if(m!==0)return [...xs,next];
 const a=xs.at(-2),b=xs.at(-1),f=curves[key].f;
 return f(a)*f(next)<0?[a,next]:[next,b];
}
register('3-15 3-41 3-42 3-65','找曲线与横轴的交点',key=>{
 const compare=key==='3-42',f=curves[key].f;
 let seed=curves[key].start,history=[],method=2;
 const start=m=>m===2?[seed]:[2,3];
 let paths=[start(0),start(1),start(2)];
 return {
  play(id){
   if(id==='undo'){const previous=history.pop();if(previous)({paths,method}=previous);return}
   if(id.startsWith('seed')){seed=clamp(seed+delta(id)*.5,-5,6);history=[];paths[2]=[seed];return}
   const m=Number(id);
   const prior=paths[m],next=stepRoot(key,m,prior);if(next===null)return;
   history.push({method,paths:paths.slice()});method=m;
   paths[m]=findNext(key,m,prior).slice(-3);
  },
  view(){
   const prev=history.at(-1)?.paths[method]||paths[method],a=prev.at(-2),b=prev.at(-1);
   const next=stepRoot(key,method,prev),shown=history.length&&next!==null;
   const points=[b,...(method===2?[]:[a]),...(shown?[next]:[])];
   const w=Math.max(...points)-Math.min(...points),pad=history.length?Math.max(.0001,w*.36):1.3;
   const x0=Math.min(...points)-pad,x1=Math.max(...points)+pad;
   const x=Array.from({length:55},(_,i)=>x0+(x1-x0)*i/54),ys=[0,...x.map(f)];
   let y0=Math.min(...ys),y1=Math.max(...ys);const diff=Math.max(1e-7,(y1-y0)*.1);
   y0-=diff;y1+=diff;
   const g=drawing(x0,x1,y0,y1,120);
   g.axes();x.slice(1).forEach((q,i)=>g.line(x[i],f(x[i]),q,f(q),blue));
   if(method!==2)g.dot(a,f(a),mint,4);
   g.dot(b,f(b),mint,4);
   if(shown){
    if(method===0)g.line(next,0,next,f(next),gold,2,'3 3');
    else if(method===1)g.line(a,f(a),b,f(b),gold);
    else g.line(b,f(b),next,0,gold);
    g.dot(next,0);
   }
   const label=['二分','割线','牛顿'];
   const blocked=m=>stepRoot(key,m,paths[m])===null;
   const cycle=paths[2].length===3&&paths[2][0]===paths[2][2]&&paths[2][0]!==paths[2][1];
   const controls=compare?group(...label.map((n,m)=>button(m,n,'',blocked(m))),button('undo','撤销','gameQuiet',!history.length),history.length>1?reset():''):
    edit('seed','起点',fmt(seed),-5,6,seed)+group(button('undo','撤销','gameQuiet',!history.length),button(2,'走一步','gameGo',blocked(2)),reset());
   const prior=method===2?fmt(b,6):fmt(a,5)+' 与 '+fmt(b,5);
   const info=history.length?stat(label[method]+'法 · '+prior+' → '+tag(fmt(next,6))):
    stat(compare?'任选一台仪器，试算一步。':'从 x＝'+fmt(seed)+' 出发，f(x)＝'+fmt(f(seed)));
   const compareRows=compare&&history.length>1?label.map((name,m)=>{
    const prev=history.findLast(h=>h.paths[m]!==paths[m]);
    if(!prev)return name+' —';
    return name+' '+fmt(stepRoot(key,m,prev.paths[m]),6);
   }).join('　'):'';
   const note=compare?(blocked(method)?stat('已精确到小数点后六位。'):compareRows?stat(compareRows):''):cycle?stat('又回到了 '+fmt(next)+'，接下来还会重复。'):blocked(2)?stat(Math.abs(f(paths[2].at(-1)))<1e-12?'已经很接近零点了。':curves[key].df(paths[2].at(-1))===0?'切线水平，换个起点再试。':'请换个起点再试。'):'';
   return {image:g.svg(),info:info+note,controls};
  }
 };
});
})();
