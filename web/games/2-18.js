(()=>{
'use strict';
const {range,shuffle,svg,coin,button,pressed,off,actions,note,board}=window.CatGames.parts["shell-games"];
const fish=svg('<path d="M28 19l9-7v16l-9-7C19 32 8 27 3 20c5-8 16-12 25-1" fill="#136893"/><circle cx="12" cy="19" r="2.5" fill="#fff"/><path d="M20 15l-2-5 9 5" fill="#136893"/>');
function blind(root,q){
 const free=q.key==='2-59',n=free?60:40,heads=free?13:9,name=free?'正面':'鱼面';
 function initial(){
  return {coins:shuffle(range(n).map(i=>i<heads)),picked:[],flip:[false,false],lit:false,before:false};
 }
 function view(s){
  const len=s.picked.length,ready=free?len>0&&len<n:len===9;
  const face=(x,i)=>x!==(!s.before&&s.flip[+!s.picked.includes(i)]);
  const count=[0,0];
  const tiles=s.coins.map((x,i)=>{
   const selected=s.picked.includes(i),group=+!selected,front=s.lit&&face(x,i);
   if(front)count[group]++;
   const label='第 '+(i+1)+' 枚，'+(selected?'拿走':'留下')+(s.lit?front?'，'+name:'，背面':'');
   const picture=s.lit?(front?(free?coin:fish):'<i></i>'):'';
   return button('pick'+i,'<span>'+picture+'</span>','sgCoin '+(front?'sgFront':''),pressed(selected)+' aria-label="'+label+'" '+off(s.lit||!free&&!selected&&ready));
  }).join('');
  const opts=free&&!s.lit?actions(button('flip0',s.flip[0]?'✓ 翻拿走的':'翻拿走的','sgToggle',pressed(s.flip[0]))+button('flip1',s.flip[1]?'✓ 翻留下的':'翻留下的','sgToggle',pressed(s.flip[1]))):'';
  const controls=s.lit?button('before',s.before?'看翻后':'看原样')+button('again','同法再试','gameGo'):
   (free?'':button('draw','随手拿九枚'))+button('open',free?'开灯':'翻九枚，开灯','gameGo',off(!ready));
  const result=s.lit?note((s.before?'翻面前，':'现在，')+'两堆'+name+'朝上'+(count[0]===count[1]?'的都是 '+count[0]+' 枚。':'的分别有 '+count.join(' 和 ')+' 枚。')):'';
  const caption=i=>s.lit?' · '+name+' '+count[i]:' '+(i?n-len:len)+' 枚';
  return '<div class="sgLine"><strong>拿走'+caption(0)+'</strong><span>留下'+caption(1)+'</span></div>'+
   '<div class="sgBlind '+(s.lit?'sgLit':'')+'" style="--sgCols:'+(free?10:8)+'">'+tiles+'</div>'+opts+actions(controls)+result;
 }
 function act(s,id){
  if(id==='again')return {...s,coins:initial().coins,before:false};
  if(id==='before')return {...s,before:!s.before};
  if(id==='draw')return {...s,picked:shuffle(range(n)).slice(0,heads)};
  if(id==='open')return {...s,lit:true,flip:free?s.flip:[true,false]};
  if(id.startsWith('flip'))return {...s,flip:s.flip.map((x,i)=>i===+id.at(-1)?!x:x)};
  const i=+id.slice(4),pick=s.picked;
  if(pick.includes(i))return {...s,picked:pick.filter(j=>j!==i)};
  if(!free&&pick.length>=heads)return;
  return {...s,picked:pick.concat(i)};
 }
 board(root,initial,view,act);
}
window.CatGames.register("2-18","摸硬币",blind);
window.CatGames.register("2-59","盲分硬币",blind);

})();
