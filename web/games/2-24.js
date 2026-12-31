(()=>{
'use strict';
const {btn,group,pic,mount}=window.CatGames.parts["harbor-games"];
function budget(lo,hi,balls){
 const steps=hi-lo-1;
 if(!steps)return 0;
 if(!balls)return Infinity;
 if(balls===1)return steps;
 return Math.ceil((Math.sqrt(1+8*steps)-1)/2);
}
const pressureStart=round=>({lo:0,hi:37,p:1,balls:2,tries:0,breakTies:round%2,last:null});
const finished=s=>!s.balls||s.hi===s.lo+1;
function pressureMove(s,a){
 const {lo,hi,balls,p}=s;
 if(a!=='test'||finished(s)||p<=lo||p>=hi)return s;
 const fail=budget(lo,p,balls-1),pass=budget(p,hi,balls);
 const crack=fail>pass||(fail===pass&&s.breakTies);
 const low=crack?lo:p,high=crack?p:hi;
 return {...s,lo:low,hi:high,p:low+1,balls:balls-Number(crack),tries:s.tries+1,last:p+' 档'+(crack?'碎了':'安全')};
}
function buoy(alive){
 const glass=alive?`<path d="M17 7h10v7a16 16 0 1 1-10 0z" fill="#4aafd8" stroke="#bcf1ff" stroke-width="2.5"/>
  <path d="M11 23a15 15 0 0 1 7-7" stroke="white" stroke-width="3" stroke-linecap="round" fill="none"/>
  <path fill="#176e9b" d="M12 35q16 3 23-11a13 13 0 0 1-23 11"/>
  <path d="M6 27h32" stroke="#f97e52" stroke-width="6"/><path d="M6 25h32" stroke="#ffd07a" stroke-width="2"/>
  <path d="M16 5h12v6H16z" fill="#e09040" stroke="#ffdb94" stroke-width="2"/>`:
  `<path d="M6 29l2-12 6 4-5 3 5 6zM19 12l6-6 2 7-8 5zM21 40l-6-6 11-9-2 9 5 6zM30 18l6-6 3 12-11 7 5-12z" fill="#5884aa" stroke="#b2d6df" stroke-width="1.8"/>`;
 return pic(44,48,glass);
}
function pressureDraw(s){
 const done=finished(s),success=s.hi===s.lo+1;
 const sky='<div class="hgTank">'+buoy(!!s.balls)+buoy(s.balls===2)+'<div><strong>'+s.tries+' 次</strong>'+(s.last||'模拟最坏情况')+'</div></div>';
 const gauge=done?'':'<div class="hgGauge"><span>'+s.p+' 档</span><input type="range" min="'+(s.lo+1)+'" max="'+(s.hi-1)+'" step="1" data-hg-pressure value="'+s.p+'" aria-label="水压档位"></div>'+group(btn('test','试第 '+s.p+' 档','gameGo'));
 const note=success?(s.hi===37?'36 档都安全':'第 '+s.hi+' 档起必碎'):!s.balls?'浮标用完了，还不能确定':s.hi===37?(s.lo?'前 '+s.lo+' 档都安全':'测试范围 1 至 36 档'):'首个危险档在 '+(s.lo+1)+' 至 '+s.hi+' 档';
 return [sky+gauge,note,success];
}
function pressure(root){
 mount(root,pressureStart,pressureMove,pressureDraw);
}
window.CatGames.register("2-24","试水压",pressure);

})();
