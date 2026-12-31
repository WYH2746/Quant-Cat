(()=>{
'use strict';
const {sum,clamp,fmt,btn,grid,top,status,go,specs,add,mount,pay,setWindow,verdict,drop}=window.CatGames.parts["workshop-logic"];
const startIndex=Object.keys(specs).length;
add('2-58','六只猫传工资条',()=>({r:20,at:0,clear:false}),(s,cat)=>{
 const value=sum(pay.slice(0,s.at+1))+s.r;
 return [top('私下多加的数 r','纸条上写着 '+(s.clear?value-s.r:value))+
  grid(4,[0,10,20,50].map(x=>btn('mask:'+x,x,s.r===x)))+
  grid(6,pay.map((v,i)=>btn('pass:'+i,cat(i)+'<b>'+v+'</b>',s.at===i,i<s.at?'class="wlPassed"':'')),'wlCats'),
  s.clear?'扣掉 '+s.r+' 后，六只猫共赚 '+(value-s.r)+' 币。':s.at===5?'纸条回到阿橘手里，T ＝ '+value+'。':'已加上前 '+(s.at+1)+' 只猫的日薪。',
  s.clear?'':s.at===5?go('clear','扣掉 r'):go('forward','往后传')];
},(s,op,i)=>{if(op==='mask')s.r=i;if(op==='pass')s.at=i;if(op==='forward')s.at++;s.clear=op==='clear'});


// Horner's method. The coefficients are usable in any order, including
// wrong orders. The register always shows exactly what that order computes.
 for(const [id,{title}] of Object.entries(specs).slice(startIndex))window.CatGames.register(id,title,mount);
})();
