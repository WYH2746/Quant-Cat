// The entire bridge state is the side of the lamp, four positions and elapsed time.
// A move only depends on that state. No solution path is stored.
(()=>{
'use strict';
const times=[1,3,8,12];
const start=()=>({side:0,positions:[0,0,0,0],time:0});
function cross(state,who){
 if(!who.length||who.length>2||new Set(who).size!==who.length||state.positions.every(Boolean))return null;
 if(who.some(i=>!Number.isInteger(i)||state.positions[i]!==state.side))return null;
 const cost=Math.max(...who.map(i=>times[i]));
 const positions=state.positions.slice(),side=1-state.side;
 for(const i of who)positions[i]=side;
 return {positions,side,cost,time:state.time+cost,who:who.slice()};
}
if(typeof module!=='undefined'&&module.exports){module.exports={start,cross,times};return}
function landscape(){
 let stars='',sea='',planks='',posts='';
 for(let i=0;i<44;i++){
  const x=(i*173+21)%600,y=(i*i*29+8)%86;
  stars+='<path d="M'+x+' '+y+'h3v3h-3z" opacity="'+(i%3+1)/3+'"/>';
 }
 for(let i=0;i<51;i++){
  const x=175+((i*89+22)%246),y=97+((i*113+7)%128);
  sea+='<path d="M'+x+' '+y+'h'+(6+i%7*3)+'v2h-'+(6+i%7*3)+'z" fill="'+(i%3?'#67cbdc':'#70a2e1')+'" opacity=".44"/>';
 }
 const level=x=>123-13*Math.cos((x-300)/128*Math.PI/2);
 for(let i=0;i<19;i++){
  const x=167+i*14,y=level(x);
  planks+='<g transform="translate('+x+','+y+')"><path fill="#4c3040" d="M0 0h14v30H0z"/><path fill="'+(i%2?'#ce8658':'#e7a866')+'" d="M1 0h12v24H1z"/><path fill="#ffcc85" d="M1 0h12v4H1z"/><path fill="#985448" d="M3 16h9v2H3z"/></g>';
 }
 for(const x of [184,242,358,416]){
  const y=level(x);
  posts+='<g transform="translate('+x+','+y+')"><path stroke="#4f3341" stroke-width="3" fill="#996043" d="M-5 -5h10v39H-5z"/><path fill="#ffd185" d="M-5 -5h10v6H-5z"/><path fill="#f4aa66" d="M-6 4h12v5H-6z"/></g>';
 }
 return `<svg class="crossNight" aria-hidden="true" viewBox="0 0 600 220" preserveAspectRatio="none">
 <defs>
  <linearGradient id="crossSky" x2="0" y2="1"><stop stop-color="#17254f"/><stop offset=".52" stop-color="#5361a6"/><stop offset="1" stop-color="#fba581"/></linearGradient>
  <linearGradient id="crossSea" x2="0" y2="1"><stop stop-color="#358bb4"/><stop offset="1" stop-color="#134460"/></linearGradient>
  <g id="crossShore">
   <path fill="#172e49" d="M0 56H138V65H167V74H184V115H170V146H182V198H161V220H0Z"/>
   <path fill="#205258" d="M0 50H138V59H157V72H172V103H154V146H174V190H138V203H0Z"/>
   <path fill="#347368" d="M0 48H120V52H137V60H156V76H166V97H139V125H0ZM0 136H146V150H165V179H140V190H0Z"/>
   <path stroke="#69a979" stroke-width="5" fill="none" d="M0 48H123V54H139V62H155M153 100H171V91M166 161V186H123V196H108"/>
   <path fill="#926649" d="M0 111H189V149H0Z"/><path fill="#d29261" d="M0 114H185V140H0Z"/>
   <path fill="#eec778" d="M49 63h9v6h-9zM108 154h8v6h-8zM132 81h6v6h-6zM10 186h6v6h-6z"/>
  </g>
 </defs>
 <path fill="url(#crossSky)" d="M0 0h600v104H0z"/><g fill="#fff5bf">${stars}</g>
 <path fill="#42487b" d="M0 49L84 67L156 36L190 66L226 55L299 89L367 55L395 67L438 38L515 66L600 42V103H0Z"/>
 <path fill="#283460" d="M0 67L107 32L196 82L233 68L267 90H333L402 71L418 80L468 44L600 77V100H0Z"/>
 <path fill="url(#crossSea)" d="M0 94h600v126H0z"/>${sea}
 <use href="#crossShore"/><use href="#crossShore" transform="translate(600,0) scale(-1,1)"/>
 <path stroke="#553745" stroke-width="6" fill="none" d="M180 97Q300 123 420 97"/>
 ${planks}${posts}
 <path stroke="#583948" stroke-width="7" fill="none" d="M184 130Q211 139 242 120Q300 133 358 120Q392 139 416 130"/>
 <path stroke="#e4ae7a" stroke-width="3" fill="none" d="M184 128Q211 137 242 118Q300 131 358 118Q392 137 416 128"/>
 </svg>`;
}
const lamp=`<svg class="crossLamp" viewBox="0 0 32 36" aria-hidden="true"><path d="M10 11V7a6 6 0 1 1 12 0v4" fill="none" stroke="#ffce77" stroke-width="3"/><path fill="#fe8646" stroke="#4a2936" stroke-width="2" d="M5 10h22l2 5h-3v12l2 4H4l2-4V15H3Z"/><path fill="#ffdd5e" d="M8 14h16v13H8z"/><path fill="#fffaca" d="M12 21l4-6 4 7v4h-8z"/><path stroke="#542536" stroke-width="2" d="M4 14H28M5 27H27"/></svg>`;
function play(root,q,kit){
 root.classList.add('crossGame');
 const history=[start()];
 const names=['阿橘','小雪','乌豆','可可'];
 let chosen=[],moving=false,running=[],epoch=0,best=null;
 root.innerHTML=`<div class="crossSky">${landscape()}
  <div class="crossBank left">左岸</div><div class="crossBank right">右岸</div>${lamp}
  <button type="button" class="crossTime" aria-expanded="false" aria-label="过桥记录" disabled></button>
  ${times.map((t,i)=>'<button type="button" class="crossCat" data-cross-cat="'+i+'" style="--slot:'+(i%2)+';--row:'+Math.floor(i/2)+'">'+kit.cat(i)+'<span>'+t+' 分</span></button>').join('')}
  <div class="crossGain"></div>
 </div>
 <ol class="crossLog" hidden></ol>
 <div class="gameActions">
  <button class="gameQuiet" data-undo>撤销</button>
  <button class="gameGo" data-cross>选猫过桥</button>
  <button class="gameQuiet" data-reset>重来</button>
 </div><span class="srGrade" role="status"></span>`;
 const get=s=>root.querySelector(s),cats=Array.from(root.querySelectorAll('.crossCat')),light=get('.crossLamp'),sky=get('.crossSky'),time=get('.crossTime'),go=get('[data-cross]'),log=get('.crossLog');
 const current=()=>history.at(-1);
 const bank=s=>s?'右岸':'左岸';
 function row(state){
  return state.who.map(i=>times[i]+' 分').join('、')+' → '+bank(state.side)+'　+'+state.cost+' 分钟';
 }
 function show(){
  const s=current(),done=!moving&&s.positions.every(Boolean),out=s.side===1;
  for(let i=0;i<4;i++){
   const cat=cats[i],here=s.positions[i]===s.side,picked=chosen.includes(i);
   cat.dataset.bank=s.positions[i];
   cat.setAttribute('aria-label',names[i]+'，'+times[i]+' 分钟，'+bank(s.positions[i]));
   cat.setAttribute('aria-pressed',String(picked));
   cat.disabled=moving||done||!here||(!picked&&chosen.length===2);
  }
  sky.dataset.side=s.side;
  light.classList.toggle('right',out);
  time.textContent=s.time+' 分钟';
  time.setAttribute('aria-label','共 '+s.time+' 分钟，查看走法记录');
  time.disabled=moving||history.length===1;
  get('[data-undo]').disabled=history.length===1;
  get('[data-reset]').hidden=done;
  get('[data-reset]').disabled=history.length===1&&!chosen.length;
  const cost=Math.max(0,...chosen.map(i=>times[i]));
  const record=!moving&&best!==null?'纪录 '+best+' 分':'';
  get('.crossGain').textContent=cost?'＋'+cost+' 分钟':done?(s.time===22?'★ 最快走法':'全员到岸'):record;
  go.disabled=moving||(!done&&!chosen.length);
  go.textContent=done?'再试一次':moving?'过桥中':chosen.length?(out?'← 回左岸':'去右岸 →'):out?'选猫送灯':'选猫过桥';
  if(!log.hidden)log.innerHTML=history.slice(1).map(h=>'<li>'+row(h)+'</li>').join('');
 }
 function stop(){
  epoch++;
  for(const a of running)a.cancel();
  running=[];moving=false;chosen=[];
  time.setAttribute('aria-expanded','false');log.hidden=true;
 }
 function restart(){stop();history.length=1;show();get('.srGrade').textContent='已回到起点'}
 function travel(){
  const next=cross(current(),chosen);
  if(!next)return;
  const keyboard=go.matches(':focus-visible');
  const people=chosen.map(i=>cats[i]),party=[...people,light];
  const rect=sky.getBoundingClientRect(),from=party.map(el=>el.getBoundingClientRect());
  const turn=++epoch;
  history.push(next);
  chosen=[];moving=true;log.hidden=true;
  time.setAttribute('aria-expanded','false');
  show();
  function arrive(){
   if(turn!==epoch||!root.isConnected)return;
   moving=false;running=[];
   const done=next.positions.every(Boolean);
   if(done)best=best===null?next.time:Math.min(best,next.time);
   show();
   get('.srGrade').textContent=row(next)+'，共 '+next.time+' 分钟。'+(done?'全部过桥。':'灯在'+bank(next.side)+'。');
   if(keyboard)(done?go:people[0]).focus({preventScroll:true});
  }
  if(!kit.motion()||!go.animate){arrive();return}
  const sign=next.side?1:-1,spacing=Math.min(29,Math.max(16,rect.height*.12));
  running=party.map((el,i)=>{
   const target=el.getBoundingClientRect(),lantern=el===light;
   const frame=(x,y,scale,offset)=>({transform:'translate('+(x-target.x-target.width/2)+'px,'+(y-target.y-target.height/2)+'px) scale('+scale+')',offset});
   const frames=[frame(from[i].x+from[i].width/2,from[i].y+from[i].height/2,1,0)];
   for(let j=0;j<=10;j++){
    const dx=rect.width*.31*(j/10-.5)+(lantern?(people.length===1?spacing*1.08:0):people.length===2?(i?spacing:-spacing):0);
    const height=rect.height*(.49+.042*Math.abs(j-5)/5)-(j%2?4:0)-(lantern?4:0);
    frames.push(frame(rect.x+rect.width/2+sign*dx,rect.y+height,lantern ? .64 : .78,.18+.064*j));
   }
   frames.push({transform:'translate(0,0) scale(1)',offset:1});
   return el.animate(frames,{duration:650+next.cost*21,easing:'ease-in-out'});
  });
  Promise.all(running.map(a=>a.finished)).then(arrive,()=>{});
 }
 cats.forEach((el,i)=>el.onclick=()=>{
  if(el.disabled)return;
  chosen=chosen.includes(i)?chosen.filter(n=>n!==i):[...chosen,i];
  show();
 });
 go.onclick=()=>current().positions.every(Boolean)?restart():travel();
 get('[data-reset]').onclick=restart;
 get('[data-undo]').onclick=()=>{
  if(history.length<2)return;
  stop();history.pop();show();get('.srGrade').textContent='已撤销，现用时 '+current().time+' 分钟';
 };
 time.onclick=()=>{log.hidden=!log.hidden;time.setAttribute('aria-expanded',String(!log.hidden));show()};
 show();return stop;
}
window.CatGames.register('2-3','带灯过桥',play);
})();
