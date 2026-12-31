(()=>{
'use strict';
const {names,bit,list,btn,group,pic,mount}=window.CatGames.parts["harbor-games"];
const boxStart=()=>({bank:0,locks:0,trips:0,open:false});
function boxMove(s,a){
 if(s.open)return s;
 if(a==='lock')return {...s,locks:s.locks^(1<<s.bank)};
 if(a==='send'&&s.locks)return {...s,bank:1-s.bank,trips:s.trips+1};
 if(a==='open'&&s.bank===1&&!s.locks)return {...s,open:true};
 return s;
}
function lockIcon(i){
 return '<span class="hgLock hgLock'+i+'">'+names[i]+'</span>';
}
function chest(root,q,kit){
 const sea=pic(340,119,`
  <path fill="#203d63" d="M0 0h340v119H0z"/><path fill="#2a5878" d="M0 47h340v36H0z"/>
  <g fill="#ffedb0"><circle cx="170" cy="26" r="16"/><path d="M85 11h3v3h-3zm45 22h3v3h-3zm106-9h3v3h-3zm34-12h3v3h-3zM14 33h3v3h-3z"/></g>
  <g fill="#a1d9ed"><path d="M80 33h11v-5h13v-6h13v6h7v5h8v4H80zm115-18h7v-5h11v5h11v4h-29z" opacity=".55"/>
   <path d="M106 9h2v9h-2zm-4 4h10v2h-10zm146 24h2v8h-2zm-3 3h8v2h-8z"/></g>
  <path fill="#123050" d="M0 43h57v7h19v7h20v5h18v4h121v-5h20v-5h10v-6h16v-6h59v41H0z"/>
  <path fill="#10637c" d="M0 66h340v53H0z"/><path stroke="#4595af" stroke-width="3" d="M0 67h340M78 78h28m97 18h34m-115 11h11m24-25h38m-90 13h11m122-16h11m9 25h30m-255 6h12"/>
  <path stroke="#f3d694" opacity=".8" stroke-width="3" d="M156 70h28m-17 6h19m-32 13h29m-22 11h23m-22 10h11"/>
  <g fill="#a86848" stroke="#16253e" stroke-width="3">
   <path d="M12 76h10v39H12zm41 0h10v29H53zm265 0h10v39h-10zm-41 0h10v29h-10z"/>
   <path d="M-2 74h73v13H-2zm344 0h-73v13h73z" fill="#e8ab6a"/>
  </g><path stroke="#fff1ad" stroke-width="3" d="M0 77h69m202 0h69"/>
 `);
 const ship=pic(84,52,`
  <g stroke="#231d3c" stroke-linejoin="round" stroke-width="2.4">
   <path d="M13 31V15h58v16" fill="#b96239"/><path d="M13 15V9q0-5 6-5h46q6 0 6 5v6z" fill="#f7a348"/>
   <path d="M19 5h5v27h-5zm41 0h5v27h-5z" fill="#ffdc6d"/>
   <path d="M1 30h82L72 45H12z" fill="#d35046"/>
  </g>
  <path stroke="#ffe0a1" stroke-width="3" d="M5 33h74M29 8h25"/>
  <path stroke="#81ddeb" stroke-width="3" d="M10 48h62"/>
 `);
 function draw(s,action){
  const here=names[s.bank],ready=s.bank&&!s.locks;
  const left=bit(s.locks,0),right=bit(s.locks,1);
  const bank=i=>'<div class="hgKeeper hgK'+i+(s.bank===i?' hgHere':'')+'">'+kit.cat(i)+'<strong>'+names[i]+'岸</strong></div>';
  const boat='<div class="hgBoat hgBoat'+s.bank+(action==='send'&&kit.motion()?' hgSail':'')+'">'+ship+'<div class="hgLocks">'+
    (s.open?'<span class="hgLetter">✉</span>':(left?lockIcon(0):'')+(right?lockIcon(1):''))+'</div></div>';
  const controls=s.open?'':group(
   btn('lock',here+(bit(s.locks,s.bank)?'取下锁':'挂上锁')),
   ready?btn('open','乙开箱','gameGo'):btn('send',s.bank?'寄回甲岸':'寄到乙岸','gameGo',!s.locks));
  return ['<div class="hgRiver">'+sea+bank(0)+bank(1)+boat+'</div>'+controls,
    s.open?'乙打开了箱子，共寄 '+s.trips+' 趟':s.trips+' 趟 · '+(s.locks?list(s.locks)+'的锁在箱上':'箱子没上锁'),s.open];
 }
 mount(root,boxStart,boxMove,draw);
}


// Work in minutes of single-ended burn, not physical length. Each quarter
// has a different fuel load. Reversing the flame uses the same local rate.
window.CatGames.register("2-14","寄箱子",chest);

})();
