/* A two-column movie ticket. The chosen variable runs across the page.
   Both the answer key and the blank practice sheet use the same question. */
(()=>{
'use strict';
const {lines,font,previewPNG,picture}=window.CatPaper;
const {combos}=window.CatStageBook;
const title=['原样','只开 A','只开 B','A 和 B'];
const ink='#372b40',red='#8a2846',teal='#0d615d',cream='#fff4db',gold='#ffcd74';
const width=1080;
function plan(q,axis,blank){
 const row=window.CatStages[q.key],list=[];
 const block=(x,y,w,h,color,r=0)=>list.push({type:'box',x,y,w,h,color,r});
 const text=(s,x,y,size,bold=true,color=ink,align='left')=>list.push({type:'text',s,x,y,size,bold,color,align});
 function wrap(s,x,y,w,px,lead,bold=false,color=ink){
  for(const str of lines(s,px,bold,w)){text(str,x,y,px,bold,color);y+=lead}
  return y;
 }
 block(0,0,width,290,ink);
 block(0,290,width,8,gold);
 list.push({type:'pic',ch:q.ch,x:39,y:40,w:418,h:209});
 text('猫猫平行剧场',490,110,67,true,gold);
 text(q.key+'　'+q.title,493,179,41,true,cream);
 text('量化猫猫    /    '+(blank?'空白练习票':'四幕纪念票'),493,235,29,true,'#ffd5d1');
 let y=wrap(row[0],50,367,974,36,55,true);
 for(const i of [1,2]){
  const start=y,index=list.length,col=i===1?teal:red;
  y=wrap(row[i],132,y+52,867,32,47,true,col)+6;
  const h=y-start-18;
  block(46,start,988,h,i===1?'#cbefe3':'#ffdec8',18);
  list.splice(index,0,list.pop());
  text(i===1?'A':'B',85,start+53,36,true,col,'center');
 }
 const ab=axis===1?'A':'B',keep=axis===1?'B':'A';
 text('从左往右打开 '+ab,49,y+53,35,true,red);
 text('每一行，'+keep+' 的状态不变',1028,y+53,29,true,ink,'right');
 y+=86;
 for(const pair of combos(axis)){
  const start=y;
  const heights=pair.map((m,i)=>{
   const x=46+i*506,at=list.length;
   let base=start+62;
   text(title[m],x+29,base,35,true,red);
   if(blank){
    text('我猜',x+29,base+76,32,true,teal);
    block(x+117,base+79,336,2,'#85677b');
    text('理由',x+29,base+150,32,true,ink);
    for(const n of [0,1,2])block(x+28,base+212+57*n,424,2,'#cfc0b2');
    base+=365;
   }else{
    base=wrap(row[m*2+3],x+27,base+61,428,39,55,true,teal);
    block(x+28,base-25,424,2,'#ddc897');
    base=wrap(row[m*2+4],x+27,base+26,428,31,46);
   }
   return {at,h:base-start,x};
  });
  const h=Math.max(...heights.map(t=>t.h));
  for(const entry of heights.reverse()){
   block(entry.x,start,482,h,'#fffef8',21);
   list.splice(entry.at,0,list.pop());
  }
  y+=h+23;
 }
 const start=y,at=list.length;
 if(blank){
  text('打开 '+ab+' 的影响，会随着 '+keep+' 的状态改变吗？',72,y+65,34,true,cream);
  for(const n of [0,1])block(76,y+135+n*55,923,2,'#bca9b2');
  y+=230;
 }else{
  text('✦  阿橘的导演笔记',72,y+61,36,true,gold);
  y=wrap(row[11],72,y+119,928,33,49,false,cream);
 }
 block(46,start,988,y-start,ink,20);
 list.splice(at,0,list.pop());
 text('七岛放映室    /    '+q.key,50,y+68,27,true,red);
 text('量化猫猫    ✦    04',1028,y+68,27,true,red,'right');
 return {width,height:y+118,list};
}
async function draw(q,axis,blank){
 const sheet=window.CatStageArt;
 const art=await picture(sheet?'stage':'stage-'+q.ch,sheet);
 const planData=plan(q,axis,blank);
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=planData.height;
 const c=canvas.getContext('2d');
 c.fillStyle=cream;c.fillRect(0,0,width,canvas.height);
 c.imageSmoothingQuality='high';
 for(const t of planData.list){
  const {x,y,w,h}=t;
  if(t.type==='box'){
   c.beginPath();c.roundRect(x,y,w,h,t.r);c.fillStyle=t.color;c.fill();
  }else if(t.type==='text'){
   c.font=font(t.size,t.bold);c.fillStyle=t.color;c.textAlign=t.align;c.fillText(t.s,x,y);
  }else{
   const a=art.naturalWidth/(sheet?2:1),b=art.naturalHeight/(sheet?4:1),i=sheet?t.ch-1:0;
   c.save();c.beginPath();c.roundRect(x,y,w,h,18);c.clip();
   c.drawImage(art,i%2*a+3,Math.floor(i/2)*b+3,a-6,b-6,x,y,w,h);c.restore();
  }
 }
 for(let x=14;x<width-10;x+=32){
  c.fillStyle=gold;c.fillRect(x,11,17,8);c.fillStyle=red;c.fillRect(x,canvas.height-21,17,8);
 }
 return canvas;
}
function preview(q,axis){
 const name='量化猫猫-平行剧场-'+q.key+'-'+(axis===1?'A':'B');
 const d=previewPNG('收藏四幕票根','留空，自己写答案和理由',name,blank=>draw(q,axis,blank));
 const check=d.querySelector('input');
 check.addEventListener('change',()=>{d.querySelector('a').download=name+(check.checked?'-练习':'')+'.png'});
 return d;
}
window.CatTicket={plan,draw,preview};
})();
