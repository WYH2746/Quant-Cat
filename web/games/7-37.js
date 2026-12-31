(()=>{
'use strict';
const {range,sum,up,num,sign,button,off,grid,bar,spec,register,play,insert,bestDays,days,dayLabel,chooseDays}=window.CatGames.parts["algo-play"];
function probe(s,i){
 if(i<s.l||i>s.h||s.found)return false;
 s.visited.push(i);
 const x=s.a[i];
 if(x===s.target)s.found=true;
 else if(x<s.target)s.l=i+1;else s.h=i-1;
 s.note='第 '+(i+1)+' 位是 '+x+(s.found?'，找到了。':x<s.target?'，目标在右边。':'，目标在左边。');
}
const startIndex=Object.keys(spec).length;
register([37],'查船号',()=>{
 let last=3;
 const a=range(15).map(()=>last+=1+Math.floor(Math.random()*9));
 return {a,target:a[Math.floor(Math.random()*15)],visited:[],l:0,h:14};
},s=>({body:bar('找 '+s.target+' 号船','已查 '+s.visited.length+' 次')+
 grid(5,s.a.map((x,i)=>button('peek:'+i,s.visited.includes(i)?x:'?',s.found&&x===s.target?'apTarget':'',off(s.found||i<s.l||i>s.h)+' aria-label="第 '+(i+1)+' 位"')).join('')),
 note:s.note,actions:s.found?'':button('mid','查中间','gameGo'),again:'换一排'}),(s,op,i)=>probe(s,op==='mid'?Math.floor((s.l+s.h)/2):i));
for(const g of spec.slice(startIndex))window.CatGames.register(g.id,g.title,(root,q,kit)=>play(root,q,kit,g));
})();
