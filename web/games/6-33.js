(()=>{
'use strict';
const {clamp,fmt,signed,btn,head,note,cells,step,holdings,targets,run}=window.CatGames.parts["workshop-fin"];
function bonds(n,s){
 if(n===87){
  const first=-s.a*.5*s.bp,second=-s.b*.2*s.bp;
  return head('每张债券市值 1,000 币')+holdings('a','久期 5 年',s.a,-5,5)+holdings('b','久期 2 年',s.b,-5,5)+
    step('bp','利率变动',s.bp,signed(s.bp)+' 基点',-5,5)+cells(['5 年那笔',signed(first)],['2 年那笔',signed(second)],['合计约',signed(first+second)])+
    (s.a*5+s.b*2===0&&s.a?note('两笔利率风险正好抵消。'):s.a+s.b===0&&s.a?note('市值抵消了，利率风险还在。'):'');
 }
 const tickets=holdings('a',n===70?'8% 固定债':'固定债',s.a)+holdings('b','浮息债',s.b);
 if(n===33){
  const fixed=350*s.a,floating=50*s.b;
  return tickets+cells(['固定债贡献',signed(fixed)],['浮息债贡献',signed(floating)],['金额久期',fmt(fixed+floating)])+
    (s.a===3&&s.b===-2?note('除以现价 100，修正久期为 '+fmt((fixed+floating)/100)+' 年。'):'');
 }
 const principal=100*(s.a+s.b),interest=4*s.a+s.b*s.resetRate/2,goal=8-s.resetRate/2;
 const ok=principal===100&&s.b===-1,z=1.04;
 const d=(s.a*(2/z**2+104/z**3)+s.b*52/z**2)/100;
 return head('每张面值 100，试配反向浮息债')+tickets+step('resetRate','下期浮息年率',s.resetRate,s.resetRate+'%',0,20,2)+
  '<div class="wfTable wfBond"><span></span><span>首期息</span><span>末期息</span><span>本金</span>'+
   '<span>目标</span><b>4</b><b>'+fmt(goal)+'</b><b>100</b>'+
   '<span>组合</span><b>'+4*(s.a+s.b)+'</b><b>'+fmt(interest)+'</b><b>'+principal+'</b></div>'+
  (ok?note('两期都配平。现价 100 币，修正久期约 '+fmt(d,3)+' 年。'):principal===100&&interest===goal?note('这一档配平了，换个浮息年率试试。'):'');
}
function experiment(n){switch(n){
  case 33:case 70:return ['拼出反向浮息债',{a:0,b:0,resetRate:8},s=>bonds(n,s)];
  case 87:return ['配平两笔利率风险',{a:1,b:0,bp:1},s=>bonds(n,s)];
}}
for(const n of [33,70,87]){
 const [name]=experiment(n);
 window.CatGames.register('6-'+n,name,(root,q,kit)=>run(root,n,kit,experiment));
}
})();
