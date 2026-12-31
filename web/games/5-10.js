(()=>{
'use strict';
const {seq,value,btn,selected,label,grid,head,status,reg,reflection,xx,yy,water,tideStatus}=window.CatGames.parts["workshop-prob"];
const dials=['Sₙ²','Sₙ²−n','Sₙ²＋n','Sₙ−n'];
function reading(path,id,dial){
 const n=path.length-1,s=path[n];
 if(id==='5-10')return [s*s,s*s-n,s*s+n,s-n][dial];
 return id==='5-61'&&path.includes(1)?1:s;
}
function branches(path,id,dial){
 const s=path.at(-1),now=reading(path,id,dial);
 const up=reading(path.concat(s+1),id,dial),down=reading(path.concat(s-1),id,dial);
 return {now,up,down,avg:id==='5-60'?(3*up+down)/4:(up+down)/2};
}
function trace(path,id){
 const stop=id==='5-61',n=path.length-1,crop=Math.max(0,n-24),a=path.slice(crop);
 const lo=Math.min(-2,...a),hi=Math.max(2,...a),x=i=>13+234*i/Math.max(8,a.length-1),y=v=>10+72*(hi-v)/(hi-lo);
 const lines=a.map((s,i)=>x(i)+','+y(s)).join(' ');
 const stopAt=path.indexOf(1),frozen=stop&&stopAt>=0;
 return `<svg class="wpChart" viewBox="0 0 260 94" aria-hidden="true">
 <path stroke="#506b88" d="M4 ${y(0)}H256"/>
 ${stop?'<path stroke="#f8c777" stroke-dasharray="4 4" d="M4 '+y(1)+'H256"/>':''}
 <polyline points="${lines}" stroke="#79dce0" stroke-width="2.8" stroke-linejoin="round" fill="none"/>
 ${frozen?'<path stroke="#ffce62" stroke-width="4" d="M'+x(Math.max(0,stopAt-crop))+' '+y(1)+'H'+x(a.length-1)+'"/>':''}
 <circle cx="${x(a.length-1)}" cy="${y(a.at(-1))}" r="4" fill="#9ef9fd"/>
 ${frozen?'<circle cx="'+x(a.length-1)+'" cy="'+y(1)+'" r="4" fill="#ffce62"/>':''}</svg>`;
}
reg(['5-10','5-60','5-61'],'走一步，比较读数',()=>({path:[0],dial:0}), (s,id)=>{
 const dir=id==='5-60',choose=id==='5-10',p=s.path,t=p.at(-1);
 const {now,up,down,avg}=branches(p,id,s.dial);
 const picker=choose?grid(4,dials.map((name,i)=>btn('dial:'+i,name,'',selected(i===s.dial))).join('')):'';
 const forecast=dir?'下一步平均位置 '+value(avg)+' 格。':!choose&&p.includes(1)?'已在第 '+p.indexOf(1)+' 步停表。潮位还在变，读数停在 1。':
  '下一步读数可能是 '+value(down)+' 或 '+value(up)+'，平均 '+value(avg)+'。';
 return {body:head('第 '+(p.length-1)+' 步 · '+(dir?'位置 ':'潮位 ')+value(t),dir?'':'读数 '+value(now))+trace(p,id)+picker+
  grid(2,btn('step:-1',dir?'往西（25%）':'下降一格')+btn('step:1',dir?'往东（75%）':'上升一格')),note:p.length>1||s.dial!==0?forecast:'',
  tools:btn('random','随机走一步','gameQuiet')+(p.length>1?btn('clear','重来','gameQuiet'):'')};
},(s,op,i,j,id)=>{
 if(op==='dial'){if(s.dial===i)return false;s.dial=i}
 else if(op==='clear'){s.path=[0];s.dial=0}
 else s.path.push(s.path.at(-1)+(op==='step'?i:Math.random()<(id==='5-60'?0.75:0.5)?1:-1));
});

// A piecewise-linear sketch, not a discretized probability estimate. Split
// the exact segment where it first touches the line, even between handles.
})();
