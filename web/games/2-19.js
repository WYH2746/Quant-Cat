(()=>{
'use strict';
const {svg,button,pressed,off,actions,note,board}=window.CatGames.parts["shell-games"];
const shrimp=svg('<g stroke="#873248" stroke-linejoin="round" stroke-linecap="round"><path d="M11 10Q8 2 17 3Q25 3 31 8M14 11Q15 5 22 6" fill="none" stroke-width="1.8"/><path d="M4 9Q15 6 24 10C40 16 35 35 20 33L14 38L10 30L15 23L21 28Q29 23 22 19Q11 25 4 9" fill="#ff9474" stroke-width="1.6"/><path d="M21 10l-3 9m10-7-5 6m10 0-6 3m5 6-6-2" fill="none" stroke-width="2"/><circle cx="12" cy="14" r="2" fill="#261f34"/></g><path d="M8 10l5-1m11 4 3 2" stroke="#fff" stroke-width="2"/>');
const crab=svg('<g stroke="#774234" stroke-linejoin="round" stroke-width="1.6" fill="#ffb643"><path d="M12 19Q0 20 3 6l4 5L11 5Q17 13 12 19M28 19Q40 20 37 6l-4 5-4-6Q23 13 28 19"/><path d="M12 21 3 23 2 28m12-3-8 4-1 4m9-6-2 8m16-14 9 2 1 5m-12-3 8 4 1 4m-9-6 2 8" fill="none" stroke="#ffa748" stroke-width="3"/><ellipse cx="20" cy="23" rx="12" ry="9"/></g><path d="M16 17v2m8-2v2" stroke="#261f34" stroke-linecap="round" stroke-width="3"/><path d="M17 23q3 4 6 0" fill="none" stroke="#774234" stroke-width="2"/>');
function seafood(root,q){
 const fixed=q.key==='2-19',names=['全虾','全蟹','混装'],icons=[shrimp,crab];
 function make(){
  // Both derangements are possible. Draw once from the mixed basket, even when replaying via undo.
  const cargo=fixed||Math.random()<.5?[1,2,0]:[2,0,1];
  const sample=cargo.map(x=>x===2?Number(Math.random()<.5):x);
  return {cargo,sample,draw:null,labels:[0,1,2],hold:null,open:false};
 }
 function view(s){
  const {draw,hold,labels,cargo,open}=s,picked=draw!==null;
  const baskets=names.map((name,i)=>{
   const icon=open?icons[cargo[i]===2?0:cargo[i]]+icons[cargo[i]===2?1:cargo[i]]:draw===i?icons[s.sample[i]]:'';
   const title=open?names[cargo[i]]:draw===i?'摸到'+'虾蟹'[s.sample[i]]:picked||fixed&&i!==2?'未摸':'摸一只';
   const art='<span class="sgCatch">'+icon+'</span><span class="sgBasket">'+title+'</span>';
   const net=button('net'+i,art,'sgNet','aria-label="原标'+name+'，'+title+'" '+off(picked||fixed&&i!==2));
   const tag=picked?button('tag'+i,names[labels[i]],'sgTag '+(open?labels[i]===cargo[i]?'sgRightTag':'sgWrong':''),pressed(hold===i)+' aria-label="原标'+name+'，现贴'+names[labels[i]]+'" '+off(open)):'';
   return '<div class="sgCrate"><span>'+(picked?'原标':'')+name+'</span>'+net+tag+'</div>';
  }).join('');
  let msg=fixed?'从标着「混装」的筐摸一只虾。':'选一筐，只摸一只。';
  if(picked)msg=hold===null?'点两张标签，交换位置。':'把「'+names[labels[hold]]+'」和哪张交换？';
  if(open){
   const correct=labels.every((x,i)=>x===cargo[i]);
   const uncertain=draw!==2&&s.sample[draw]!==draw;
   msg=(correct?'全贴对了。':'标签还没贴对。')+(uncertain?'只凭这只'+'虾蟹'[s.sample[draw]]+'，无法区分全'+'虾蟹'[s.sample[draw]]+'和混装。':'');
  }
  const control=open?button('retry','再贴一次')+(fixed?'':button('redeal','换一批','gameGo')):
   picked?button('check','开筐核对','gameGo',off(hold!==null)):'';
  return '<div class="sgCrates">'+baskets+'</div>'+note(msg)+actions(control);
 }
 function act(s,id){
  if(id.startsWith('net'))return {...s,draw:+id.at(-1)};
  if(id==='check'||id==='retry')return {...s,open:id==='check'};
  if(id==='redeal')return make();
  const i=+id.at(-1),j=s.hold;
  if(j===null)return {...s,hold:i};
  const labels=s.labels.slice();
  [labels[i],labels[j]]=[labels[j],labels[i]];
  return {...s,hold:null,labels};
 }
 board(root,make,view,act);
}
window.CatGames.register("2-19","换鱼筐标签",seafood);
window.CatGames.register("2-52","摸一只海鲜",seafood);

})();
