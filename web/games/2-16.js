(()=>{
'use strict';
const {names,bit,list,btn,group,pic,mount,pressed,signature,possible}=window.CatGames.parts["harbor-games"];
function lampStart(single,hidden){
 return {single,hidden,on:0,hot:0,wait:false,inside:false,guess:null};
}
const thermal=['灭且凉','灭但热','亮但凉','亮且热'];
function lampMove(s,a){
 const n=s.single?4:3;
 if(!s.inside){
  if(/^flip[0-3]$/.test(a)&&+a[4]<n)return {...s,on:s.on^(1<<(+a[4]))};
  if(a==='pause'&&s.on!==s.hot)return {...s,hot:s.on,wait:true};
  if(a==='enter')return {...s,inside:true};
 }else if(s.guess===null&&/^guess[0-3]$/.test(a)&&+a[5]<n&&possible(s).length===1){
  return {...s,guess:+a[5]};
 }
 return s;
}
function bulb(code,label){
 const lit=code>1,hot=code%2;
 return '<div class="hgBulb'+(lit?' hgLit':'')+'">'+pic(62,64,`
  <path d="M31 0v11" stroke="#8a9eac" stroke-width="3"/>
  <rect x="22" y="6" width="18" height="12" rx="3" fill="#839ab3" stroke="#0c1d38" stroke-width="2"/>
  <path stroke="#253955" stroke-width="2" d="M22 10h18M22 14h18"/>
  <path d="M24 17h14v5q0 3 5 6a17 17 0 1 1-24 0q5-3 5-6z" fill="${lit?'#ffe785':'#537291'}" stroke="${lit?'#fff1af':'#90abc6'}" stroke-width="2"/>
  <path d="M28 18v12l-4 5 7 5 7-5-4-5V18" stroke="${lit?'#f8a538':'#243f5f'}" stroke-width="2" fill="none"/>
  <path d="M18 39q0-4 4-8" stroke="white" stroke-width="3" stroke-linecap="round" fill="none" opacity=".65"/>
  ${hot?'<path d="M6 46q-4-6 0-12t0-12m50 24q4-6 0-12t0-12" stroke="#ff9776" stroke-linecap="round" stroke-width="2.8" fill="none"/>':''}
 `)+'<span>'+label+'</span><strong class="'+(hot?'hgHot':'')+'">'+thermal[code]+'</strong></div>';
}
function lampDraw(s){
 const n=s.single?4:3,keys=names.slice(0,n);
 const keyRow=keys.map((name,i)=>btn('flip'+i,'<strong>'+name+'</strong><span class="hgLever" aria-hidden="true"></span><span>'+(bit(s.on,i)?'开':'关')+'</span>','hgSwitch',false,' aria-pressed="'+!!bit(s.on,i)+'"')).join('');
 if(!s.inside)return [
  '<div class="hgSwitches">'+keyRow+'</div>'+group(btn('pause','等很久','',s.hot===s.on),btn('enter','进仓','gameGo')),
  s.hot?list(s.hot)+'之前开了很久':s.wait?'灯泡已经凉了':'起初灯泡都是凉的'
 ];
 const ids=possible(s),unique=ids.length===1,reveal=s.guess!==null||!unique;
 const mark=i=>bulb(signature(s,i),reveal?names[i]:'');
 const view=s.single&&!reveal?mark(s.hidden):s.single?[0,1,2,3].map(mark).join(''):[0,1,2].map(i=>mark((i+s.hidden)%3)).join('');
 const options=reveal?'':group(...keys.map((name,i)=>btn('guess'+i,name,'hgGuess',false,' aria-label="选开关'+name+'"')));
 let note;
 if(!reveal)note=s.single?'这盏灯由哪个开关控制？':'哪只开关的灯灭了还热？';
 else if(!unique&&s.single)note=ids.map(i=>names[i]).join('、')+'都能使灯'+thermal[signature(s,s.hidden)]+'，无法分辨。';
 else if(!ids.length)note='没有一盏灯既灭又热。';
 else if(!unique)note=ids.map(i=>names[i]).join('、')+'的灯都是灭的，也都有余温。';
 else if(s.guess===ids[0])note='对了！'+names[ids[0]]+(s.single?'控制这盏灯。':'的灯灭了但还有余温。');
 else note=names[s.guess]+'接的灯会'+thermal[signature(s,s.guess)]+'，'+names[ids[0]]+(s.single?'才控制这盏灯。':'的灯灭了但还有余温。');
 const header=s.single&&reveal?'<div class="hgTitle">同一盏灯，分别接在四个开关上</div>':'';
 return [header+'<div class="hgLamps">'+view+'</div>'+options,note,unique&&s.guess===ids[0]];
}
function lamps(root,q){
 const single=q.key==='2-43',n=single?4:3;
 const wire=Math.floor(Math.random()*n);
 mount(root,round=>lampStart(single,(wire+round)%n),lampMove,lampDraw);
}


// 'lo' is known safe, 'hi' known to break. Threshold 37 represents a
// completely safe range. Follow a worst-case branch for every choice;
// all observations in a run still admit a single fixed threshold.
window.CatGames.register("2-16","拨开关",lamps);
window.CatGames.register("2-43","拨开关",lamps);

})();
