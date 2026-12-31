(()=>{
'use strict';
const {range,sum,up,num,sign,button,picked,off,grid,bar,spec,register,play,insert,bestDays,days,dayLabel,chooseDays}=window.CatGames.parts["algo-play"];
const startIndex=Object.keys(spec).length;
register([15,48,62],'挑一段营业日',()=>({lo:null,hi:null,best:null}),(s,n)=>{
 const row=days[n],r=s.lo==null?null:bestDays(row,s.lo,s.hi??s.lo);
 const boxes=row.map((x,i)=>button('day:'+i,'<span>'+ (i+1)+' 日</span><b>'+sign(x)+'</b>','apDay '+(x>0?'gain':''),picked(r&&i>=r.l&&i<=r.h))).join('');
 const expr=r&&(n!==15?'累计收益相减，'+num(r.after)+' − '+(r.before<0?'('+num(r.before)+')':r.before)+' ＝ '+num(r.value):row.slice(r.l,r.h+1).map((x,j)=>j?sign(x):num(x)).join(' ')+' ＝ '+num(r.value));
 return {body:bar(!r?'拖选一段，或点起止两天':dayLabel(r)+'　'+sign(r.value)+' 币',s.best==null?'':'本局最高 '+num(s.best)+' 币')+
 grid(row.length,boxes,'apDays'),note:!r?'':s.hi==null?'再点同一天，就只选这一天。':expr+(n===62?'。程序用同一天的累计收益相减，等于一天也没选。':'')};
},(s,op,i,n)=>{
 if(s.lo===null||s.hi!==null){s.lo=i;s.hi=null;return}
 chooseDays(s,i,n);
});
for(const g of spec.slice(startIndex))window.CatGames.register(g.id,g.title,(root,q,kit)=>play(root,q,kit,g));
})();
