(()=>{
'use strict';
const {clamp,round,fmt,gold,blue,mint,red,ink,button,reset,group,stat,tag,edit,register,delta}=window.CatGames.parts["math-play"];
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
})();
