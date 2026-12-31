(()=>{
'use strict';
const {clamp,fmt,btn,named,top,status,svg,specs,add,mount,setWindow,verdict,drop}=window.CatGames.parts["workshop-logic"];
function testPlane(s){
 const x=s.x*2.4,y=120-s.y*1.2;
 return svg(240,120,'<path d="M0 120L240 0V120Z" fill="#18595e"/>'+
  '<path d="M0 120L240 0" stroke="#74e3c8" stroke-width="2"/>'+
  '<path d="M'+x+' 120V0M0 '+y+'H240" stroke="#a6c9dd" stroke-dasharray="4 4"/>'+
  '<text x="11" y="24" fill="#e1eaff">拒绝</text><text x="192" y="108" fill="#adffeb">接受</text>'+
  '<circle cx="'+x+'" cy="'+y+'" r="6" stroke="#30233c" stroke-width="2" fill="#ffce6b"/>');
}
const startIndex=Object.keys(specs).length;
add('7-23','拖动抽样点',()=>({x:70,y:86,used:false}),s=>[
 top('横坐标 '+fmt(s.x/100),'高度 '+fmt(s.y/50,4))+
 '<div class="wlPlane" data-wl-plane="test">'+testPlane(s)+'</div>',
 verdict(s),
 btn('left','←',false,named('向左'))+btn('right','→',false,named('向右'))+btn('up','↑',false,named('升高'))+btn('down','↓',false,named('降低'))+btn('roll','重抽高度')
],(s,op)=>{
 if(op==='roll')s.y=Math.floor(Math.random()*10000)/100;
 if(op==='left'||op==='right')s.x=clamp(s.x+(op==='left'?-10:10),0,100);
 if(op==='down'||op==='up')s.y=clamp(s.y+(op==='down'?-10:10),0,100);
});
 for(const [id,{title}] of Object.entries(specs).slice(startIndex))window.CatGames.register(id,title,mount);
})();
