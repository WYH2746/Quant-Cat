(()=>{
'use strict';
const {range,shuffle,button,off,actions,note,board}=window.CatGames.parts["shell-games"];
function tickets(root,q,kit){
 const gold=q.key==='2-41',n=gold?36:24;
 const [a,b,one,two,unit]=gold?['你','摊主','金','银','分']:['阿橘','船长','蓝','白','对'];
 const initial=()=>({deck:shuffle(range(n).map(i=>i<(gold?18:14))),up:[],a:0,b:0});
 board(root,initial,s=>{
  const flipped=s.up.length%2;
  const faces=s.deck.map((blue,i)=>{
   const visible=s.up.includes(i);
   return button('ticket'+i,visible?blue?one:two:'✦','sgTicket '+(visible?blue?'sgBlue':'sgWhite':''),'aria-label="第 '+(i+1)+' 张，'+(visible?blue?one+'票':two+'票':'未翻')+'" '+off(visible));
  }).join('');
  const msg=s.up.length===n?(gold?'翻完了，双方各得 '+s.a+' 分，平局。':'翻完了，阿橘比船长多 '+(s.a-s.b)+' 对。'):flipped?'再翻一张。':s.msg||'任选两张船票。';
  return '<div class="sgLine"><span>'+kit.cat(0)+a+' '+s.a+' '+unit+'</span><span>'+b+' '+s.b+' '+unit+kit.cat(3)+'</span></div><div class="sgTickets '+(gold?'sgMetal':'')+'">'+faces+'</div>'+note(msg);
 },(s,id)=>{
  const i=+id.slice(6);if(s.up.includes(i))return;
  const t={...s,up:[...s.up,i]};
  if(t.up.length%2)return t;
  const x=s.deck[s.up.at(-1)],y=s.deck[i];
  if(x!==y)t.msg='一'+one+'一'+two+'，这对作废。';
  else if(x){t.a++;t.msg='两张'+one+'票，'+a+'得一'+unit+'。'}
  else{t.b++;t.msg='两张'+two+'票，'+b+'得一'+unit+'。'}
  return t;
 });
}
window.CatGames.register("2-5","翻船票",tickets);
window.CatGames.register("2-41","翻金银票",tickets);

})();
