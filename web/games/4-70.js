(()=>{
'use strict';
const {seq,draw,value,btn,selected,label,grid,head,status,reg,fishIcon,reflection,xx,yy,water,tideStatus}=window.CatGames.parts["workshop-prob"];
function emptyCount(places){return 4-new Set(places.filter(n=>n!==-1)).size}
reg(['4-70'],'六条鱼换篓',()=>({places:Array(6).fill(-1),fish:0}),s=>{
 const empty=emptyCount(s.places),out=s.places.includes(-1);
 const fish=s.places.map((where,i)=>btn('fish:'+i,fishIcon(i)+'<span>'+(i+1)+'</span>','wpSwim',
  'data-wp-drag="'+i+'" '+selected(i===s.fish)+' '+label((i+1)+' 号鱼'+(where<0?'在水中':'在'+['甲','乙','丙','丁'][where]+'篓')))).join('');
 const traps=seq(4).map(j=>{
  const ids=seq(6).filter(i=>s.places[i]===j);
  const label=ids.length?ids.map(i=>i+1).join(' '):'空';
  return btn('bin:'+j,'<b>'+['甲','乙','丙','丁'][j]+'</b><span>'+label+'</span>','wpBin'+(ids.length?' wpStock':''),
   'data-wp-drop="'+j+'" '+selected(s.places[s.fish]===j));
 }).join('');
 return {body:head((s.fish+1)+' 号鱼去哪篓？',out?'水中 '+s.places.filter(x=>x<0).length+' 条':'空篓 '+empty+' 个')+grid(6,fish)+grid(4,traps),note:out||!empty?'':'六条鱼都没进'+'甲乙丙丁'[seq(4).find(j=>!s.places.includes(j))]+'篓。随机分配时，每条鱼避开这个篓的概率是 3/4。',
  tools:btn('scatter','随机入篓','gameQuiet')};
},(s,op,i,j)=>{
 if(op==='scatter'){s.places=s.places.map(()=>draw(4));return}
 if(op==='fish'){if(s.fish===i)return false;s.fish=i;return}
 const fish=op==='drop'?i:s.fish,bin=op==='drop'?j:i;
 if(s.places[fish]===bin)return false;
 s.places[fish]=bin;
 const next=s.places.indexOf(-1);s.fish=next>=0?next:fish;
});
})();
