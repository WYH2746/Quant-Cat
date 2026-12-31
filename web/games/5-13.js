(()=>{
'use strict';
const {shuffle,route,svg,btn,go,quiet,row,status,undo,again,disabled,add,circle}=window.CatGames.parts["prob-play"];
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
})();
