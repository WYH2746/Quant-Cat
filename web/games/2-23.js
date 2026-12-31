(()=>{
'use strict';
const {names,bit,btn,group,pic,mount,mass,pressed,readout,signature,possible}=window.CatGames.parts["harbor-games"];
function mintStart(fake){
 return fake?{fake,counts:[1,2,3,4,5,6,7,8],bag:-1,grams:5,target:211}:
  {fake,counts:[1,3,9,27],weights:[10,10,10,10],target:425};
}
function mintMass(s){
 return mass(s.counts,s.fake?s.counts.map((_,i)=>i===s.bag?s.grams:6):s.weights);
}
function mintMove(s,a){
 if(s.fake){
  if(/^bag[0-7]$/.test(a)){
   const id=+a[3];
   return {...s,bag:s.bag===id?-1:id};
  }
  if(/^fake[57]$/.test(a)&&+a[4]!==s.grams)return {...s,grams:+a[4]};
 }else if(/^coin[0-3](9|10|11)$/.test(a)){
  const id=+a[4],g=+a.slice(5);
  if(s.weights[id]!==g){
   const weights=s.weights.slice();
   weights[id]=g;
   return {...s,weights};
  }
 }
 return s;
}
function satchel(n){
 return '<span class="hgSack">'+pic(48,45,
  '<path fill="#d1844c" stroke="#6b392e" stroke-width="2" d="M14 2L22 5L31 2L36 4L30 12Q46 21 44 35Q42 43 30 43H15Q3 41 4 31Q5 22 17 12Z"/>'+
  '<path fill="#ffce79" d="M18 12L16 5L22 7L30 5L27 12Q41 20 40 33Q36 40 18 39Q4 39 8 28Q10 19 18 12"/>'+
  '<path fill="#ef9560" d="M21 4L24 11L25 6Z"/><path stroke="#4c4061" stroke-width="4" stroke-linecap="round" d="M15 12H31"/>'+
  '<path stroke="#87ded2" stroke-width="2" d="M15 12H31"/>')+'<b>'+n+'</b></span>';
}
function mintDraw(s){
 const grams=mintMass(s),diff=grams-s.target;
 let panel;
 if(s.fake){
  const bags=s.counts.map((n,i)=>btn('bag'+i,satchel(n),'',false,
   pressed(s.bag===i)+' aria-label="第 '+n+' 袋取 '+n+' 枚，设为假币"')).join('');
  const weights=[5,7].map(g=>btn('fake'+g,'假币 '+g+' 克','',false,pressed(g===s.grams))).join('');
  panel='<div class="hgBags">'+bags+'</div>'+group(weights);
 }else{
  panel=s.counts.map((n,i)=>'<div class="hgBatch">'+satchel(i+1)+'<span>×'+n+' 枚</span>'+
   [9,10,11].map(g=>btn('coin'+i+g,g+' 克','',false,pressed(s.weights[i]===g)+
    ' aria-label="第 '+(i+1)+' 袋，每枚 '+g+' 克"')).join('')+'</div>').join('');
 }
 const note=s.fake&&s.bag<0?'现在全是真币':diff?'比题目'+(diff>0?'多 ':'少 ')+Math.abs(diff)+' 克':'和题目的重量相同！';
 return ['<div class="hgMint">'+panel+readout(grams,'目标 '+s.target+' 克')+'</div>',note,!diff];
}
function mint(root,q){
 mount(root,()=>mintStart(q.key==='2-23'),mintMove,mintDraw);
}

// Enumerate all 3^5 possible sets of unit weights. The coin puzzle tests
// a single draw from scratch. The shell puzzle retains the combinations
// consistent with every previous reading, choosing a worst case each time.
window.CatGames.register("2-23","试称船币",mint);
window.CatGames.register("2-29","试称硬币",mint);

})();
