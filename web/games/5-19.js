(()=>{
'use strict';
const {pick,range,svg,path,coin,btn,action,status,info,reset,sample,score,fmt,numOptions,add}=window.CatGames.parts["market-games"];
function gullMean(stop){
 const values=[...range(stop),stop,stop+1];
 for(let i=stop-1;i>=0;i--)values[i]=(values[i+1]+values[i+2])/3;
 return values[0];
}
function drawGull(balance,rng=Math.random,bag=0){
 const gain=(pick([0,1,2],rng)+bag)%3;
 return {gain,balance:gain?balance+gain:0};
}
const bag=svg('<ellipse cx="32" cy="46" rx="22" ry="3" fill="#0a1831"/>'+path('M21 18L15 5L27 8L32 3L37 8L48 5L42 18Q61 45 43 46H21Q3 45 21 18','#ffbd73')+path('M18 23Q8 44 24 43H42L47 38Q18 40 18 23','#e89954')+path('M20 15H44V20H20Z','#c96045')+'<text x="32" y="38" fill="#774434" font-weight="bold" font-size="18" text-anchor="middle">?</text>');
const gull=svg(path('M31 27Q19 7 2 11Q10 14 15 24L9 23Q14 31 26 36L16 45L32 42Q48 41 50 24Q60 19 62 8Q44 10 39 23Q31 18 31 27','#fff4d9')+path('M2 11Q12 8 18 13L12 19M62 8L55 17L50 11','#75afc3')+path('M44 26L58 30L43 33','#ffb640')+'<circle cx="40" cy="26" r="2" fill="#143357"/>');
add(['5-19','5-20'],'守住鱼币',key=>{
 const fixed=key==='5-20';
 let coins=0,done=false,stolen=false,events=[],stop=0,n=0,total=0,sims=0,simPaid=0;
 const end=()=>{done=true;n++;total+=coins};
 return {
  act(id,v){
   if(id==='reset'){done=false;stolen=false;coins=0;events=[]}
   if(id==='leave')end();
   if(id==='draw'||id==='bag1'||id==='bag2'){
    const result=drawGull(coins,Math.random,id==='draw'?0:+id.at(-1));
    coins=result.balance;stolen=result.gain===0;
    if(!stolen)events.push('＋'+result.gain);
    if(stolen||fixed&&coins>=3)end();
   }
   if(id==='threshold')stop=+v;
   if(id==='batch'){
    for(let i=0;i<100;i++){
     let b=0;
     do{b=drawGull(b).balance}while(b>0&&b<3);
     simPaid+=b;sims++;
    }
   }
  },
  html(){
   const text=stolen?'海鸥叼走了所有钱。':done?'这局带走 '+coins+' 币。':fixed?'挑一个袋子，攒够 3 币就走。':coins?'再挑一袋，还是带钱走？':'挑一袋，或空手离场。';
   const art='<div class="mkScene">'+coin+'<strong>'+coins+' 币</strong>'+gull+'</div>';
   return art+(events.length?'<div class="mkTrail">'+(events.length>6?'… ':'')+events.slice(-6).join('　')+'</div>':'')+status(text)+
    (done?action(reset(),fixed?sample(100):''):action(...range(3).map(i=>btn(i?'bag'+i:'draw',bag+(i+1)+' 号','mkBag')), fixed?'':btn('leave','带钱走','gameGo')))+score(n,total)+
    (fixed?(sims?info('模拟 '+sims+' 局，平均带走 '+fmt(simPaid/sims)+' 币。'):''):done?'<div class="mkPolicy">'+numOptions('threshold','攒够就走',[[0,'试个门槛'],...range(9).slice(1).map(x=>[x,x+' 币'])],stop)+'</div>'+(stop?info('长期平均带走 '+fmt(gullMean(stop))+' 币。'):''):'');
  }
 };
});
})();
