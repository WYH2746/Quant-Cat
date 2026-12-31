(()=>{
'use strict';
const {range,clamp,fmt,btn,off,named,grid,top,status,go,specs,add,mount,setWindow,verdict,drop}=window.CatGames.parts["workshop-logic"];
function heatStep(v,r){
 return v.map((x,i)=>i===0||i===v.length-1?0:x+r*(v[i-1]-2*x+v[i+1]));
}
function heatStart(size=5,source=2){
 const v=range(size).map(i=>i===source?10:0);
 return {v,size,at:0};
}
const startIndex=Object.keys(specs).length;
add('7-32','给网格加密',()=>({...heatStart(),scale:1}),s=>{
 const r=.4*(s.size===5?1:4)/s.scale;
 const bars=s.v.map((v,i)=>btn('heat:'+i,'<i style="height:'+clamp(Math.abs(v)*4,1,55)+'px;background:'+(v<0?'#75d4ff':'#ffa665')+'"></i><b>'+fmt(v,1)+'</b>',false,
  named('第 '+(i+1)+' 格，温度 '+fmt(v,2))+' '+off(i===0||i===s.size-1)));
 return [top('第 '+s.at+' 步','Δt / Δx² ＝ '+fmt(r))+
  grid(s.size,bars,'wlHeat')+grid(2,[5,9].map(x=>btn('space:'+x,x===5?'原间距':'间距减半',s.size===x)))+
  grid(4,[1,2,4,8].map(x=>btn('time:'+x,x===1?'原步长':'1/'+x,s.scale===x))),
  !s.at?'点一格加热到 10 度。':s.v.some(v=>v<0)?'出现了负温度。把时间步长调小再试。':'热量从热的格子向两边扩散。',
  s.at<4&&!s.v.some(v=>v<0)?go('step','走一步'):btn('space:'+s.size,'重新加热')];
},(s,op,i)=>{
 if(op==='step'){s.v=heatStep(s.v,.4*(s.size===5?1:4)/s.scale);s.at++;return}
 if(op==='time')s.scale=i;
 const size=op==='space'?i:s.size;
 Object.assign(s,heatStart(size,op==='heat'?i:(size-1)/2));
});
 for(const [id,{title}] of Object.entries(specs).slice(startIndex))window.CatGames.register(id,title,mount);
})();
