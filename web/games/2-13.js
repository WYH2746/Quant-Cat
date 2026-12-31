(()=>{
'use strict';
const {button,off,labels,tide,canTravel,play}=window.CatGames.parts["routes-play"];
const dir=i=>['左边','右边'][i];
function gull(flip){
 return '<svg class="tripGull" aria-hidden="true" viewBox="0 0 48 40" style="transform:scaleX('+(flip?-1:1)+')"><path d="M16 32v5h4m8-5v5h4" fill="none" stroke="#ffb243" stroke-width="3"/><path d="M4 17L16 21Q18 2 29 3Q38 3 38 14L36 23Q36 33 22 34Q12 34 9 25Z" fill="#fff7e5" stroke="#182540" stroke-width="2"/><path d="M12 19Q29 14 29 25L23 28H13L2 22Z" fill="#abbcd9" stroke="#182540" stroke-width="1.5"/><path d="M36 12L46 16L36 18Z" fill="#fba732" stroke="#673833" stroke-width="1.5"/><circle cx="30" cy="11" r="2.6" fill="#142645"/><path fill="#ffafa3" d="M26 15h6v3h-6z"/></svg>';
}
function answer(leftHonest,asked){
 // True destination is right. A truthful bird reports its partner's lie.
 const honest=asked===0?leftHonest:!leftHonest;
 const partner=honest?0:1;
 return {honest,partner,reply:honest?partner:1-partner};
}
 function islands({state,id,person,controls,status}){
  const [asked,chosen]=state.route,responded=asked!=null,done=chosen!=null;
  const {honest,partner,reply}=answer(state.truth,asked);
  const birds=[0,1].map(i=>button('ask:'+i,gull(i)+(done?labels[i]+(answer(state.truth,i).honest?'说真话':'说假话'):asked===i?'“'+dir(reply)+'”':'问'+labels[i]),'tripBird',off(done)+' aria-pressed="'+(asked===i)+'"')).join('');
  const roads=[0,1].map(i=>button('road:'+i,done?(i?'港口':'断崖'):(i?'右路 →':'← 左路'),'tripRoad',off(done))).join('');
  const feedback=done?(chosen?'到港了！':'走到了断崖。')+labels[1-asked]+'会指'+dir(partner)+'，'+labels[asked]+(honest?'照实转述。':'把方向说反了。'):responded?labels[asked]+'说同伴会指'+dir(reply)+'。':'选一只海鸥，问它同伴会指哪边。';
  return '<div class="tripMap gullTrail">'+tide+
   '<svg class="tripFork" aria-hidden="true" viewBox="0 0 360 176" preserveAspectRatio="none"><path d="M-10 18L92 21L113 62L148 92H210L251 57L293 8H365V68L267 96L251 128L222 135L224 180H131L132 139L105 126L90 96L-10 79Z" fill="#3c866e" stroke="#246155" stroke-width="8"/><path stroke="#f3c481" stroke-width="21" fill="none" d="M180 176V111L56 44M180 111L304 44"/><path fill="#8ad398" d="M98 128h5v-7h4v11h-9zM241 92h5v-7h4v11h-9zM56 66h5v-7h4v11h-9z"/></svg>'+
   (responded?roads:'')+birds+person(done?(chosen?78:22):50,done?39:66)+'</div>'+status(feedback)+controls('',done?'再问一次':'重来');
 }
window.CatGames.register("2-13","问海鸥找港口",(root,q,kit)=>play(root,q,kit,islands));

})();
