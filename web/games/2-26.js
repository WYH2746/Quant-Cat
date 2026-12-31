(()=>{
'use strict';
const {range,svg,button,pressed,off,actions,note,board}=window.CatGames.parts["shell-games"];
function banquet(root,q,kit){
 const friends=q.key==='2-27',n=friends?6:9,labels='甲乙丙丁戊己庚辛壬',seats=range(n);
 const edge=(a,b)=>Math.min(a,b)*n+Math.max(a,b);
 const pairs=seats.flatMap(i=>seats.slice(i+1).map(j=>[i,j]));
 const number=(s,i)=>seats.filter(j=>s.edges.has(edge(i,j))).length;
 function initial(random=false){
  const isolate=Math.floor(Math.random()*n);
  const sample=friends?[[0,1],[0,2],[0,3],[4,5],[1,4],[1,5],[2,4],[3,5]]:[];
  const group=random?pairs.filter(([i,j])=>(friends||i!==isolate&&j!==isolate)&&Math.random()<.5):sample;
  return {edges:new Set(group.map(([i,j])=>edge(i,j))),held:null,kind:1,index:0,msg:''};
 }
 function triples(s){
  const lists=[[],[]];
  for(const [i,j] of pairs){
   const known=s.edges.has(edge(i,j));
   for(let k=j+1;k<n;k++){
    if(s.edges.has(edge(i,k))===known&&s.edges.has(edge(j,k))===known)lists[+known].push([i,j,k]);
   }
  }
  return lists;
 }
 const pt=seats.map(i=>[50+38*Math.sin(i*2*Math.PI/n),50-38*Math.cos(i*2*Math.PI/n)]);
 const label=group=>group.map(i=>labels[i]).join('、');
 const relation=['都陌生','都认识'];
 function view(s){
  const counts=seats.map(i=>number(s,i)),distinct=[...new Set(counts)].sort((a,b)=>a-b);
  const groups=friends?triples(s):[[],[]],kind=groups[s.kind].length?s.kind:1-s.kind;
  const triangle=groups[kind][s.index]||[];
  const head=friends?actions([1,0].map(k=>{
   const count=groups[k].length;
   return button('trio'+k,relation[k]+' '+count+' 组'+(count>1?' ↻':''),'sgTrio sgType'+k,
    pressed(kind===k)+' aria-label="'+relation[k]+'，共 '+count+' 组，圈出下一组" '+off(!count));
  }).join('')):'<div class="sgRecords"><span>'+distinct.join(' · ')+' 次</span><strong>共 '+distinct.length+' 种</strong></div>';
  const lines=pairs.map(([i,j])=>{
   const has=s.edges.has(edge(i,j));
   if(!friends&&!has)return '';
   const dim=s.held!==null&&s.held!==i&&s.held!==j;
   return '<path d="M'+pt[i]+'L'+pt[j]+'" class="sgType'+Number(has)+(dim?' sgDim':'')+'"/>';
  }).join('');
  const shape=triangle.length?'<polygon class="sgType'+kind+'" points="'+triangle.map(i=>pt[i].join(',')).join(' ')+'"/>':'';
  const cats=seats.map(i=>{
   const [x,y]=pt[i],record=friends?'':' '+counts[i];
   const marked=triangle.includes(i)?' sgHalo sgType'+kind:'';
   const desc=friends?(marked?'，圈内三只'+relation[kind]:''):'，碰杯 '+counts[i]+' 次';
   return button('cat'+i,kit.cat(i)+'<span>'+labels[i]+record+'</span>','sgSeat'+marked,
    'style="left:'+x+'%;top:'+y+'%" aria-label="'+labels[i]+desc+'" '+pressed(i===s.held));
  }).join('');
  const graph='<div class="sgParty"><svg class="sgGraph" viewBox="0 0 100 100" aria-hidden="true">'+lines+shape+'</svg>'+cats+'</div>';
  let msg=s.msg||(friends?'点两只猫，切换认识或陌生。':'点两只猫碰杯，再点同一对可取消。');
  if(s.held!==null)msg='选了'+labels[s.held]+'，再点另一只猫。';
  else if(!friends&&distinct.length===8&&!s.blocked)msg='八种碰杯次数都出现了！';
  return head+graph+note(msg);
 }
 function act(s,id){
  if(id==='mix')return initial(true);
  const i=Number(id.at(-1));
  if(id.startsWith('trio')){
   const all=triples(s),groups=all[i];
   const index=s.kind===i||!all[s.kind].length?(s.index+1)%groups.length:0;
   return {...s,held:null,kind:i,index,msg:label(groups[index])+relation[i]+'。'};
  }
  const a=s.held;
  if(a===null||a===i)return {...s,held:a===null?i:null,msg:''};
  const key=edge(a,i),edges=new Set(s.edges),adding=!edges.has(key);
  if(adding)edges.add(key);else edges.delete(key);
  const next={edges,held:null,kind:s.kind,index:0};
  if(!friends&&seats.every(j=>number(next,j)>0))return {...s,held:null,blocked:true,msg:'要留一只从没碰过杯的猫。'};
  const change=friends?(adding?'现在认识了。':'现在互不认识。'):(adding?'碰了一次杯。':'取消了碰杯。');
  next.msg=labels[a]+'和'+labels[i]+change;
  if(friends){
   const groups=triples(next),k=Number(adding);
   const at=groups[k].findIndex(t=>t.includes(i)&&t.includes(a));
   if(at>=0){next.kind=k;next.index=at}
   else if(!groups[next.kind].length)next.kind=1-next.kind;
  }
  return next;
 }
 board(root,initial,view,act,button('mix',friends?'换一桌':'随机碰杯'));
}
window.CatGames.register("2-26","碰杯记数",banquet);
window.CatGames.register("2-27","六猫夜宴",banquet);

})();
