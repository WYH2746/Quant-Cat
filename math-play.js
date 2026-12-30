// Hands-on exercises for chapters 3 and 6. All prices and trades use only the
// numbers of the exercise. The quiz answer and its stored progress are separate.
(()=>{
'use strict';
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const near=(x,y=0)=>Math.abs(x-y)<1e-9;
const round=(x,n=6)=>Number(x.toFixed(n));
const fmt=(x,n=3)=>String(round(x,n)).replace('-','−');
const sign=(x,n=3)=>x>0?'＋'+fmt(x,n):fmt(x,n);
const pair=([x,y])=>'('+fmt(x)+', '+fmt(y)+')';
function fraction(a,b){
 let x=Math.abs(a),y=b;
 while(y){const t=x%y;x=y;y=t}
 return fmt(a/x)+(b===x?'':'/'+b/x);
}
const curves={
 '3-15':{start:3,f:x=>x*x-7,df:x=>2*x},
 '3-41':{start:4,f:x=>x*x-17,df:x=>2*x},
 '3-42':{start:2,f:x=>x*x-5,df:x=>2*x},
 '3-65':{start:0,f:x=>x**3-2*x+2,df:x=>3*x*x-2}
};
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
function project(key,t){
 const qr=key==='3-24',v=qr?[0,5]:[5,0],u=qr?[.6,.8]:[1,2];
 const p=u.map(x=>x*t),rest=v.map((x,i)=>x-p[i]);
 return {v,u,p,rest,dot:round(rest[0]*u[0]+rest[1]*u[1]),length:Math.hypot(...rest)};
}
function mapVector(key,x,y,b=false){
 switch(key){
 case '3-26':return [3*x+y,x+3*y];
 case '3-54':return [3*x+2*y,2*x+3*y];
 case '3-71':return [2*x+(b?y:0),2*y];
 case '3-72':return [4*x+y,x+4*y];
 }
}
const loss=a=>(a-2)**2+(2*a-3)**2+(3*a-6)**2;
function anchor(x,y){
 const z=(35-2*x-3*y)/6;
 return {x,y,z,length:Math.hypot(x,y,z)};
}
function signal(key,degrees){
 const z=key==='3-50'?.6:.8,common=.6*z,rest=.8*(z===.6?.8:.6);
 const a=degrees*Math.PI/180;
 return {common,rest,angle:a,corr:round(common+rest*Math.cos(a))};
}
const call=(s,k)=>Math.max(s-k,0),put=(s,k)=>Math.max(k-s,0);
function plan(key,a,b){
 switch(key){
 case '6-4':return {labels:['看跌 40','看跌 60'],initial:-6*a-8*b,pay:s=>a*put(s,40)+b*put(s,60),knots:[0,40,60,80]};
 case '6-44':return {labels:['看跌 30','看跌 50'],initial:-3*a-5*b,pay:s=>a*put(s,30)+b*put(s,50),knots:[0,30,50,70]};
 case '6-64':return {labels:['看涨 50','看跌 50'],pay:s=>a*call(s,50)+b*put(s,50),goal:s=>Math.abs(s-50),knots:[0,50,85]};
 case '6-79':return {labels:['看跌 45','看跌 60'],pay:s=>a*put(s,45)+b*put(s,60),goal:s=>clamp(60-s,0,15),knots:[0,45,60,80]};
 case '6-80':return {labels:['看涨 50'],pay:s=>call(s,40)+a*call(s,50)+call(s,60),goal:s=>Math.max(0,10-Math.abs(s-50)),knots:[0,40,50,60,80]};
 }
}
// Every payoff is affine between consecutive strikes. The final extra test point
// checks the slope past the last strike, so success covers the whole price axis.
function checkPlan(key,a,b){
 const p=plan(key,a,b),values=p.knots.map(p.pay),min=Math.min(...values);
 const good=p.goal?p.knots.every((s,i)=>values[i]===p.goal(s)):min>=0&&
  (key==='6-4'?p.initial>0:p.initial===0&&p.pay(30)>0&&p.pay(0)>=0);
 return {...p,min,good};
}
function cover(key,stock,cost){
 const high=key==='6-23'?42:40,discount=key==='6-23'?.95:.9;
 const pay=s=>call(s,30)-call(s,high);
 const available=s=>stock?cost*s/24:cost/discount;
 const gap=Math.max(0,pay(high)-available(high));
 return {high,pay,available,gap};
}
function exercise(key,s,buy,other){
 const half=key==='6-26',two=key==='6-24';
 const gain=half?(s-49)/2:s-50;
 const added=key==='6-78'?s:two?-7:0;
 const debit=half?-.5*call(s,51):key==='6-78'?-call(s,50):0;
 if(key==='6-78')return {left:s+debit,right:s+(other?50-s:0),miss:put(s,50)-(other?50-s:0)};
 const actual=added+(buy?gain:0)+(two&&other?50-s:0)+debit;
 return {left:actual,right:half?Number(s>50):null,miss:Math.max(gain,0)-(buy?gain:0)+(two?put(s,50)-(other?50-s:0):0)};
}
function hedge(key,options,stock){
 return key==='6-14'?{delta:38-55+stock,shares:stock-55}:{delta:30+options*.5+stock,gamma:round(6+options*.2)};
}
function variance(key,w){
 const fleet=key==='6-68',[a,b,c]=fleet?[.15,.25,.2]:[.1,.2,0];
 return (a*w)**2+(b*(1-w))**2+2*a*b*c*w*(1-w);
}
function exposure(key,group){
 if(key==='6-30')return [[0,90],[5,7],[50,3]];
 return group?[[0,92.16],[10,7.68],[20,.16]]:[[0,96],[10,4]];
}
function closing(path){
 const mean=path.reduce((x,y)=>x+y,0)/path.length;
 return {mean,alive:path.every(x=>x<65),barrier:path.some(x=>x>=65)?0:call(path.at(-1),55),asian:call(mean,55)};
}
if(typeof module!=='undefined'&&module.exports){
 module.exports={fraction,stepRoot,findNext,project,mapVector,loss,anchor,signal,plan,checkPlan,cover,exercise,hedge,variance,exposure,closing};
 return;
}
const gold='#ffd37a',blue='#91cafa',mint='#75e5c7',red='#ff9d92',ink='#162646';
const button=(id,name,style='',off=false,attr='')=>'<button type="button" data-mp-act="'+id+'" class="'+style+'" '+(off?'disabled':'')+' '+attr+'>'+name+'</button>';
const reset=()=>button('reset','重来','gameQuiet');
const group=(...items)=>'<div class="gameActions">'+items.join('')+'</div>';
const stat=(s,t='')=>'<div class="mpInfo">'+s+(t?'<br>'+t:'')+'</div>';
const tag=(s,c=gold)=>'<b style="color:'+c+'">'+s+'</b>';
const edit=(id,name,value,lo,hi,x,neg='−',pos='＋')=>'<div class="mpEdit"><span>'+name+'</span>'+
 button(id+'-',neg,'',x<=lo,'aria-label="'+name+' '+neg+'"')+'<strong>'+value+'</strong>'+
 button(id+'+',pos,'',x>=hi,'aria-label="'+name+' '+pos+'"')+'</div>';
function drawing(x0,x1,y0,y1,h=145){
 const X=x=>round(14+272*(x-x0)/(x1-x0),2),Y=y=>round(h-13-(h-26)*(y-y0)/(y1-y0),2);
 let bits='';
 const line=(a,b,c,d,t=blue,w=2,dash='')=>{bits+='<path d="M'+X(a)+' '+Y(b)+'L'+X(c)+' '+Y(d)+'" stroke="'+t+'" stroke-width="'+w+'" stroke-linecap="round" stroke-dasharray="'+dash+'"/>'};
 const dot=(x,y,t=gold,r=5)=>{bits+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="'+r+'" fill="'+t+'" stroke="'+ink+'" stroke-width="1.5"/>'};
 const text=(x,y,s,c=blue,align='middle',dy=0)=>{bits+='<text x="'+X(x)+'" y="'+(Y(y)+dy)+'" text-anchor="'+align+'" fill="'+c+'" font-size="14">'+s+'</text>'};
 const arrow=(x,y,c)=>{
  line(0,0,x,y,c,3);const a=Math.atan2(Y(y)-Y(0),X(x)-X(0));
  bits+='<path transform="translate('+X(x)+' '+Y(y)+') rotate('+(a*180/Math.PI)+')" fill="'+c+'" d="M3 0L-8 -5V5Z"/>';
 };
 const axes=()=>{if(y0<=0&&y1>=0)line(x0,0,x1,0,'#4c7396',1.4);if(x0<=0&&x1>=0)line(0,y0,0,y1,'#4c7396',1.4)};
 const svg=()=>'<svg viewBox="0 0 300 '+h+'" aria-hidden="true">'+bits+'</svg>';
 return {line,dot,text,arrow,axes,svg};
}
function register(keys,title,make){
 for(const key of keys.split(' '))window.CatGames.register(key,title,(root,q,kit)=>{
  root.classList.add('mpGame');
  root.innerHTML='<div class="mpBoard"></div><div class="mpRead" role="status"></div><div class="mpKeys"></div>';
  const board=root.children[0],read=root.children[1],keys=root.children[2];
  let state=make(key,kit),stamp;
  const draw=()=>{
   const {image='',info='',controls=''}=state.view();
   if(board.innerHTML!==image)board.innerHTML=image;
   if(read.innerHTML!==info)read.innerHTML=info;
   if(stamp!==controls){
    const focused=keys.contains(document.activeElement)?document.activeElement.dataset.mpAct:null;
    keys.innerHTML=controls;stamp=controls;
    if(focused)keys.querySelector('[data-mp-act="'+focused+'"]')?.focus({preventScroll:true});
   }
   board.classList.toggle('mpGrab',!!state.drag);
  };
  keys.onclick=e=>{
   const b=e.target.closest('[data-mp-act]');if(!b||b.disabled)return;
   if(b.dataset.mpAct==='reset')state=make(key,kit);else state.play(b.dataset.mpAct);
   draw();
  };
  let pointer=null;
  const move=e=>{
   if(!state.drag||e.pointerId!==pointer)return;
   const r=board.getBoundingClientRect();
   state.drag(clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1));draw();
  };
  board.onpointerdown=e=>{
   if(!state.drag||e.button!==0||pointer!==null)return;
   pointer=e.pointerId;board.setPointerCapture(pointer);kit.explore();move(e);
  };
  board.onpointermove=move;
  board.onpointercancel=board.onlostpointercapture=board.onpointerup=e=>{if(pointer===e.pointerId)pointer=null};
  draw();
 });
}
const at=(v,l,h,edge=14,total=300)=>l+(h-l)*clamp((v*total-edge)/(total-edge*2),0,1);
const delta=id=>id.endsWith('+')?1:-1;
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
register('3-23','拖动直线拟合三个点',()=>{
 let k=14,best=loss(1);
 function set(n){k=clamp(n,0,35);best=Math.min(best,loss(k/14))}
 return {
  drag(x,y){const r=at(x,0,3.5);if(r>.1)set(Math.round(at(1-y,0,8,13,152)*14/r))},
  play(id){set(k+delta(id))},
  view(){
   const a=k/14,g=drawing(0,3.5,0,8,152);g.axes();g.line(0,0,3,3*a,mint,3);
   [2,3,6].forEach((v,i)=>{const x=i+1;g.line(x,v,x,x*a,red,4);g.dot(x,v,blue);g.text(x,v,pair([x,v]),blue,'middle',v<x*a?18:-11)});
   g.dot(3,3*a,gold,6);
   return {image:g.svg(),info:stat('纵向误差平方和 '+tag(fmt(loss(a))),near(loss(a),best)?'':'目前最低 '+fmt(best)),controls:edit('s','斜率',fraction(k,14),0,35,k)};
  }
 };
});
register('3-43','移动锚，缩短锚绳',()=>{
 let a=0,b=0,best=35/6;
 function set(x,y){a=clamp(x,-21,56);b=clamp(y,-7,35);best=Math.min(best,anchor(a/7,b/7).length)}
 return {
  drag(x,y){set(Math.round(at(x,-21,56)),Math.round(at(1-y,-7,35,13,174)))},
  play(id){if(id[0]==='x')set(a+delta(id),b);else set(a,b+delta(id))},
  view(){
   const {x,y,z,length}=anchor(a/7,b/7),g=drawing(-3,8,-1,5,174);
   for(let j=-3;j<=8;j++)g.line(j,-1,j,5,'#22476c',1);
   for(let i=-1;i<=5;i++)g.line(-3,i,8,i,'#22476c',1);
   g.axes();g.line(0,0,x,y,gold,2.5,'4 3');g.dot(0,0,blue);g.text(-.3,0,'原点',blue,'end',4);
   g.dot(x,y,gold,7);g.text(8,5,'俯视图',blue,'end',6);
   return {image:g.svg(),info:stat('锚绳 '+tag(fmt(length,4))+'　高度 z＝'+fmt(z),near(length,best)?'':'最短记录 '+fmt(best,4)),
    controls:edit('x','x',fraction(a,7),-21,56,a)+edit('y','y',fraction(b,7),-7,35,b)};
  }
 };
});
register('3-26 3-54 3-71 3-72','移动向量，比较变换前后',key=>{
 const step=key==='3-26',ab=key==='3-71';
 let x=1,y=step?-1:0,b=false,turn=0;const undo=[];
 const set=(i,j)=>{if(i||j){x=i;y=j;turn=0;undo.length=0}};
 return {
  drag(u,v){set(Math.round(at(u,-4,4)),Math.round(at(1-v,-2,2,13,162)))},
  play(id){
   if(id==='back'){[x,y]=undo.pop();turn--;return}
   if(id==='step'){undo.push([x,y]);[x,y]=mapVector(key,x,y);turn++;return}
   if(id==='swap'){b=!b;return}
   let i=x,j=y;
   if(id[0]==='x')i+=delta(id);else j+=delta(id);
   if(!i&&!j){if(id[0]==='x')i=delta(id);else j=delta(id)}
   set(clamp(i,-4,4),clamp(j,-2,2));
  },
  view(){
   const [a,c]=mapVector(key,x,y,b),g=drawing(-4,4,-2,2,162);
   const n=Math.hypot(x,y),factor=(p,q)=>Math.max(1,Math.abs(p)/3.8,Math.abs(q)/1.8);
   const scale=factor(x,y);
   g.axes();
   if(!step){g.arrow(a/factor(a,c),c/factor(a,c),gold);g.text(-3.95,1.8,'只看方向',blue,'start',7)}
   g.arrow(x/scale,y/scale,mint);g.dot(x/scale,y/scale,mint);
   if(step&&turn){
    const [i,j]=undo.at(-1);
    g.arrow(i/scale,j/scale,gold);g.dot(i/scale,j/scale,gold,3.5);
   }
   const dir=Math.abs(x)===Math.abs(y)?'('+(x<0?'−':'')+'1, '+(y<0?'−':'')+'1)/√2':pair([x/n,y/n]);
   const same=x*c===a*y,unit=key==='3-72'?'单位方向 '+dir:'';
   const result=same?(a===x&&c===y?'方向和长度都没变':'同向，长度变为原来的 '+fmt(Math.hypot(a,c)/n)+' 倍'):'方向改变了';
   const info=step?stat((turn?'第 '+turn+' 次校准后 ':'起点 ')+tag(pair([x,y]),mint)):
    stat(key==='3-72'?tag(unit,mint):tag(pair([x,y]),mint)+' → '+tag(pair([a,c])),result);
   const axes=edit('x','x',fmt(x),-4,4,x)+edit('y','y',fmt(y),-2,2,y);
   const controls=step?(!turn?axes:'')+group(button('back','撤销','gameQuiet',turn===0),button('step','校准一次','gameGo',turn>=8),reset()):axes+(ab?group(button('swap',b?'矩阵 B → A':'矩阵 A → B')):'');
   return {image:g.svg(),info,controls};
  }
 };
});
register('3-22 3-69','组合列向量',key=>{
 const three=key==='3-69',v=three?[1,1,0]:[0,0];
 return {
  play(id){const i=+id[0];v[i]=clamp(v[i]+delta(id),-6,6)},
  view(){
   const [a,b,c]=v;
   const row=(name,value,i)=>edit(i,name,fmt(value),-6,6,value);
   const info=three?stat('合并后，x 的系数是 '+tag(a+c)+'，y 的系数是 '+tag(b+c),a+c===1&&b+c===1?'现在的预测仍是 x＋y。':'试着凑回 x＋y。'):
    stat('两列相加得到 '+tag('('+fmt(a)+', '+fmt(b)+', '+fmt(a+b)+')'),
     a===2&&b===3?'正好等于第三列。':'目标是第三列 (2, 3, 5)。');
   return {info,controls:v.map((x,i)=>row(three?'xyz'[i]+' 的系数':'第 '+(i+1)+' 列乘',x,i)).join('')};
  }
 };
});
register('3-50 3-55','转动剩余向量',key=>{
 let angle=90;
 return {
  drag(x,y){
   const px=at(x,-2,2),py=at(1-y,-1,1,13,162);
   angle=(360+Math.round(Math.atan2(py,px)*180/Math.PI))%360;
  },
  play(id){angle=(angle+360+delta(id)*5)%360},
  view(){
   const r=signal(key,angle),g=drawing(-2,2,-1,1,162),z=key==='3-50'?.8:.6;
   for(let i=0;i<36;i++){
    const a=i*Math.PI/18,b=a+Math.PI/18;
    g.line(z*Math.cos(a),z*Math.sin(a),z*Math.cos(b),z*Math.sin(b),'#385983',1.5);
   }
   g.arrow(.8,0,mint);g.text(.95,0,'Y 的箭头',mint,'start',5);
   const x=z*Math.cos(r.angle),y=z*Math.sin(r.angle);
   g.arrow(x,y,gold);g.dot(x,y);g.text(-1.95,.82,'拖动 Z 的箭头',gold,'start',0);
   return {image:g.svg(),info:stat('去掉 X 后，两箭头夹角为 '+Math.min(angle,360-angle)+'°。','相关系数 '+fmt(r.common)+' '+(r.corr<r.common?'−':'＋')+' '+fmt(Math.abs(r.corr-r.common))+' ＝ '+tag(fmt(r.corr))),
    controls:group(button('r-','顺时针 5°'),button('r+','逆时针 5°'))};
  }
 };
});
register('3-3','试灯，挑战最远距离',()=>{
 let power=5,best=null,sample=null,record=null;
 return {
  drag(x){power=clamp(Math.round(x*80),0,80);sample=null},
  play(id){
   if(id==='beam'){sample=power*.1*Math.exp(-power/20);if(best===null||sample>best){best=sample;record=power}}
   else{power=clamp(power+delta(id),0,80);sample=null}
  },
  view(){
   const x=power/10,light=sample===null?0:sample;
   const image='<svg viewBox="0 0 300 118" aria-hidden="true">'+
    '<path fill="#285679" d="M0 76H300V123H0Z"/><path stroke="#4c90a2" stroke-width="2" d="M44 87h18m35 9h48m14-13h20m88 13h20M190 103h50"/>'+
    '<path fill="#fff5988a" d="M35 29L'+(35+light*332)+' 61V84L35 35Z"/>'+
    '<path fill="#fff4cd" d="M19 34H34L42 82H11Z"/><path fill="#df725f" d="M15 23L27 11L39 23ZM17 42L39 55V65L15 53ZM12 70L41 80V84H10Z"/>'+
    '<path fill="#f9da71" d="M17 25H36V36H17Z"/><path fill="#152f4a" d="M8 81H42L46 88H3ZM14 35H39V39H14Z"/>'+
    '<path d="M'+(35+best*332)+' 66v28" stroke="'+mint+'" stroke-width="3"/>'+
    '<path d="M2 112H298" stroke="#487eac" stroke-width="4"/><circle cx="'+clamp(300*power/80,6,294)+'" cy="111" r="6" fill="'+gold+'"/></svg>';
   const info=stat('照射距离 '+tag(sample===null?'—':fmt(sample,5)),best===null||sample===best?'':'最远 '+tag(fmt(best,5),mint)+'，当时功率是 '+fmt(record/10)+'。');
   return {image,info,controls:edit('p','功率',fmt(x),0,80,power)+group(button('beam','试灯','gameGo'),reset())};
  }
 };
});
function payoffGraph(knots,curves,s,base){
 const end=knots.at(-1),vals=[0,...curves.flatMap(r=>knots.map(r[0]))];
 let top=Math.max(...vals),bottom=Math.min(...vals);
 if(top===bottom){bottom=-1;top=1}
 const pad=.18*(top-bottom),g=drawing(0,end,bottom-pad,top+pad,126);
 g.axes();
 for(const k of knots.slice(1,-1)){
  g.line(k,bottom,k,top,'#426285',1,'4 5');g.text(k,bottom,k,blue,'middle',17);
 }
 for(const [pay,color,dash=''] of curves)knots.slice(1).forEach((x,i)=>g.line(knots[i],pay(knots[i]),x,pay(x),color,2.5,dash));
 g.line(s,bottom,s,top,'#e5f6ff88',1.5);
 for(const [pay,color] of curves)g.dot(s,pay(s),color);
 if(base)g.text(1,top,base,mint,'start',-3);
 return g.svg();
}
const numberOf=n=>!n?'0 张':(n>0?'买 ':'卖 ')+Math.abs(n)+' 张';
register('6-4 6-44 6-64 6-79 6-80','自由组合买卖，检验到期金额',key=>{
 let a=0,b=0,s=50;
 const max=plan(key,a,b).knots.at(-1);
 return {
  drag(x){s=Math.round(at(x,0,max))},
  play(id){
   if(id[0]==='a')a=clamp(a+delta(id),-9,9);
   if(id[0]==='b')b=clamp(b+delta(id),-9,9);
   if(id[0]==='s')s=clamp(s+delta(id),0,max);
  },
  view(){
   const {labels,goal,pay,good,knots,initial,min}=checkPlan(key,a,b);
   const curves=[[pay,gold],...(goal?[[goal,mint,'5 5']]:[])];
   const image=payoffGraph(knots,curves,s);
   const today=goal?'目标 '+tag(goal(s)+' 币',mint):'今天净'+(initial>=0?'收 ':'付 ')+Math.abs(initial)+' 币';
   const result=good?tag(goal?'所有到期价都吻合。':'今天的收支符合要求，到期不会亏。',mint):
    !goal&&(a||b)?(min<0?'到期最多赔 ':'到期最少收 ')+tag(fmt(Math.abs(min))+' 币',min<0?red:mint):'';
   const slots=labels.map((n,i)=>edit(i?'b':'a',n,numberOf(i?b:a),-9,9,i?b:a,'卖','买')).join('');
   return {image,info:stat(today+(pay(s)<0?'　到期净付 ':'　到期净收 ')+tag(fmt(Math.abs(pay(s)))+' 币'),result),controls:
    edit('s','到期价',s,0,max,s)+slots+group(reset())};
  }
 };
});
register('6-23 6-63','用存款或股票覆盖到期支付',key=>{
 const both=key==='6-63';
 let stock=false,n=0,s=35;
 return {
  drag(x){s=Math.round(at(x,0,60))},
  play(id){
   if(id==='switch'){stock=!stock;return}
   if(id[0]==='s')s=clamp(s+delta(id),0,60);
   if(id[0]==='n')n=clamp(n+(id.includes('+')?1:-1)*(id.endsWith('10')?10:1),0,150);
  },
  view(){
   const cost=n/10,{high,pay,available,gap}=cover(key,stock,cost);
   const image=payoffGraph([0,30,high,60],[[pay,gold],[available,mint]],s);
   const old=stock?fraction(n,240)+' 股值':'存款到期得';
   const result=n?(near(gap)?tag('到期价怎么变都够付。',mint):'最坏时还缺 '+tag(fmt(gap)+' 币',red)):'';
   return {image,info:stat('应付 '+tag(fmt(pay(s))+' 币')+'　'+old+' '+tag(fmt(available(s))+' 币',mint),result),
    controls:edit('s','到期价',s,0,60,s)+edit('n',stock?'今天买股票':'今天存款',fmt(cost)+' 币',0,150,n)+
     group(button('n-10','−1 币','',n<10),button('n+10','＋1 币','',n>140),both?button('switch',stock?'改存款':'改买股'):'')};
  }
 };
});
register('6-24 6-26 6-78','选择行权或放弃',key=>{
 const pair=key==='6-24',half=key==='6-26',peers=key==='6-78';
 let s=pair?39:50,buy=false,other=false,settled=false;
 const set=v=>{s=clamp(round(v,1),half?47:0,half?53:100);settled=false};
 return {
  drag(x){set(half?at(x,47,53):Math.round(at(x,0,100)))},
  play(id){
   if(id==='settle'){settled=!settled;return}
   if(id==='buy')buy=!buy;
   if(id==='other')other=!other;
   if(id[0]==='p')set(s+delta(id)*(half?.1:1));
   settled=false;
  },
  view(){
   const {left,right,miss}=exercise(key,s,buy,other);
   const pick=(id,who,on)=>button(id,who+(on?'行权':'放弃'),on?'mpChosen':'',false,'aria-pressed="'+on+'"');
   const result=peers?'阿橘 '+fmt(left)+' 币，阿白 '+fmt(right)+' 币':half?'组合 '+fmt(left)+' 币，数字期权 '+right+' 币':'扣除 7 币后，'+(left<0?'亏 ':'赚 ')+tag(fmt(Math.abs(left))+' 币',left<0?red:mint);
   const note=near(miss)?'':'改选行权或放弃，能多收 '+fmt(miss)+' 币。';
   const summary=peers?'阿橘的对手只在股价高于 50 时行权。':half?'卖出的半张由买方决定是否行权。':'';
   const lo=half?47:0,hi=half?53:100;
   const g=drawing(lo,hi,-1,1,67);g.axes();
   for(const k of half?[49,50,51]:[50]){
    g.line(k,-.4,k,.4,mint);g.text(k,-.4,k,mint,'middle',15);
   }
   g.dot(s,0,gold,7);g.text(s,0,fmt(s),gold,'middle',-11);
   return {image:g.svg(),info:settled?stat(result,note):summary?stat(summary):'',
    controls:edit('p','到期价',fmt(s),lo,hi,s)+group(peers?'':pick('buy','看涨 · ',buy),half?'':pick('other',peers?'阿白看跌 · ':'看跌 · ',other))+
     group(settled?'':button('settle','结算','gameGo'),reset())};
  }
 };
});
register('6-66','调整两档期权的张数',()=>{
 const widths=[.5,1,1.5,2,2.5,3,4,5];
 let i=1,d=1;
 return {
  play(id){if(id[0]==='w')i=clamp(i+delta(id),0,widths.length-1);else d=clamp(d+delta(id),1,20)},
  view(){
   const w=widths[i],high=2*w/d,pay=s=>(call(s,50-w)-call(s,50+w))/d;
   const g=drawing(43,57,0,Math.max(1,high),115);g.axes();
   g.line(43,0,50,0,mint,2,'4 3');g.line(50,1,57,1,mint,2,'4 3');g.dot(50,0,mint);
   const knots=[43,50-w,50+w,57];knots.slice(1).forEach((x,j)=>g.line(knots[j],pay(knots[j]),x,pay(x),gold,3));
   g.text(50,0,'K',blue,'middle',13);g.text(49,1,'目标 1 币',mint,'end',4);
   return {image:g.svg(),info:stat('越过上档后收 '+tag(fmt(high)+' 币',near(high,1)?mint:gold),'两档相差 '+fmt(2*w)+' 币，每档 '+fraction(1,d)+' 张。'),
    controls:edit('w','半间距 ε',fmt(w),0,widths.length-1,i)+edit('d','张数分母',d,1,20,d)};
  }
 };
});
register('6-14 6-77','调整股票和期权数量',key=>{
 const dual=key==='6-77';
 let options=0,stock=0;
 return {
  play(id){
   const step=delta(id)*(id.includes('10')?10:1);
   if(id[0]==='o')options=clamp(options+step,-60,60);
   if(id[0]==='s')stock=clamp(stock+step,-60,60);
  },
  view(){
   const {delta:d,gamma,shares}=hedge(key,options,stock);
   const row=(n,v,max)=>'<div class="mpMeter"><span>'+n+'</span><em><i style="width:'+Math.min(50,Math.abs(v)/max*50)+'%;'+(v<0?'right':'left')+':50%;background:'+(v<0?red:mint)+'"></i></em>'+tag(fmt(v),near(v)?mint:gold)+'</div>';
   const trade=(id,n,v,unit)=>'<div class="mpTrade">'+button(id+'10-','卖 10','',v<=-60,'aria-label="卖 10 '+unit+n+'"')+button(id+'-','卖 1','',v<=-60,'aria-label="卖 1 '+unit+n+'"')+
    '<b>'+(dual?n:'本次交易')+'<br>'+(v===0?'未交易':(v<0?'卖出':!dual&&v<=55?'买回':'买入')+Math.abs(v)+unit)+'</b>'+button(id+'+','买 1','',v>=60,'aria-label="买 1 '+unit+n+'"')+button(id+'10+','买 10','',v>=60,'aria-label="买 10 '+unit+n+'"')+'</div>';
   const note=dual?(near(d)&&near(gamma)?'两项都抵消了。':''):shares<0?'目前卖空 '+(-shares)+' 股。':'现在持有 '+shares+' 股。';
   return {image:(!dual&&!stock?stat('期权的 Delta 合计 38。'):row('Delta',d,dual?120:77))+(dual?row('Gamma',gamma,18):''),info:note?stat(note):'',
    controls:(dual?trade('o','期权',options,'张'):'')+trade('s','股票',stock,'股')+group(reset())};
  }
 };
});
register('6-29 6-68','把资金分到两边', (key,kit)=>{
 const fleet=key==='6-68',name=fleet?'队':'个渔场',size=fleet?14:20;
 let n=size/2,best=variance(key,.5);
 function set(v){n=clamp(v,0,size);best=Math.min(best,variance(key,n/size))}
 return {
  drag(x){set(Math.round(size*clamp((x-.08)/.84,0,1)))},
  play(id){set(n+delta(id))},
  view(){
   const value=variance(key,n/size),x=n/size;
   const pile=i=>'<div class="mpStack">'+kit.cat(i)+'<span>第'+(i?'二':'一')+name+' '+tag(fleet?fraction(i?size-n:n,size):fmt((i?1-x:x)*100)+'%',i?blue:gold)+'</span></div>';
   const image='<div class="mpSplit">'+pile(0)+pile(1)+'</div><div class="mpChips">'+Array.from({length:size},(_,i)=>'<b style="background:'+(i<n?gold:blue)+'"></b>').join('')+'</div>';
   return {image,info:stat('组合方差 '+tag(fmt(value,6)),near(value,best)?'':'试过的最低方差 '+fmt(best,6)),
    controls:group(button('w+','左边加一份','',n===size),button('w-','右边加一份','',n===0),reset())};
  }
 };
});
register('6-30 6-31','留多少钱才够',key=>{
 const dual=key==='6-31';
 let n=0,grouped=false;
 return {
  play(id){
   if(id==='pool'){grouped=!grouped;return}
   n=clamp(n+delta(id)*(id.includes('5')?5:1),0,dual?20:50);
  },
  view(){
   const rows=exposure(key,grouped),limit=dual?20:50;
   const percent=rows.reduce((p,[v,r])=>p+(n>=v?r:0),0);
   const image='<div class="mpLoss">'+rows.map(([v,r])=>'<div style="background:'+(n>=v?'#1c605b':'#344565')+'"><span>亏 '+v+' 币</span><b>'+r+'%</b><span>'+(n>=v?'够付':'不够')+'</span></div>').join('')+'</div>';
   return {image,info:stat((dual?(grouped?'两船合算':'单船')+'够付概率 ':'够付的概率 ')+tag(fmt(percent)+'%',percent>=95?mint:gold)+'　目标 95%'),
    controls:edit('n','预留',n+' 币',0,limit,n)+group(button('n5-','−5','',n<=0),button('n5+','＋5','',n>=limit),dual?button('pool',grouped?'看单船':'两船合算'):'')};
  }
 };
});
register('6-86','凑齐损失最大的五天',()=>{
 const count=[0,0,0],cap=[1,2,97],losses=[80,10,0];
 const total=()=>count.reduce((x,y)=>x+y,0);
 return {
  play(id){const i=+id[0];if(delta(id)<0&&count[i])count[i]--;else if(delta(id)>0&&count[i]<cap[i]&&total()<5)count[i]++},
  view(){
   const k=total(),v=count.flatMap((n,i)=>Array(n).fill(losses[i])),sum=v.reduce((a,b)=>a+b,0);
   const image='<div class="mpTail">'+Array.from({length:5},(_,i)=>'<b>'+(v[i]??'·')+'</b>').join('')+'</div>';
   const info=stat('已选 '+k+' 天，共亏 '+sum+' 币。',k===5?sum===100?'平均亏 '+tag(sum/5)+' 币，另 95 天没亏。':'还有损失更大的日子没选。':'');
   return {image,info,controls:count.map((n,i)=>edit(i,'亏 '+losses[i]+' 币',n+' / '+cap[i],0,k===5?n:cap[i],n)).join('')};
  }
 };
});
register('6-81','改收盘价，比较两张期权',()=>{
 const path=[50,70,60];
 let day=1,checked=false;
 return {
  drag(x,y){day=clamp(Math.round(at(x,0,2)),0,2);path[day]=clamp(Math.round(at(1-y,30,90,13,143)),30,90);checked=true},
  play(id){
   if(id==='settle'){checked=true;return}
   if(id[0]==='d'){day=Number(id[1]);return}
   path[day]=clamp(path[day]+delta(id),30,90);checked=true;
  },
  view(){
   const {mean,alive,barrier,asian}=closing(path),g=drawing(0,2,30,90,143);
   g.line(0,65,2,65,red,2,'5 4');g.text(.04,65,'作废线 65',red,'start',-5);
   g.line(0,mean,2,mean,mint,1.6,'3 3');
   for(let i=0;i<3;i++){if(i)g.line(i-1,path[i-1],i,path[i],blue,2);g.dot(i,path[i],i===day?gold:blue,6)}
   const image=g.svg();
   const info=checked?stat((alive?'未触线，第一张支付 ':'第 '+(path.findIndex(x=>x>=65)+1)+' 天触线，第一张支付 ')+tag(fmt(barrier)+' 币'),'均价 '+fmt(mean)+'，第二张支付 '+tag(fmt(asian)+' 币',mint)):stat('点一天，改它的收盘价。');
   const days=path.map((s,i)=>button('d'+i,'第'+(i+1)+'天 '+s,i===day?'mpChosen':'',false,'aria-pressed="'+(i===day)+'"'));
   return {image,info,controls:group(...days)+group(button('p-','−1','',path[day]===30),button('p+','＋1','',path[day]===90),checked?reset():button('settle','结算','gameGo'))};
  }
 };
});
})();
