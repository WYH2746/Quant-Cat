// Optional hands-on probability experiments. Each new question starts fresh.
(()=>{
'use strict';
const range=n=>Array.from({length:n},(_,i)=>i);
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){
 const b=a.slice();
 for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
 return b;
}
const sum=a=>a.reduce((x,y)=>x+y,0);
const gcd=(a,b)=>b?gcd(b,a%b):a;
function frac(a,b){
 const d=gcd(Math.abs(a),b);
 return d===b?String(a/b):a/d+'/'+b/d;
}
const fmt=n=>+n.toFixed(2);
const toggle=(a,i)=>a.includes(i)?a.filter(j=>j!==i):a.concat(i);
function combos(n,k,min=0){
 if(k===0)return [[]];
 return range(n-k+1-min).flatMap(j=>combos(n,k-1,j+min+1).map(xs=>[min+j,...xs]));
}
function settle(n,choices){
 const seats=Array(n).fill(null);
 let cat=0;
 for(const slot of choices){
  if(cat>=n||seats[slot]!==null)break;
  seats[slot]=cat++;
  while(cat<n&&seats[cat]===null){seats[cat]=cat;cat++}
 }
 return {seats,cat};
}
const inside=(x,start,span)=>(((x-start)%360)+360)%360<=span+1e-8;
const bestCover=(points,span)=>Math.max(...points.map(start=>points.filter(x=>inside(x,start,span)).length));
function ropeState(pairs){
 const parts=[0,0,1,1,2,2],used=new Set();
 let loops=0;
 for(const [a,b] of pairs){
  if(a===b||used.has(a)||used.has(b)||!Number.isInteger(a)||!Number.isInteger(b)||Math.min(a,b)<0||Math.max(a,b)>5)return null;
  used.add(a);used.add(b);
  const before=parts[b];
  if(parts[a]===before)loops++;
  else for(const i of range(6))if(parts[i]===before)parts[i]=parts[a];
 }
 return {used,loops};
}
function slices(a,b){
 const pieces=[Math.min(a,b),Math.abs(a-b),100-Math.max(a,b)];
 return {pieces,valid:Math.max(...pieces)<50};
}
function qualifications(n,k,skills){
 // A skill is represented by its qualified cats. A team misses it iff disjoint.
 const missing=team=>skills.some(ids=>team.every(i=>!ids.includes(i)));
 const small=combos(n,k-1),large=combos(n,k);
 return {uncovered:small.filter(team=>!missing(team)),failed:large.filter(missing),
  loads:range(n).map(i=>skills.filter(ids=>ids.includes(i)).length)};
}
function lampOdds(rule,p){
 const weights=[p*p,p*(1-p),p*(1-p),(1-p)**2];
 const prob=who=>sum(weights.map((w,i)=>rule[i]===who?w:0));
 const a=prob(1),b=prob(2);
 return a+b?a/(a+b):null;
}
function match(target,seq){
 for(let n=target.length;n>0;n--)if(seq.endsWith(target.slice(0,n)))return n;
 return 0;
}
function borders(s){return range(s.length).map(i=>i+1).filter(i=>s.startsWith(s.slice(-i)))}
function paint(tokens,from,to){
 if(from===to||tokens[from]==null||tokens[to]==null)return null;
 return tokens.map((v,i)=>i===from?tokens[to]:v);
}
function route(shifts,mode){
 const track=[mode==='tide'?2:0];
 for(const step of shifts)track.push(track.at(-1)+step);
 const hit=track.findIndex(y=>mode==='tide'?y===0:y<0);
 const reflected=hit<0?[]:track.map((v,i)=>
  mode==='tide'?(i<hit?-v:v):mode==='ice'?(i>hit?-2-v:v):(i<=hit?-v:v+2));
 return {track,hit,reflected};
}
function fillCounts(s){
 const east=s.filter(i=>i===0).length+1,west=2+s.length-east;
 let chances=1,a=1,b=1;
 for(const i of s){
  chances*=(i===0?a:b)/(a+b);
  if(i===0)a++;else b++;
 }
 return {east,west,chances};
}
function fillFuel(money,stock,price,trade,capacity=5,fee=1){
 if(!Number.isInteger(trade)||stock+trade<0||stock+trade>capacity)return null;
 const after=money-price*trade-(trade?fee:0);
 return after<0?null:{money:after,stock:stock+trade};
}
function splitMatch(state,amount,won){
 if(state.wins>=4||state.losses>=4||amount<0||amount>state.money)return null;
 return {money:state.money+(won?amount:-amount),wins:state.wins+Number(won),losses:state.losses+Number(!won)};
}
function pairRound(seeds,pairs){
 const both=pairs.flat(),ok=both.every(b=>seeds.includes(b))&&new Set(both).size===both.length;
 if(!ok||pairs.some(p=>p.length!==2))return null;
 return {waiting:seeds.filter(i=>!both.includes(i)),winners:pairs.map(p=>Math.min(...p))};
}
// Manual paths teach the transitions. Separate random trials measure frequencies
// without treating a player's hand-picked route as a random observation.
function trials(start,max,p,d,repeat=1000,rng=Math.random){
 let high=0,steps=0;
 for(let i=0;i<repeat;i++){
  let x=start;
  while(x>0&&x<max){x+=rng()<p/d?1:-1;steps++}
  high+=Number(x===max);
 }
 return {high,mean:fmt(steps/repeat)};
}
function lightMean(target,repeat=1000,rng=Math.random){
 const b=target.includes('绿')?'绿':'蓝';
 const transitions=range(target.length).map(i=>['红',b].map(c=>match(target,target.slice(0,i)+c)));
 let time=0;
 for(let i=0;i<repeat;i++){
  let k=0;
  while(k<target.length){k=transitions[k][rng()<.5?0:1];time++}
 }
 return fmt(time/repeat);
}
function netMarkers(points){
 // Move a crowded label radially, keeping its exact point on the rim marked.
 const used=[];
 return points.map(angle=>{
  const actual=circle(angle),radii=[75,54,92,34,14];
  const radius=radii.find(r=>{
   const [x,y]=circle(angle,r);
   return used.every(([a,b])=>Math.hypot(x-a,y-b)>18);
  })??75;
  const pos=circle(angle,radius);
  used.push(pos);
  return {pos,actual,radius};
 });
}
function halfChampions(boats){
 return [Math.min(...boats.slice(0,4)),Math.min(...boats.slice(4))];
}
function conditionedRed(n,rng=Math.random){
 // A uniformly ordered pair copies the second color to the first. Only a
 // mixed pair changes red count. Keep every run ending red, never the others.
 let allRed=0,firstThree=0;
 for(let i=0;i<n;i++){
  let red=2,first;
  while(red>0&&red<6){
   const p=red*(6-red)/30,x=rng();
   if(x<p)red++;
   else if(x<2*p)red--;
   first??=red;
  }
  if(red===6){allRed++;if(first===3)firstThree++}
 }
 return {allRed,firstThree};
}
function diceOutcome(a,b){return a+b===8?0:a+b===5?1:2}
function queueChance(place){
 let none=1;
 for(let i=0;i<place-1;i++)none*=(10-i)/10;
 return none*(place-1)/10;
}
function patternValid(id,arr){
 if(id==='4-30')return arr.length===9&&[0,3,6].every(i=>sum(arr.slice(i,i+3))===1);
 const count=i=>arr.filter(x=>x===i).length;
 if(id==='4-87')return arr.length===6&&count(0)===3&&count(1)===2&&count(2)===1;
 return arr.length===5&&count(0)===2;
}
function mirrorCrabs(xs){return xs.map(x=>100-x)}
if(typeof module!=='undefined'&&module.exports)module.exports={trials,lightMean,halfChampions,conditionedRed,diceOutcome,queueChance,patternValid,mirrorCrabs,settle,inside,bestCover,ropeState,slices,qualifications,lampOdds,match,borders,paint,route,fillCounts,fillFuel,splitMatch,combos,pairRound};
if(typeof window==='undefined'||!window.CatGames)return;

const colors=['#ff8d72','#80d2ff','#fbc465','#8eecce','#c3abf1','#f78eca'];
const svg=(body,box)=>'<svg viewBox="0 0 '+box+'" aria-hidden="true">'+body+'</svg>';
const boat=svg('<path fill="#e78856" d="M2 22H38L32 30H9Z"/><path fill="#fff8c8" d="M18 1V20H2Z"/><path fill="#65cbda" d="M21 6V20H35Z"/><path fill="#ffda86" d="M18 1h2v22h-2z"/>','40 32');
function buoy(c){
 return svg('<path d="M20 6V1" stroke="#f0d791" stroke-width="3"/><circle cx="20" cy="16" r="11" fill="'+c+'"/><path fill="white" d="M9 13H31V19H9Z"/><path fill="#143955" d="M4 24Q10 19 16 24T28 24Q33 19 39 24V32H4Z"/><path stroke="#76dedd" stroke-width="3" fill="none" d="M1 25Q7 21 13 25T25 25T39 25"/>','40 32');
}
const btn=(action,title,opts='')=>'<button type="button" data-pp-act="'+action+'" '+opts+'>'+title+'</button>';
const go=(act,label,disabled=false)=>btn(act,label,'class="gameGo"'+(disabled?' disabled':''));
const quiet=(act,label,disabled=false)=>btn(act,label,'class="gameQuiet"'+(disabled?' disabled':''));
const row=(...els)=>'<div class="gameActions">'+els.join('')+'</div>';
const grid=(n,items)=>'<div class="ppGrid" style="--pp-cols:'+n+'">'+items.join('')+'</div>';
const status=s=>'<div class="gameStatus" role="status">'+s+'</div>';
const undo=(n,text='撤销')=>quiet('undo',text,!n);
const again=(text='重来')=>quiet('reset',text);
const pressed=v=>'aria-pressed="'+Boolean(v)+'"';
const disabled=v=>v?' disabled':'';
function add(ids,title,init){
 for(const id of ids)window.CatGames.register(id,typeof title==='function'?title(id):title,(root,q,kit)=>{
  root.classList.add('ppGame');
  const game=init(id,kit,root);
  function update(){
   const active=document.activeElement,focused=root.contains(active)&&active.dataset.ppAct;
   root.innerHTML=game.view();
   if(focused)root.querySelector('[data-pp-act="'+focused+'"]:enabled')?.focus({preventScroll:true});
  }
  root.addEventListener('click',e=>{
   const b=e.target.closest('[data-pp-act]');
   if(!b||b.disabled||!root.contains(b))return;
   game.act(b.dataset.ppAct);update();
  });
  game.bind?.(update);
  update();
  return game.dispose;
 });
}
add(['4-4'],'上船选座',(_,kit)=>{
 const choices=[];
 return {
  view(){
   const {seats,cat}=settle(12,choices);
   const text=cat===12?(seats[11]===11?'12 号猫坐回了自己的座位。':'12 号座被 '+(seats[11]+1)+' 号猫占了。'):
    cat?(cat+1)+' 号猫的座位被占了，改坐哪里？':'第 1 只猫坐哪里？';
   return status(text)+grid(4,seats.map((occupant,i)=>
    btn(i,'<b>'+(i+1)+'</b>'+(occupant==null?'空座':kit.cat(occupant)+'<span>'+(occupant+1)+' 号猫</span>'),
     'class="ppSeat'+(occupant!=null?(i===occupant?' ppOK':' ppOff'):'')+'"'+disabled(occupant!=null))))+
    row(undo(choices.length),cat===12?'':go('random','抽签选座'),again());
  },
  act(a){
   if(a==='undo')choices.pop();
   else if(a==='reset')choices.length=0;
   else{
    const {seats}=settle(12,choices),empty=range(12).filter(i=>seats[i]==null);
    const seat=a==='random'?pick(empty):+a;
    if(empty.includes(seat))choices.push(seat);
   }
  }
 };
});
add(['4-12'],'鱼箱送到哪家店',()=>{
 let order=[];
 const found=new Set();
 return {
  view(){
   const delivered=order.length;
   const good=order.filter((box,i)=>box===i).length;
   return grid(4,range(4).map(i=>'<div class="ppShop '+(order[i]===i?'ppOff':order[i]!=null?'ppOK':'')+'">'+(i+1)+' 号店<b>'+(order[i]==null?'—':(order[i]+1)+' 号箱')+'</b></div>'))+
    status(delivered===4?(good?'送对了 '+good+' 箱。':'全部送错！已找到 '+found.size+' 种不同送法。'):'选一箱送给 '+(delivered+1)+' 号店。')+
    (delivered===4?'':grid(4,range(4).map(i=>btn(i,(i+1)+' 号箱',disabled(order.includes(i))))))+
    row(undo(delivered),delivered===4?'':go('random','随机送完'),again());
  },
  act(a){
   if(a==='undo')order.pop();
   else if(a==='reset')order=[];
   else if(a==='random')order.push(...shuffle(range(4).filter(i=>!order.includes(i))));
   else order.push(+a);
   if(order.length===4&&order.every((v,i)=>v!==i))found.add(order.join(''));
  }
 };
});
// The first tournament fixes the two halves before anyone competes.
// In the redraw tournament the next round can pair any two survivors.
add(['4-11'],'分半区抽签',()=>{
 const initial=[1,2,5,7,3,4,6,8];
 let boats=initial.slice(),picked=null,played=false,history=[];
 function change(next){
  history.push({boats,played});
  boats=next;played=false;picked=null;
 }
 return {
  view(){
   const [upper,lower]=halfChampions(boats);
   const halves=[boats.slice(0,4),boats.slice(4)].map((ids,h)=>
    '<div class="ppBracket"><b>'+(h?'下':'上')+'半区</b>'+grid(4,ids.map(i=>btn(i,boat+'<span>'+i+' 号</span>',
    'class="ppBoat'+(played&&i===(h?lower:upper)?' ppWinner':'')+'" '+pressed(i===picked))))+'</div>').join('');
   const prompt=picked?'要把 '+picked+' 号和哪艘船换位？':'1 号最强。点两艘船换位。';
   const result='决赛是 '+upper+' 号对 '+lower+' 号，'+(Math.max(upper,lower)===2?'最强两船会师。':'2 号在半区赛出局。');
   return halves+status(played?result:prompt)+row(undo(picked!==null||history.length),played?'':go('race','开赛'),quiet('draw','重抽签'));
  },
  act(a){
   if(a==='undo'){
    if(picked!==null)picked=null;
    else if(history.length)({boats,played}=history.pop());
   }else if(a==='race'){
    history.push({boats,played});picked=null;played=true;
   }else if(a==='draw')change(shuffle(initial));
   else if(picked===null)picked=+a;
   else if(picked===+a)picked=null;
   else change(boats.map(n=>n===picked?+a:n===+a?picked:n));
  }
 };
});
add(['4-56'],'淘汰赛抽签',()=>{
 let n=8,bracket=[],selected=null,history=[];
 function state(){
  let remaining=range(n),table=[],met=0;
  for(const pair of bracket){
   if(pair.includes(0)&&pair.includes(1))met=remaining.length;
   table.push(pair);
   const round=pairRound(remaining,table);
   if(!round.waiting.length){remaining=round.winners;table=[]}
  }
  return {...pairRound(remaining,table),met,remaining,table};
 }
 function push(pair){history.push(bracket.length);bracket.push(pair);selected=null}
 function reset(){bracket=[];selected=null;history=[]}
 return {
  view(){
   const {waiting,met,remaining,table}=state();
   const done=remaining.length===1;
   const label=done?'1 号船夺冠':remaining.length===2?'决赛':remaining.length+' 强';
   const report=met?(met===2?'最强两船在决赛相遇。':'最强两船在 '+met+' 强赛就碰面了。'):'按实力编号，点两艘船配对。';
   return row('<b>'+label+'</b>',quiet('size','改为 '+(n===8?16:8)+' 艘'))+
   (!done?grid(Math.min(4,remaining.length),remaining.map(i=>btn(i,boat+(i+1)+' 号','class="ppBoat" '+pressed(selected===i)+disabled(!waiting.includes(i))))):boat.replace('<svg','<svg class="ppTrophy"'))+
   (table.length?'<div class="ppPairs">'+table.map(([a,b])=>'<span>'+(a+1)+' 对 '+(b+1)+'</span>').join('')+'</div>':'')+
   status(report)+row(undo(history.length||selected!==null),go('random',done?'再赛一轮':'抽签配对'),done?'':again());
  },
  act(a){
   if(a==='reset'||a==='size'){if(a==='size')n=n===8?16:8;reset();return}
   if(a==='undo'){
    if(selected!==null)selected=null;
    else if(history.length)bracket.length=history.pop();
    return;
   }
   const {remaining,waiting}=state();
   if(a==='random'){
    if(remaining.length===1){reset();return}
    const pool=shuffle(waiting);
    while(pool.length)push(pool.splice(0,2));
    return;
   }
   if(selected===null)selected=+a;
   else if(selected===+a)selected=null;
   else push([selected,+a]);
  }
 };
});
add(['4-10','4-55'],'给猫分配技能',(id,kit)=>{
 const n=id==='4-10'?5:7,k=n===5?3:4;
 let skills=[],learn=[],inspect=false;
 const cats=g=>g.map(i=>i+1).join('、')+' 号';
 return {
  view(){
   const {uncovered,failed,loads}=qualifications(n,k,skills);
   const duplicate=skills.some(s=>s.join()===learn.join());
   let msg=failed.length?cats(failed[0])+'搭班缺技能。':uncovered.length?cats(uncovered[0])+'搭班能做完全部活。':'两条要求都满足了！';
   if(!skills.length)msg='点选学这项技能的猫。';
   if(duplicate)msg='这组猫已经一起学过一项技能。';
   return grid(n===7?4:5,range(n).map(i=>btn(i,kit.cat(i)+'<span>'+(i+1)+' 号</span><b>'+loads[i]+' 项</b>','class="ppPupil" '+pressed(learn.includes(i)))))+
    status(msg)+row(undo(skills.length||learn.length),go('teach','教一项',!learn.length||duplicate),again())+
    (skills.length?row(quiet('inspect','已分配 '+skills.length+' 项 '+(inspect?'▴':'▾'))):'')+
    (inspect?'<div class="ppRoster">'+skills.map((s,i)=>btn('remove'+i,cats(s)+'　×','aria-label="删除技能 '+(i+1)+'，'+cats(s)+'"')).join('')+'</div>':'');
  },
  act(a){
   if(a==='reset'){skills=[];learn=[];inspect=false}
   else if(a==='undo'){if(learn.length)learn=[];else skills.pop()}
   else if(a==='inspect')inspect=!inspect;
   else if(a==='teach'){skills.push(learn);learn=[]}
   else if(a.startsWith('remove'))skills.splice(+a.slice(6),1);
   else learn=toggle(learn,+a).sort((a,b)=>a-b);
  }
 };
});
function circle(deg,r=75){
 const rad=deg*Math.PI/180;
 return [100+r*Math.sin(rad),100-r*Math.cos(rad)];
}
add(['4-5','4-52'],'转网捕鱼',(id,kit,root)=>{
 const flexible=id==='4-52';
 let n=4,span=180,points=[30,88,174,200],start=300,placed=false,drag=false;
 function scene(){
  const from=circle(start,88),to=circle(start+span,88);
  const net='<path d="M100 100L'+from+' A88 88 0 0 1 '+to+'Z" fill="#66e9bc44" stroke="#91ffd4" stroke-width="2"/>';
  return '<circle cx="100" cy="100" r="91" fill="#184968"/><circle cx="100" cy="100" r="75" stroke="#5792b0" stroke-width="2" fill="none"/>'+net+
   '<path d="M100 100L'+from+'" stroke="#ffdc75" stroke-width="4"/>'+
   netMarkers(points).map(({pos:[x,y],actual:[u,v],radius},i)=>{
    const deg=points[i];
    const stem=radius===75?'':'<path d="M'+u+' '+v+'L'+x+' '+y+'" stroke="#f7db8d"/><circle fill="#fff" cx="'+u+'" cy="'+v+'" r="3"/>';
    return stem+'<g transform="translate('+x+' '+y+')"><circle r="9" fill="'+(inside(deg,start,span)?'#92ffd5':'#ffb491')+'" stroke="#163551" stroke-width="2"/><text y="4" text-anchor="middle" font-size="12" fill="#182744">'+(i+1)+'</text></g>';
   }).join('')+
   '<text text-anchor="middle" font-size="17" font-weight="700" x="100" y="107" fill="#ffecae" stroke="#15405b" stroke-width="5" paint-order="stroke">'+points.filter(d=>inside(d,start,span)).length+' / '+n+'</text>';
 }
 function info(){
  if(!placed)return '拖动网，或点浮标对齐网边。';
  const count=points.filter(d=>inside(d,start,span)).length;
  if(count===n)return '一网全收！';
  const best=bestCover(points,span);
  return best<n&&count===best?'这组浮标最多只能罩住 '+best+' 枚。':'还有 '+(n-count)+' 枚在网外。';
 }
 function rotate(value){start=value>=0&&value<360?value:((value%360)+360)%360;placed=true}
 function fresh(){points=range(n).map(()=>Math.random()*360).sort((a,b)=>a-b);start=300;placed=false}
 return {
  view(){
   return (flexible?row(quiet('count',n+' 枚浮标 ↻'),quiet('span',frac(span,360)+' 圈 ↻')):'')+
   '<div class="ppNet" role="slider" tabindex="0" aria-label="顺时针转网" aria-valuemin="0" aria-valuemax="360" aria-valuenow="'+Math.round(start)+'">'+svg(scene(),'200 200')+'</div>'+
   status(info())+row(quiet('prev','↶ 退一枚'),go('random','重新撒标'),quiet('next','进一枚 ↷'));
  },
  act(a){
   if(a==='count')n=n===6?2:n+1;
   if(a==='span')span=span===180?120:span===120?90:180;
   if(a==='prev'||a==='next'){
    const sign=a==='prev'?-1:1;
    const delta=x=>{const d=((x-start)*sign+360)%360;return Math.min(d,360-d)<1e-7?360:d};
    rotate(points.reduce((best,x)=>delta(x)<delta(best)?x:best));
   }else if(a==='span')placed=false;
   else fresh();
  },
  bind(){
   const move=e=>{
    const zone=root.querySelector('.ppNet');
    if(!zone)return;
    const rect=zone.getBoundingClientRect(),x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
    if(x*x+y*y<80)return;
    const deg=(Math.atan2(x,-y)*180/Math.PI+360)%360;
    const gap=d=>Math.abs((deg-d+540)%360-180);
    const near=points.reduce((a,b)=>gap(a)<gap(b)?a:b);
    rotate(gap(near)<6?near:deg);
    zone.querySelector('svg').innerHTML=scene();
    zone.setAttribute('aria-valuenow',Math.round(start));
    root.querySelector('.gameStatus').textContent=info();kit.explore();
   };
   root.onpointerdown=e=>{
    const zone=e.target.closest('.ppNet');
    if(zone&&e.button===0){zone.setPointerCapture(e.pointerId);drag=e.pointerId;move(e)}
   };
   root.onpointermove=e=>{if(e.pointerId===drag)move(e)};
   root.onpointerup=root.onpointercancel=()=>{drag=false};
   root.onkeydown=e=>{
    if(!e.target.matches('.ppNet')||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();kit.explore();root.querySelector('[data-pp-act="'+(e.key==='ArrowLeft'?'prev':'next')+'"]').click();
    root.querySelector('.ppNet').focus({preventScroll:true});
   };
  }
 };
});
add(['4-40'],'打绳结',()=>{
 let pairs=[],selected=null;
 const point=i=>[i%2?246:34,28+Math.floor(i/2)*53];
 return {
  view(){
   const {used,loops}=ropeState(pairs);
   const ropes=range(3).map(i=>'<path d="M34 '+point(i*2)[1]+'q106 22 212 0" stroke="'+colors[i]+'" stroke-width="6" fill="none"/>').join('');
   const knots=pairs.map(([a,b],i)=>{
    const [x,y]=point(a),[u,v]=point(b);
    const cx=x===u?(x===34?79:201):140,cy=y===v?y-34:(y+v)/2;
    return '<path d="M'+x+' '+y+' Q'+cx+' '+cy+' '+u+' '+v+'" stroke="#ffeec4" stroke-dasharray="6 3" fill="none" stroke-width="3"/>';
   }).join('');
   return '<div class="ppRopes">'+svg(ropes+knots,'280 162')+range(6).map(i=>btn(i,'ABCDEF'[i],'style="left:'+point(i)[0]/2.8+'%;top:'+point(i)[1]/1.62+'%;--rope:'+colors[i>>1]+'" '+pressed(selected===i)+disabled(used.has(i)))).join('')+'</div>'+
    status((pairs.length?'已打 '+pairs.length+' 个结，围成 '+loops+' 个环。':'点两个绳头，把它们系在一起。'))+
    row(undo(pairs.length||selected!==null),go('random','随机打结',pairs.length===3),again());
  },
  act(a){
   if(a==='undo'){if(selected!==null)selected=null;else pairs.pop()}
   else if(a==='reset'){pairs=[];selected=null}
   else if(a==='random'){
    const {used}=ropeState(pairs),pool=shuffle(range(6).filter(i=>!used.has(i)&&i!==selected));
    pairs.push([selected??pool.pop(),pool.pop()]);selected=null;
   }else if(selected===null)selected=+a;
   else {if(selected!==+a)pairs.push([selected,+a]);selected=null}
  }
 };
});
add(['4-35','4-36'],'移动两个位置',(id,kit,root)=>{
 const rope=id==='4-36',max=rope?100:30;
 let a=rope?20:5,b=rope?65:21;
 function diagram(){
  if(!rope){
   const meet=Math.abs(a-b)<=10;
   const band='<path d="M0 80L80 0H240V160L160 240H0Z" fill="#328b87"/>';
   return svg('<path fill="#704456" d="M0 0H240V240H0z"/>'+band+
    '<path d="M0 80L80 0M240 160L160 240" stroke="#99e3c0" stroke-width="3"/>'+
    '<path d="M0 '+(240-b*8)+'H'+a*8+'V240" fill="none" stroke="#fbd785" stroke-width="2" stroke-dasharray="5"/>'+
    '<g font-size="20" font-weight="bold" fill="#fff"><text x="6" y="21">小白 ↑</text><text x="166" y="232">阿橘 →</text></g>'+
    '<circle r="8" fill="#ffdb8d" stroke="#183258" stroke-width="3" cx="'+a*8+'" cy="'+(240-b*8)+'"/>','240 240')+
    '<b>'+(meet?'碰面了，先到的等了 '+Math.abs(a-b)+' 分钟。':'错过了，两猫相差 '+Math.abs(a-b)+' 分钟。')+'</b>';
  }
  const {pieces,valid}=slices(a,b),base=Math.max(...pieces),i=pieces.indexOf(base),left=pieces[(i+1)%3],right=pieces[(i+2)%3];
  const side=(j,x,y,u,v)=>'<path stroke="'+colors[j]+'" d="M'+x+' '+y+' L'+u+' '+v+'" stroke-width="5" stroke-linecap="round"/>';
  const span=184/base,start=28;
  let lines=side(i,start,91,start+184,91);
  if(valid){
   const x=(left*left+base*base-right*right)/(2*base),y=Math.sqrt(Math.max(0,left*left-x*x));
   const scale=Math.min(span,78/y),lo=120-base*scale/2,hi=240-lo;
   lines=side(i,lo,91,hi,91)+side((i+1)%3,lo,91,lo+x*scale,91-y*scale)+side((i+2)%3,hi,91,lo+x*scale,91-y*scale);
  }else lines+=side((i+1)%3,start,75,start+left*span,75)+side((i+2)%3,start+184,75,start+184-right*span,75);
  let x=10;
  const rod=pieces.map((v,j)=>{const from=x;x+=2.2*v;return side(j,from,121,x,121)+'<text x="'+((from+x)/2)+'" y="143" font-size="14" text-anchor="middle" fill="'+colors[j]+'">'+(v>=9?v:'')+'</text>'}).join('');
  const cuts=[a,b].map(n=>'<circle cx="'+(10+2.2*n)+'" cy="121" r="6" stroke="#14304e" stroke-width="2" fill="#fff2bc"/>').join('');
  return svg(lines+rod+cuts,'240 148')+'<b>三段长 '+pieces.join('、')+'。'+(valid?'可以合拢。':base===50?'只能拉成直线。':'最长的一段太长了。')+'</b>';
 }
 const field=(key,name,v)=>'<label><span>'+name+'</span><input data-pp-cut="'+key+'" aria-label="'+name+'" type="range" min="0" max="'+max+'" value="'+v+'"><output>'+format(v)+'</output></label>';
 function format(v){return rope?v:'12:'+String(v).padStart(2,'0')}
 return {
  view(){
   return '<div class="ppGeo'+(rope?' ppCord':'')+'">'+diagram()+'</div><div class="ppSliders">'+field('a',rope?'第一刀':'阿橘',a)+field('b',rope?'第二刀':'小白',b)+'</div>'+
    row(quiet('fresh',rope?'换两个切点':'换个到达时间'));
  },
  act(){a=Math.floor(Math.random()*(max+1));b=Math.floor(Math.random()*(max+1))},
  bind(){
   const draw=()=>{
    const box=document.createElement('div');box.innerHTML=diagram();
    root.querySelector('.ppGeo svg').replaceChildren(...box.querySelector('svg').childNodes);
    root.querySelector('.ppGeo b').textContent=box.querySelector('b').textContent;
   };
   root.oninput=e=>{
    if(e.target.dataset.ppCut==='a')a=Number(e.target.value);else b=Number(e.target.value);
    e.target.nextElementSibling.textContent=format(+e.target.value);
    draw();
   };
   let held=null;
   function move(e){
    const svg=root.querySelector('.ppGeo svg'),r=svg.getBoundingClientRect();
    const x=(e.clientX-r.left)*240/r.width,y=(e.clientY-r.top)*(rope?148:240)/r.height;
    const value=v=>Math.min(max,Math.max(0,Math.round(v)));
    if(rope){
     const pos=value((x-10)/2.2);
     if(!held){
      if(y<95)return;
      const delta=Math.abs(pos-a)-Math.abs(pos-b);
      held=delta===0?(pos<a?'a':'b'):delta<0?'a':'b';
     }
     if(held==='a')a=pos;else b=pos;
    }else{
     held='both';a=value(x/8);b=value(30-y/8);
    }
    for(const input of root.querySelectorAll('[data-pp-cut]')){
     input.value=input.dataset.ppCut==='a'?a:b;
     input.nextElementSibling.textContent=format(+input.value);
    }
    draw();kit.explore();
   }
   root.onpointerdown=e=>{
    const board=e.target.closest('.ppGeo svg');
    if(!board||e.button!==0)return;
    board.setPointerCapture(e.pointerId);move(e);
   };
   root.onpointermove=e=>{if(held&&e.target.closest('.ppGeo svg')?.hasPointerCapture(e.pointerId))move(e)};
   root.onpointerup=root.onpointercancel=()=>{held=null};
  }
 };
});
add(['4-19'],'设定放行规则',()=>{
 const rule=[0,0,0,0],cases=['红红','红蓝','蓝红','蓝蓝'];
 let fraction=1;
 return {
  view(){
   const prob=lampOdds(rule,fraction/4),fair=rule[0]===0&&rule[3]===0&&rule[1]!==rule[2]&&rule[1]*rule[2]===2;
   return status('点每组灯光，改派甲、乙或重来。')+
    grid(4,cases.map((s,i)=>btn(i,'<span>'+s+'</span><b>'+['重来','甲','乙'][rule[i]]+'</b>','class="ppRule" '+pressed(rule[i]!==0))))+
    row(...[1,2,3].map(p=>btn('p'+p,'红 '+p*25+'%',pressed(fraction===p))))+
    status(prob===null?'没有船能靠岸。':'甲先走 '+fmt(100*prob)+'%，乙先走 '+fmt(100*(1-prob))+'%。'+(fair?'换任何比例都公平。':prob===.5?'换个红灯概率再试。':''))+
    row(again());
  },
  act(a){
   if(a==='reset'){rule.fill(0);fraction=1}
   else if(a[0]==='p')fraction=+a[1];
   else rule[+a]=(rule[+a]+1)%3;
  }
 };
});
add(['4-71','4-72'],'安排断货日',id=>{
 const init=()=>[[1,2],[0,2,4,6,8]];
 let days=init(),chosen=null;
 return {
  view(){
   const both=days[0].filter(i=>days[1].includes(i)).length;
   return status(chosen?'选同一行的另一天，交换库存状态。':'点同一行的两天，交换断货日。')+
    days.map((set,r)=>'<div class="ppShopLabel">'+(r?'鱼':'冰')+'铺断货 '+set.length+' 天</div>'+grid(5,range(10).map(i=>btn(r+'-'+i,(i+1)+' 日',
     'class="ppDay '+(set.includes(i)?'ppOff':'')+'" aria-label="'+(i+1)+' 日'+(set.includes(i)?'断货':'有货')+'" '+pressed(chosen?.[0]===r&&chosen[1]===i))))).join('')+
    status('重叠 '+both+' 天，'+(id==='4-71'?'至少一家断货 '+(7-both)+' 天。':'相关系数为 '+fmt((both-1)/2)+'。'))+row(again());
  },
  act(a){
   if(a==='reset'){days=init();chosen=null;return}
   const [r,i]=a.split('-').map(Number);
   if(!chosen||chosen[0]!==r){chosen=[r,i];return}
   const from=chosen[1];
   if(days[r].includes(from)!==days[r].includes(i))days[r]=toggle(toggle(days[r],from),i);
   chosen=null;
  }
 };
});
add(['4-32','4-65'],'海鸥选船',id=>{
 const max=id==='4-32'?6:80;
 let path=[];
 const random=()=>{const {east,west}=fillCounts(path);path.push(Math.random()<east/(east+west)?0:1)};
 return {
  view(){
   const {east,west,chances}=fillCounts(path),n=east+west,done=n===max;
   const progress=n<=12?'这串顺序的概率是 '+frac(1,Math.round(1/chances))+'。':'已有 '+n+' 只，下一只按两船的比例落脚。';
   const result=max===6?'有 '+combos(4,east-1).length+' 种顺序能这样分，每种概率是 '+frac(1,Math.round(1/chances))+'。':'78 只新海鸥里，有 '+(east-1)+' 只落在东船。';
   return grid(2,[east,west].map((v,i)=>btn(i,boat+'<b>'+(i?'西':'东')+'船 '+v+' 只</b>'+(done?'':'下一只 '+frac(v,n)),'class="ppGull"'+disabled(done))))+
   (path.length?'<div class="ppTrail">'+(path.length>10?'… ':'')+path.slice(-10).map(i=>i?'西':'东').join(' ')+'</div>':'')+
   status(n===2?'点船安排下一只海鸥落脚。':done?result:progress)+
   row(undo(path.length),done?'':go('random','随机落脚'),max===80&&!done?quiet('fast','补到 80 只'):'',again());
  },
  act(a){
   if(a==='undo')path.pop();
   else if(a==='reset')path=[];
   else if(a==='random')random();
   else if(a==='fast'){while(path.length+2<max)random()}
   else path.push(+a);
  }
 };
});
add(['5-9','5-37','5-38'],'浮标换色',id=>{
 const fixedRed=id==='5-38';
 let n=fixedRed?6:id==='5-37'?5:3,selected=null,history=[],sample=null;
 const initial=()=>fixedRed?[0,0,1,1,1,1]:range(n);
 const get=()=>history.at(-1)||initial();
 const apply=(from,to)=>{history.push(paint(get(),from,to));selected=null};
 const roll=()=>{
  const first=selected??pick(range(n)),second=pick(range(n).filter(i=>i!==first));
  apply(first,second);
 };
 const names=['红','蓝','黄','绿','紫','粉'];
 const reds=xs=>xs.filter(v=>v===0).length;
 return {
  view(){
   const items=get(),k=new Set(items).size,done=k===1;
   const label=fixedRed?'红色 '+reds(items)+' 枚':'剩 '+k+' 种颜色';
   const end=!done?'':!fixedRed?'全部变成'+names[items[0]]+'色了！':
    items[0]!==0?'最后没有全红，这局不计入。':'最后全红，第一轮后有 '+reds(history[0])+' 枚红色浮标。';
   const prompt=selected===null?'先选一枚要改色的浮标。':(selected+1)+' 号要变成哪一枚的颜色？';
   return row('<b>第 '+history.length+' 轮　'+label+'</b>',id==='5-37'?quiet('size','换成 '+(n===6?2:n+1)+' 枚'):'')+
    grid(n===6?3:n,items.map((v,i)=>btn(i,buoy(colors[v])+'<span>'+(i+1)+' 号</span>','class="ppPupil" aria-label="'+(i+1)+' 号，'+names[v]+'色" '+pressed(i===selected)+disabled(done))))+
    status(done?end:prompt)+
    row(undo(history.length||selected!==null),done?'':go('random','随机一轮'),done?'':quiet('fast','跑到同色'),again())+
    (fixedRed?row(quiet('count','随机试 3,000 局')):'')+
    (sample?status('有 '+sample.allRed+' 局最后全红，其中 '+sample.firstThree+' 局在首轮后有 3 枚红标。'):'');
  },
  act(a){
   if(a==='reset'||a==='size'){if(a==='size')n=n===6?2:n+1;selected=null;history=[];sample=null}
   else if(a==='undo'){if(selected!==null)selected=null;else history.pop()}
   else if(a==='random')roll();
   else if(a==='count')sample=conditionedRed(3000);
   else if(a==='fast'){for(let i=0;i<1500&&new Set(get()).size>1;i++)roll()}
   else if(selected===null)selected=+a;
   else if(selected===+a)selected=null;
   else apply(selected,+a);
  }
 };
});
add(['4-26','5-5','5-6','5-14','5-15','5-34','5-43','5-44'],'接灯语',id=>{
 let target={'4-26':'红蓝','5-5':'红蓝红','5-6':'红蓝蓝','5-14':'绿绿绿绿','5-15':'红蓝红蓝','5-34':'蓝蓝蓝','5-43':'绿绿绿','5-44':'红红蓝蓝蓝红红'}[id];
 let seq='',mean=null;
 const duel=id==='4-26',second=target.includes('绿')?'绿':'蓝';
 const dot=(c,i,lit)=>'<span class="'+(lit?'ppLit':'')+'" style="--lamp:'+({红:'#ff8d80',绿:'#79e1b5',蓝:'#8fc6ff'}[c])+'">'+c+'</span>';
 const lights=(s,fn)=>'<div class="ppLights">'+Array.from(s,(c,i)=>dot(c,i,fn(i))).join('')+'</div>';
 return {
  view(){
   const matched=match(target,seq),done=matched===target.length;
   const title=duel?(seq.length%2?'小白':'阿橘')+'按键':'目标';
   const extra=id==='5-34'?quiet('swap','改等'+(target==='蓝蓝蓝'?'红蓝蓝':'蓝蓝蓝')):id==='5-43'?quiet('swap','改等 '+(target.length===7?2:target.length+1)+' 次'):'';
   const hint=done?(duel?(seq.length%2?'阿橘':'小白')+'赢了！':id==='5-44'?'共闪 '+seq.length+' 次。末尾和开头相同的长度有 '+borders(target).join('、')+'。':'等到了，共闪 '+seq.length+' 次。'):
    seq.length?'已闪 '+seq.length+' 次，末尾能接上 '+matched+' 盏。':'自己选下一盏灯的颜色。';
   return row('<b>'+(done?'目标':title)+'</b>',lights(target,i=>i<matched))+
    (seq.length?lights(seq.slice(-8),i=>i>=Math.min(seq.length,8)-matched):'')+
    status(hint)+(done?'':row(btn('红','红灯'),btn(second,second+'灯'),go('random',duel?'随机闪':'随机到命中')))+
    row(undo(seq.length),extra,done&&!duel?quiet('sample','试千局'):'',again())+
    (mean===null?'':status('随机试 1,000 局，平均闪 '+mean+' 次。'));
  },
  act(a){
   if(a==='sample'){mean=lightMean(target);return}
   mean=null;
   if(a==='reset')seq='';
   else if(a==='swap'){
    target=id==='5-34'?(target==='蓝蓝蓝'?'红蓝蓝':'蓝蓝蓝'):'绿'.repeat(target.length===7?2:target.length+1);seq='';
   }else if(a==='undo')seq=seq.slice(0,-1);
   else if(a==='random'){
    do{seq+=pick(['红',second])}while(!duel&&!seq.endsWith(target)&&seq.length<100000);
   }else seq+=a;
  }
 };
});
add(['5-4','5-33'],'先到先赢',id=>{
 const fish=id==='5-4',labels=fish?['金鱼','银鱼','铜鱼']:['和为 8','和为 5','其他'];
 let turns=[];
 const picture=i=>svg('<path d="M15 13L3 6V26L15 20Q28 30 39 16Q31 3 15 13Z" fill="'+['#ffd471','#d5e1ed','#d18d60'][i]+'"/><circle cx="31" cy="14" r="2" fill="#14284a"/>','40 32');
 return {
  view(){
   const a=turns.at(-1)?.kind===0,b=turns.length>=2&&turns.slice(-2).every(x=>x.kind===1),done=a||b;
   const hint=a?'阿橘赢了！':b?'小白赢了！':turns.at(-1)?.kind===1?'再出一次「'+labels[1]+'」，小白就赢了。':fish?'点一种鱼，试试接下来谁会赢。':'横竖各是一枚骰子，点格子选点数。';
   const fishGrid=grid(3,labels.map((s,i)=>btn(i,picture(i)+s+'<b>'+['1/4','1/2','1/4'][i]+'</b>','class="ppFish"'+disabled(done))));
   const diceGrid='<div class="ppDice"><span>＋</span><b>1</b><b>2</b><b>3</b><b>4</b>'+range(4).map(j=>
    '<b>'+(j+1)+'</b>'+range(4).map(i=>btn((i+1)+'-'+(j+1),i+j+2,
     'aria-label="'+(i+1)+' 加 '+(j+1)+' 等于 '+(i+j+2)+'" class="ppSum'+diceOutcome(i+1,j+1)+'"'+disabled(done))).join('')).join('')+'</div>';
   return (turns.length?'<div class="ppTrail">'+turns.slice(-4).map(i=>'<span class="ppEvent">'+i.name+'</span>').join(' · ')+'</div>':'')+
    (fish?fishGrid:diceGrid)+status(hint)+row(undo(turns.length),done?'':go('random',fish?'随机开箱':'掷骰子'),again());
  },
  act(a){
   if(a==='reset')turns=[];
   else if(a==='undo')turns.pop();
   else if(fish){
    const kind=a==='random'?pick([0,1,1,2]):+a;
    turns.push({kind,name:labels[kind]});
   }else{
    const [i,j]=a==='random'?[pick([1,2,3,4]),pick([1,2,3,4])]:a.split('-').map(Number);
    turns.push({kind:diceOutcome(i,j),name:i+'＋'+j+'＝'+(i+j)});
   }
  }
 };
});
function linePlot(track,mirror){
 const all=[...track,...mirror],low=Math.min(0,...all),high=Math.max(1,...all);
 const pt=(v,i)=>(14+i*236/(track.length-1||1))+','+(90-76*(v-low)/(high-low));
 const line=(a,style)=>'<polyline points="'+a.map(pt).join(' ')+'" fill="none" stroke-width="3" '+style+'/>'+a.map((v,i)=>'<circle cx="'+pt(v,i).split(',')[0]+'" cy="'+pt(v,i).split(',')[1]+'" r="3" fill="#ffedb4"/>').join('');
 return svg('<path d="M8 '+pt(0,0).split(',')[1]+'H258" stroke="#809dc5" stroke-dasharray="4"/>'+line(track,'stroke="#7fd6ef"')+(mirror.length?line(mirror,'stroke="#ffbc77" stroke-dasharray="5 4"'):'')+
  '<text fill="#bbe6f8" font-size="12" x="2" y="12">'+high+'</text><text fill="#bbe6f8" font-size="12" x="2" y="103">'+low+'</text>','264 106');
}
add(['5-13','5-41','5-42'],'排队与翻转',id=>{
 const mode=id==='5-13'?'ticket':id==='5-41'?'ice':'tide';
 const labels={ticket:['1 币','2 币'],ice:['送冰','取冰'],tide:['上升','下降']}[mode];
 let n=4,seq=[],mirror=false;
 function counts(){return [1,-1].map(d=>n-seq.filter(v=>v===d).length)}
 return {
  view(){
   const {track,hit,reflected}=route(seq,mode),done=seq.length===2*n;
   const event={ticket:'无法找零',ice:'没有冰可取',tide:'碰到 0'}[mode];
   const report=hit>0?'第 '+hit+' 步首次'+event+'。':done?(mode==='tide'?'没碰到 0。':'全部顺利通过。'):'已排 '+seq.length+' 步。';
   const note=mode==='tide'?'从 −2 出发，也走到 2。':mode==='ice'?'首次缺冰之后翻转，终点是 −2。':'翻到第一次缺钱为止，正号比负号多两个。';
   return '<div class="ppPath">'+linePlot(track,mirror?reflected:[])+'</div>'+
    (seq.length?'<div class="ppTrail">'+(mirror?reflected.slice(1).map((x,i)=>x-reflected[i]):seq).map(i=>i>0?'＋':'−').join(' ')+'</div>':'')+
    status(mirror?note:report)+
    (done?(hit>0?row(go('flip',mirror?'还原':'翻转路径')):''):row(...counts().map((v,i)=>btn(String(i),labels[i]+' × '+v,disabled(!v))),go('random','随机排完')))+
    row(undo(seq.length),mode==='ice'?quiet('n','改为各 '+(n===6?2:n+1)+' 艘'):'',again());
  },
  act(a){
   if(a==='flip'){mirror=!mirror;return}
   mirror=false;
   if(a==='undo')seq.pop();
   else if(a==='reset'||a==='n'){seq=[];if(a==='n')n=n===6?2:n+1}
   else if(a==='random'){const [up,down]=counts();seq.push(...shuffle([...Array(up).fill(1),...Array(down).fill(-1)]))}
   else seq.push(a==='0'?1:-1);
  }
 };
});
add(['4-31','4-64','4-89','5-3','5-11','5-40'],'自己走一条路',(id,kit)=>{
 const ice=id.startsWith('4-'),boatGame=id==='5-40',cat=id==='5-11';
 const labels=ice?['取冰','存冰']:cat||boatGame?['向左','向右']:['下移','上移'];
 const ends=ice?['空仓','满仓']:boatGame?['礁石','灯塔']:cat?['左桥头','右桥头']:['第 0 格','第 3 格'];
 const setups={'4-31':[[3,8,1,2]],'4-64':[[2,6,1,3]],'4-89':[[3,7,2,3],[1,5,1,3],[4,8,2,5]],'5-3':[[1,3,3,4]],'5-11':[[3,10,1,2]],'5-40':[[3,7,1,2],[4,6,1,2],[2,8,1,2]]}[id];
 let choice=0,path=[],sample=null;
 const random=()=>{
  const [start,max,p,d]=setups[choice],next=(path.at(-1)??start)+(Math.random()<p/d?1:-1);
  path.push(next);return next>0&&next<max;
 };
 return {
  view(){
   const [start,max,p,d]=setups[choice],here=path.at(-1)??start,done=here===0||here===max;
   const marker=cat?kit.cat(0):boatGame?boat:ice?'<i class="ppIce"></i>':svg('<g transform="rotate(28 20 16)"><path d="M16 5H24V11L28 15V28H12V15L16 11Z" fill="#87f2d0" stroke="#204957"/><path d="M16 2H24V7H16Z" fill="#d49a5a"/><path d="M14 18H26V25H14Z" fill="#ffe8bc"/></g>','40 32');
   const end=done?(ice?ends[+(here===max)]:'到达'+ends[+(here===max)])+'。':'';
   const hereText=ice?'现存 '+here+' 箱':'位置 '+(boatGame?here-start:here);
   return '<div class="ppWalk">'+range(max+1).map(i=>'<span class="'+(here===i?'ppHere':'')+'">'+(i===here?marker:'')+(boatGame?i-start:i)+'</span>').join('')+'</div>'+
    status((end||hereText+'，')+'已走 '+path.length+' 步。')+
    (done?'':row(btn('left',labels[0]+' '+frac(d-p,d)),btn('right',labels[1]+' '+frac(p,d))))+
    row(undo(path.length),done?go('sample','随机试千局'):go('random','随机一步'),done?'':quiet('fast','跑到终点'),again())+
    (sample?status('随机试 1,000 局，'+(cat?'':id==='4-31'?'先空仓 '+(1000-sample.high)+' 局。':(ice?'先满仓':'先到'+ends[1])+' '+sample.high+' 局。')+(cat||boatGame?'平均走 '+sample.mean+' 步。':'')):'')+
    (setups.length>1?row(quiet('example',boatGame?'示例　a＝'+(max-start)+'，b＝'+start+' ↻':'示例　i＝'+start+'，N＝'+max+'，p＝'+frac(p,d)+' ↻')):'');
  },
  act(a){
   if(a==='sample'){sample=trials(...setups[choice]);return}
   sample=null;
   if(a==='reset'||a==='example'){path=[];if(a==='example')choice=(choice+1)%setups.length}
   else if(a==='undo')path.pop();
   else if(a==='random')random();
   else if(a==='fast'){for(let i=0;i<5000&&random();i++){}}
   else path.push((path.at(-1)??setups[choice][0])+(a==='left'?-1:1));
  }
 };
});
add(['5-1','5-2','5-57','5-58','5-59'],'路线分支',id=>{
 const {names,edges,limit,start}=({
  '5-1':{names:['晴','雾'],edges:[[0,0,0,1],[0,1]],start:[0],limit:3},
  '5-2':{names:['甲港','乙港','丙港'],edges:[[1,2],[0],[2]],start:[]},
  '5-57':{names:['东港','西港'],edges:[[0,0,0,1],[0,0,0,1,1]],start:[],limit:3},
  '5-58':{names:['甲港','乙港','丙港','丁港'],edges:[[1,3],[2],[1],[3]],start:[]},
  '5-59':{names:['甲区','乙区','出雾'],edges:[[1,2],[0,1],[2]],start:[0]}
 })[id];
 let path=start.slice();
 const from=i=>i===undefined?(id==='5-57'?[0,0,1]:range(names.length)):edges[i];
 const probability=(arr,x)=>arr.filter(i=>i===x).length;
 return {
  view(){
   const last=path.at(-1),pool=from(last),choices=[...new Set(pool)];
   const absorbed=choices.length===1&&choices[0]===last,done=path.length===limit||absorbed;
   let text=path.length?'下一步去哪？':'选择起点。';
   if(limit&&path.length){
    let a=1,b=1;
    for(let i=start.length;i<path.length;i++){
     const pool=from(path[i-1]);a*=probability(pool,path[i]);b*=pool.length;
    }
    text='这条路径的概率是 '+frac(a,b)+'。';
   }else if(id==='5-59')text='已经过了 '+(path.length-1)+' 分钟。';
   else if(absorbed)text='到了'+names[last]+'，之后一直停在这里。';
   else if(path.length>1&&last===path[0])text='第 '+(path.length-1)+' 步回到了起点。';
   const buttons=choices.map(i=>btn(i,(choices.length===1?'去':'')+names[i]+(!path.length&&!limit||choices.length===1?'':' '+frac(probability(pool,i),pool.length))));
   return (path.length?'<div class="ppTrail">'+(path.length>7?'… → ':'')+path.slice(-7).map(i=>names[i]).join(' → ')+'</div>':'')+
    status(text)+(done?'':row(...buttons))+row(undo(path.length-start.length),done||choices.length===1?'':go('roll','随机走'),again());
  },
  act(a){
   if(a==='reset')path=start.slice();
   else if(a==='undo')path.pop();
   else path.push(a==='roll'?pick(from(path.at(-1))):+a);
  }
 };
});
add(['5-45'],'油舱买卖',()=>{
 const prices=[3,2,5,4],start={money:10,stock:2};
 let history=[start],qty=1;
 return {
  view(){
   const {stock,money}=history.at(-1),h=history.length-1,price=prices[h],done=h===prices.length-1;
   const buy=fillFuel(money,stock,price,qty),sell=fillFuel(money,stock,price,-qty);
   return status('油价 '+price+' 币'+(done?'。':'，示例手续费 1 币。'))+
    '<div class="ppTank">'+range(5).map(i=>'<i class="'+(i<stock?'ppOil':'')+'"></i>').join('')+'</div>'+
    status('库存 '+stock+' / 5 桶，余额 '+money+' 币。')+
    (done?status('按油价结算，共 '+(money+stock*price)+' 币。'):
     row(quiet('less','−',qty===1),'<b>'+qty+' 桶</b>',quiet('more','＋',qty===5))+
     row(btn('buy','买入',disabled(!buy)),btn('sell','卖出',disabled(!sell)),go('skip','等一小时')))+
    row(undo(h),again());
  },
  act(a){
   if(a==='less'){qty--;return}
   if(a==='more'){qty++;return}
   if(a==='reset')history=[start];
   else if(a==='undo')history.pop();
   else {
    const {stock,money}=history.at(-1),price=prices[history.length-1];
    const next=fillFuel(money,stock,price,a==='buy'?qty:a==='sell'?-qty:0);
    if(next)history.push(next);
   }
   qty=1;
  }
 };
});
add(['5-48'],'鱼币转盘',()=>{
 let spins=[],settled=false;
 return {
  view(){
   const broke=spins.at(-1)===6,done=broke||settled,balance=broke?0:sum(spins);
   const delta=(15-balance)/6;
   return '<div class="ppWheel">'+range(6).map(i=>'<span class="'+(spins.at(-1)===i+1?'ppHit':'')+'">'+(i+1)+'</span>').join('')+'</div>'+
    status((broke?'转到 6，鱼币清零。':settled?'带走 '+balance+' 币。':'现在有 '+balance+' 币。'))+
    (done?'':row(go('roll','拨转盘'),btn('cash','离场')))+
    (!done&&spins.length?status('再拨一次，平均'+(delta===0?'不赚不亏。':(delta>0?'多':'少')+' '+frac(Math.abs(15-balance),6)+' 币。')):'')+
    row(undo(spins.length||settled),again('新一局'));
  },
  act(a){
   if(a==='reset'){spins=[];settled=false}
   else if(a==='undo'){if(settled)settled=false;else spins.pop()}
   else if(a==='cash')settled=true;
   else spins.push(1+Math.floor(Math.random()*6));
  }
 };
});
add(['5-47','5-63'],'赛前备币',(id,kit,root)=>{
 const start=id==='5-47'?0:2;
 let history=[],reserve=20,stake=0;
 function state(){return history.at(-1)?.next||{money:reserve,wins:start,losses:start}}
 const field=(name,key,max,v)=>'<label><span>'+name+'</span><input type="range" data-pp-stake="'+key+'" aria-label="'+name+'" value="'+v+'" min="0" max="'+max+'"><output>'+v+'</output></label>';
 const outcomes=()=>'<div class="ppPair"><span>橘胜 '+(state().money+stake)+' 币</span><span>蓝胜 '+(state().money-stake)+' 币</span></div>';
 function score(){const {money,wins,losses}=state();return '橘队 '+wins+' 比 '+losses+' 蓝队，现有 '+money+' 币。'}
 return {
  view(){
   const {money,wins,losses}=state(),done=wins===4||losses===4,target=wins===4?64:0;
   return status(score())+
    (done?status('目标 '+target+' 币，'+(target===money?'本条路线达标！':'相差 '+Math.abs(money-target)+' 币。')):
     '<div class="ppSliders">'+(history.length?'':field('备币','reserve',64,reserve))+field('投入','stake',money,stake)+'</div><div class="ppOutcomes">'+outcomes()+'</div>'+
     row(btn('yes','试橘队赢'),btn('no','试蓝队赢')))+row(undo(history.length),again());
  },
  act(a){
   if(a==='reset'){history=[];reserve=20;stake=0}
   else if(a==='undo')stake=history.pop().stake;
   else {history.push({stake,next:splitMatch(state(),stake,a==='yes')});stake=0}
  },
  bind(){
   root.oninput=e=>{
    const slider=e.target;
    slider.nextElementSibling.textContent=slider.value;
    if(slider.dataset.ppStake==='reserve'){
     reserve=+slider.value;stake=Math.min(reserve,stake);
     const b=root.querySelector('[data-pp-stake=stake]');
     b.max=reserve;b.value=stake;b.nextElementSibling.textContent=stake;
    }else stake=+slider.value;
    root.querySelector('.gameStatus').textContent=score();
    root.querySelector('.ppOutcomes').innerHTML=outcomes();
   };
  }
 };
});
add(['4-21'],'抽签排队',()=>{
 const symbols=Array.from('★●▲◆☀☂♣♫♥✿');
 let slot=0,draws=[];
 const done=()=>draws.length!==new Set(draws).size;
 function draw(){draws.push(Math.floor(Math.random()*10))}
 return {
  view(){
   const winner=draws.length;
   const cells=range(11).map(i=>{
    const value=draws[i],same=done()&&value===draws.at(-1);
    return btn(i+1,'<span>'+(i+1)+'</span><b>'+(value==null?'·':symbols[value])+'</b>',
     'class="ppRule '+(same?'ppHitSign':'')+'" '+pressed(slot===i+1)+' aria-label="选第 '+(i+1)+' 位"');
   });
   const info=done()?'第 '+winner+' 位免单，和第 '+(draws.indexOf(draws.at(-1))+1)+' 位相同。':slot?'你排第 '+slot+' 位。':'先选自己站第几位。';
   return grid(6,cells)+status(info)+
    (slot?status('第 '+slot+' 位的免单概率为 '+fmt(queueChance(slot)*100)+'%。'):'')+
    row(done()?'':go('draw','抽一张',!slot),done()?'':quiet('run','抽到重复',!slot),again('新一轮'));
  },
  act(a){
   if(a==='reset'){draws=[];slot=0}
   else if(a==='draw')draw();
   else if(a==='run'){while(!done())draw()}
   else {slot=+a;draws=[]}
  }
 };
});
add(['4-30','4-87','4-88'],id=>id==='4-30'?'摆金灯':'排灯序',id=>{
 const gold=id==='4-30',twoBlue=id==='4-88';
 const length=gold?9:twoBlue?5:6;
 let seq=[],selected=[],found=new Set(),note='';
 const names=twoBlue?['白','浅蓝','深蓝']:['红','蓝','白'];
 const hue=twoBlue?['#efeacc','#86d4fb','#527aec']:['#ff8876','#8dd5ff','#edeef2'];
 const limits=twoBlue?[2,3,3]:[3,2,1];
 const locked=i=>seq.filter(j=>j===i).length===limits[i]||twoBlue&&i>0&&seq.filter(j=>j>0).length===3;
 function remember(arr){
  const sig=arr.join('');
  if(!patternValid(id,arr)){note='有船没有金灯。';return}
  note=found.has(sig)?'这组排过了。':'收集到新排法！';found.add(sig);
 }
 return {
  view(){
   const scene=gold?
    grid(3,range(3).map(ship=>'<div class="ppLightBoat">'+boat+'<b>'+(ship+1)+' 号船</b>'+range(3).map(j=>{
     const i=3*ship+j,on=selected.includes(i);
     return btn(i,on?'金灯':'普通灯',pressed(on)+disabled(selected.length===3&&!on)+' aria-label="'+(ship+1)+' 号船第 '+(j+1)+' 盏灯"');
    }).join('')+'</div>')):
    '<div class="ppLights">'+range(length).map(i=>'<span style="--lamp:'+(seq[i]==null?'#869db8':hue[seq[i]])+'" class="'+(seq[i]==null?'':'ppLit')+'">'+(seq[i]==null?'·':names[seq[i]][0])+'</span>').join('')+'</div>'+
    row(...names.map((label,i)=>btn(i,label+'灯',disabled(locked(i)||seq.length===length))));
   return scene+status((note||(gold?'点选三盏金灯。':'点灯安排先后。'))+'已找到 '+found.size+' 种。')+
    row(undo(gold?selected.length:seq.length),again('重新摆'));
  },
  act(a){
   note='';
   if(a==='reset'){seq=[];selected=[]}
   else if(a==='undo'){if(gold)selected.pop();else seq.pop()}
   else if(gold){selected=toggle(selected,+a);if(selected.length===3)remember(range(9).map(i=>Number(selected.includes(i))))}
   else {seq.push(+a);if(seq.length===length)remember(seq)}
  }
 };
});
add(['4-96'],'小蟹翻木板',(_,kit,root)=>{
 let xs=[13,37,54,78],flipped=false;
 const crab=svg('<g fill="currentColor" stroke="#172844" stroke-width="1.6"><path d="M10 17L4 10L2 3L8 7L12 3L13 11L10 12L17 16ZM30 17L36 10L38 3L32 7L28 3L27 11L30 12L23 16Z"/><path d="M15 16L2 20L13 21L5 27L17 23M25 16L38 20L27 21L35 27L23 23"/><ellipse cx="20" cy="18" rx="11" ry="8"/><g fill="#fff"><circle cx="16" cy="11" r="4"/><circle cx="24" cy="11" r="4"/></g><path d="M16 10v3m8-3v3M17 18q3 4 6 0" fill="none"/></g>','40 30');
 const position=x=>fmt(x/100);
 const names=['红','蓝','黄','绿','紫'];
 function readout(){
  return '最左 '+position(Math.min(...xs))+'，最右 '+position(Math.max(...xs))+'。';
 }
 function lane(x,i){
  return '<label data-pp-lane="'+i+'" style="--crab:'+colors[i]+'"><input aria-label="'+names[i]+'蟹的位置" type="range" min="0" max="100" value="'+x+'" aria-valuetext="'+position(x)+'"><span style="left:'+x+'%">'+crab+'</span></label>';
 }
 return {
  view(){
   return '<div class="ppPier">'+xs.map(lane).join('')+'<div class="ppPierScale"><b>0</b><b>1</b></div></div>'+
    status(readout())+
    row(quiet('n','换成 '+(xs.length===5?2:xs.length+1)+' 只'),go('flip',flipped?'翻回来':'翻转木板'));
  },
  act(a){
   if(a==='flip'){xs=mirrorCrabs(xs);flipped=!flipped}
   else if(a==='n'){xs=range(xs.length===5?2:xs.length+1).map(()=>Math.floor(Math.random()*101));flipped=false}
  },
  bind(){
   root.oninput=e=>{
    const slider=e.target,i=Number(slider.parentElement.dataset.ppLane);
    xs[i]=+slider.value;slider.setAttribute('aria-valuetext',position(xs[i]));
    slider.nextElementSibling.style.left=xs[i]+'%';
    root.querySelector('.gameStatus').textContent=readout();
   };
  }
 };
});
})();
