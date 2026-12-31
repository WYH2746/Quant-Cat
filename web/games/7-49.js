(()=>{
'use strict';
const {range,sum,up,num,sign,button,off,bar,spec,register,play,insert,bestDays,days,dayLabel,chooseDays,gcd,frac}=window.CatGames.parts["algo-play"];
const startIndex=Object.keys(spec).length;
register([49],'逐位判定抽奖',()=>({digits:'',trial:0}),s=>{
 const targets=['0101','1011','0110','1101'];
 const goal=targets[s.trial],p=goal.padEnd(Math.max(4,s.digits.length),'0'),u=s.digits.padEnd(p.length,'·');
 const diff=s.digits.split('').findIndex((d,i)=>d!==p[i]);
 const row=(name,x)=>'<div class="apBinary">'+name+'<b>'+(x.length>9?'…':'0.')+x.slice(-9).split('').map((c,i)=>i+Math.max(0,x.length-9)===diff?'<mark>'+c+'</mark>':c).join('')+'</b></div>';
 return {body:bar('目标概率 '+frac(parseInt(goal,2),16))+row('目标 p',p)+row('抛出 U',u),
  note:diff>=0?'第 '+(diff+1)+' 位第一次不同，'+(u[diff]<p[diff]?'U 更小，中奖。':'U 更大，没中奖。'):s.digits?'这几位都一样，还要继续。':'',
  actions:diff>=0?button('other','换个概率'):button('bit:0','写 0')+button('flip','抛硬币','gameGo')+button('bit:1','写 1')};
},(s,op,i)=>{
 if(op==='other'){s.trial=(s.trial+1)%4;s.digits=''}
 else s.digits+=String(op==='flip'?Math.floor(Math.random()*2):i);
});
for(const g of spec.slice(startIndex))window.CatGames.register(g.id,g.title,(root,q,kit)=>play(root,q,kit,g));
})();
