(()=>{
'use strict';
const {btn,pic,mount,pressed}=window.CatGames.parts["harbor-games"];
function pearlStart(round){
 return {layout:Array(15).fill(0),ids:Array.from({length:15},(_,i)=>i),
  pick:1,tries:0,round,result:null};
}
const panCount=(s,n)=>s.layout.filter(x=>x===n).length;
function pearlMove(s,a){
 if(s.ids.length===1)return s;
 if(/^pan[12]$/.test(a))return s.pick===+a[3]?s:{...s,pick:+a[3]};
 if(/^bead([0-9]|1[0-4])$/.test(a)){
  const i=+a.slice(4),layout=s.layout.slice();
  layout[i]=layout[i]===s.pick?0:s.pick;
  return {...s,layout,result:null};
 }
 if(a==='clear'&&s.layout.some(Boolean))return {...s,layout:Array(15).fill(0),result:null};
 if(a!=='weigh'||s.result!==null||!s.layout.some(Boolean))return s;
 const left=panCount(s,1),right=panCount(s,2),tries=s.tries+1;
 // An arbitrarily small excess is legal. With unequal counts, the
 // fuller pan can therefore win no matter which pearl is heavy.
 if(left!==right)return {...s,tries,result:left>right?1:2};
 const groups=[1,2,0].map(result=>({result,ids:s.ids.filter(id=>s.layout[id]===result)}));
 const most=Math.max(...groups.map(g=>g.ids.length));
 const tied=groups.filter(g=>g.ids.length===most);
 return {...s,tries,...tied[(s.round+s.tries)%tied.length]};
}
function scales(left,right,result){
 const angle=result===1?-7:result===2?7:0;
 function pan(x,n,color){
  const pile=Array.from({length:n},(_,i)=>{
   const row=i<6?0:i<11?1:2;
   const start=[0,6,11][row],width=Math.min(6-row,n-start);
   const cx=10*(i-start-(width-1)/2),cy=37-9*row;
   return '<circle cx="'+cx+'" cy="'+cy+'" r="4.8" fill="#bbdcef" stroke="#34648c"/>'+
    '<circle cx="'+(cx-1.3)+'" cy="'+(cy-1.5)+'" r="2.3" fill="#fff"/>';
  }).join('');
  return '<g transform="translate('+x+' 24)"><g class="hgPlatter">'+
   '<path d="M-41 41L0 0L41 41" stroke="#edc680" stroke-width="2" fill="none"/>'+
   '<circle r="4" fill="#ffd992" stroke="#9b4137" stroke-width="2"/>'+pile+
   '<path d="M-47 41H47L35 52H-35Z" fill="'+color+'" stroke="#0d2241" stroke-width="2"/>'+
   '<path d="M-45 43H45" stroke="#fff6db" stroke-width="2"/></g></g>';
 }
 return '<div class="hgScales" style="--hg-angle:'+angle+'deg">'+pic(320,94,
  '<path fill="#325477" d="M135 78L152 28H168L185 78Z"/>'+
  '<path fill="#427191" d="M129 81L141 70H179L191 81Z"/>'+
  '<path fill="#6191ac" d="M128 81H192V85H128Z"/>'+
  '<path fill="#fdcd7c" d="M157 12L160 3L163 12Z"/>'+
  '<g class="hgBeam"><path fill="#bd7542" d="M54 21H266V28H54Z"/>'+
  '<path fill="#ffe093" d="M54 21H266V24H54Z"/>'+pan(54,left,'#ffb971')+pan(266,right,'#64dec7')+'</g>'+
  '<circle cx="160" cy="24" r="10" fill="#e49851" stroke="#ffdf95" stroke-width="3"/>'+
  '<circle cx="160" cy="24" r="4" fill="#794337"/>')+'</div>';
}
function pearlDraw(s){
 const left=panCount(s,1),right=panCount(s,2),done=s.ids.length===1;
 const label=['盘外','左盘','右盘'];
 const pan=(i,n)=>btn('pan'+i,'放'+label[i]+' '+n,'hgPan hgSide'+i,done,
   ' aria-pressed="'+(s.pick===i)+'" aria-label="放到'+label[i]+'，已有'+n+'颗"');
 const controls='<div class="hgTrays">'+pan(1,left)+
  (s.result===null?btn('weigh','称一称','gameGo',!left&&!right):btn('clear','清空盘子','',done))+
  pan(2,right)+'</div>';
 const rack='<div class="hgRack">'+s.layout.map((side,i)=>{
  const known=!s.ids.includes(i),num=i+1;
  const text=num+' 号，在'+label[side]+(known?'，已排除':done?'，是重珠':'，可能是重珠');
  return btn('bead'+i,'<span>'+num+'</span>','hgBead hgSide'+side+
   (known?' hgOrdinary':done?' hgHeavy':''),done,' aria-label="'+text+'"');
 }).join('')+'</div>';
 const outcome=s.result===null?'':['平衡','左重','右重'][s.result];
 let note=s.tries?'已称 '+s.tries+' 次，剩 '+s.ids.length+' 颗待查':'模拟最坏情况';
 if(outcome){
  note='第 '+s.tries+' 次 · '+outcome+' · '+(done?s.ids[0]+1+' 号最重':left!==right?'两盘颗数不同，仍有 '+s.ids.length+' 颗待查':'剩 '+s.ids.length+' 颗');
 }
 return [scales(left,right,s.result)+(done?'':controls)+rack,note,done];
}
function pearls(root){
 mount(root,pearlStart,pearlMove,pearlDraw,a=>!a.startsWith('pan'));
}

// Only the keeper on the current bank can add or unlock their own lock.
window.CatGames.register("2-7","称珍珠",pearls);

})();
