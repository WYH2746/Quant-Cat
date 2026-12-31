(()=>{
'use strict';
const {seq,draw,value,btn,label,grid,head,status,reg,reflection,xx,yy,water,tideStatus}=window.CatGames.parts["workshop-prob"];
const cats=['阿橘','小白','墨墨','花卷'];
reg(['4-45','4-46'],'收集猫咪款式',()=>({a:[]}), (s,id,kit)=>{
 const badges=id==='4-45',n=badges?3:4,set=new Set(s.a),done=badges?set.size===n:s.a.length===3;
 const pieces=seq(n).map(i=>{
  const count=s.a.filter(x=>x===i).length;
  const body=kit.cat(i)+'<span>× '+count+'</span>';
  return done?'<div class="wpStamp">'+body+'</div>':btn('cat:'+i,body,'wpStamp',label('指定'+cats[i]+'款，已收 '+count+' 枚'));
 }).join('');
 const duplicate=s.a.length>0&&s.a.slice(0,-1).includes(s.a.at(-1));
 const note=done?(badges?'集齐了！共拿 '+s.a.length+' 枚，其中 '+(s.a.length-3)+' 枚重复。':'三箱共开出 '+set.size+' 款贴纸。'):
  (s.a.length?(duplicate?'这一款重复了。':'新款！')+'下次随机抽到新款的机会是 '+(n-set.size)+'/'+n+'。':'');
 return {body:head(done?'收集完成':badges?'指定一枚纪念章':'指定一款贴纸',badges?'已拿 '+s.a.length+' 枚':'已开 '+s.a.length+' 箱')+grid(n,pieces),note,
  tools:done?btn('clear','再来一局','gameGo'):btn('random',badges?'随机拿一枚':'随机开一箱')};
},(s,op,i,j,id)=>{
 if(op==='clear')s.a=[];
 else s.a.push(op==='random'?draw(id==='4-45'?3:4):i);
});
})();
