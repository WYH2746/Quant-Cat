(()=>{
'use strict';
const {clamp,fmt,btn,off,named,top,status,svg,specs,add,mount,setWindow,verdict,drop}=window.CatGames.parts["workshop-logic"];
const positions=[[50,50],[50,13],[85,36],[73,84],[27,84],[15,36]];
const handshake=(a,b)=>Math.min(a,b)*10+Math.max(a,b);
function degrees(edges){
 const d=[5,1,1,1,1,1];for(const k of edges){d[Math.floor(k/10)]++;d[k%10]++}return d;
}
const startIndex=Object.keys(specs).length;
add('2-46','六只猫的欢迎会',()=>({links:[],pick:0}),(s,cat)=>{
 const d=degrees(s.links);
 const lines=[1,2,3,4,5,...s.links].map(k=>{
  const [x,y]=positions[Math.floor(k/10)],[u,v]=positions[k%10];
  return '<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+(k<10?'#678fb3':'#ffd475')+'" stroke-width="1.6" '+(k<10?'stroke-dasharray="3 2"':'')+'/>';
 }).join('');
 const cats=positions.map(([x,y],i)=>btn('cat:'+i,cat(i)+'<b>'+(i?'':'船长 ')+d[i]+'</b>',s.pick===i&&!!i,
  'style="left:'+x+'%;top:'+y+'%" '+named((i?i+' 号猫':'船长')+'，握手 '+d[i]+' 次')+' '+off(!i))).join('');
 const same=d.find(n=>d.filter(v=>v===n).length>1);
 return [top('先试 6 只猫','握手 '+(5+s.links.length)+' 次')+
  '<div class="wlParty">'+svg(100,100,lines).replace('<svg ','<svg preserveAspectRatio="none" ')+cats+'</div>',
  s.pick?'再选一只猫，连线或取消连线。':'有 '+d.filter(n=>n===same).length+' 只猫都握了 '+same+' 次手。'];
},(s,_,i)=>{
 if(!s.pick||s.pick===i){s.pick=s.pick===i?0:i;return}
 const k=handshake(i,s.pick);
 if(s.links.includes(k))s.links=s.links.filter(v=>v!==k);else s.links.push(k);
 s.pick=0;
});
 for(const [id,{title}] of Object.entries(specs).slice(startIndex))window.CatGames.register(id,title,mount);
})();
