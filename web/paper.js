/* Local-only study sheet. Measure the entire issue before allocating the canvas. */
(()=>{
'use strict';
const W=1080,ink='#283346',coral='#b74434',teal='#125f5a';
const names=['阿橘','栗子','墨点'];
const palette=[['#ffe4b7','#ab461e'],['#c1ede2',teal],['#cedef6','#334881']];
const font=(px,bold=true)=>(bold?'700 ':'500 ')+px+'px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
const metrics=document.createElement('canvas').getContext('2d');
function lines(value,px,bold,width){
 metrics.font=font(px,bold);
 const out=[],measure=s=>metrics.measureText(s).width;
 // Keep fractions, powers and numbers intact. Prefer punctuation at a line end.
 for(const part of value.split('\n')){
  const words=(part.match(/[A-Za-z0-9α-ωΑ-Ω._₀-₉⁰¹²³⁴-⁹%]+(?:[\/^][0-9]+)*|./gu)||[])
   .flatMap(w=>[...w].length>1&&measure(w)>width?[...w]:[w]);
  let start=0;
  while(start<words.length){
   let line='',best=0,penalty=Infinity,end=start;
   for(let j=start;j<words.length;j++){
    line+=words[j];
    const used=measure(line);
    if(used>width)break;
    end=j+1;
    if(end===words.length){best=end;break}
    if(/^[！，。、；：？）》】」”’）,.?!%]$/u.test(words[end])||/^[（《【「“‘(]$/u.test(words[j]))continue;
    if(used<width*.48)continue;
    let score=1-used/width;
    if(/[。，；？！]/u.test(words[j]))score-=.21;
    if(words.length-end<7&&measure(words.slice(end).join(''))<width*.25)score+=.38;
    if(score<penalty){best=end;penalty=score}
   }
   const cut=best||end||start+1;
   const text=words.slice(start,cut).join('').trim();
   if(text)out.push(text);
   start=cut;
  }
 }
 return out;
}
function plan(q,authors,answer){
 const row=window.CatEdits[q.key];
 const commands=[];
 const box=(x,y,w,h,color,stroke='',radius=0)=>commands.push({type:'box',x,y,w,h,color,stroke,radius});
 const pic=(actor,x,y,w,mood=2)=>commands.push({type:'pic',actor,x,y,w,mood});
 const txt=(s,x,y,size,color=ink,bold=true,align='left')=>commands.push({type:'text',s,x,y,size,color,bold,align});
 function block(s,x,y,w,px,lead,color=ink,bold=false){
  for(const line of lines(s,px,bold,w)){txt(line,x,y,px,color,bold);y+=lead}
  return y;
 }
 box(48,52,984,6,ink);
 box(48,65,984,2,ink);
 pic(1,61,81,116,0);
 txt('橘港日报',199,165,83,ink);
 txt('量化猫猫  /  漫画校对室',1015,125,31,teal,true,'right');
 txt('第 '+q.key+' 期    ✦    七岛学习版',1015,172,27,coral,true,'right');
 box(48,209,984,5,ink);
 txt(q.title,64,286,48);
 txt(q.topic,1015,282,26,teal,true,'right');
 let y=block(q.q,64,350,950,33,50)+5;
 const data=[[0,1],[2,3],[5,7]];
 data.forEach(([f,why],i)=>{
  const actor=authors[i],colors=palette[actor];
  const start=y,base=commands.length;
  const x=310;
  y=block(row[f],x,start+61,682,37,52,colors[1],true);
  box(x,y-22,677,2,'#d6cdb8');
  y=block(row[why],x,y+27,682,32,47);
  y=Math.max(start+262,y-3);
  box(48,start,984,y-start,'#fffefa',ink,20);
  box(66,start+18,208,y-start-36,colors[0],'',13);
  commands.splice(base,0,...commands.splice(-2));
  const mid=(start+y)/2;
  pic(actor,88,mid-103,164);
  txt('0'+(i+1)+'   '+names[actor],170,mid+100,29,colors[1],true,'center');
  y+=24;
 });
 if(answer){
  box(48,y+5,984,4,teal);
  y=block('答案　'+q.options[0],66,y+70,946,35,50,teal,true);
  y=block(q.explain,66,y+12,948,31,46)+4;
 }
 box(48,y+6,984,3,ink);
 txt('猫爪编辑部  /  校对完成',56,y+58,26,teal);
 txt('量化猫猫    ✦    '+q.key,1022,y+58,26,ink,true,'right');
 return {width:W,height:y+103,commands};
}
// The standalone edition already has the sheets. On the web, share only
// the requested pictures between panels and the two PNG exporters.
const pictures=new Map();
function readPicture(name){
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='web/story/'+name+'.js';
  script.onload=script.onerror=()=>{
   script.remove();
   if(script.picture)resolve(script.picture);
   else reject(Error('Missing picture: '+name));
  };
  document.head.append(script);
 });
}
function picture(name,sheet){
 if(!pictures.has(name)){
  async function load(){
   const img=new Image();
   img.src=sheet||await readPicture(name);
   await img.decode();
   if(!sheet){
    // A late response only paints elements still showing this exact scene.
    const css=document.createElement('style');
    css.textContent='[data-story="'+name+'"]{--story-picture:url("'+img.src+'")}';
    document.head.append(css);
   }
   return img;
  }
  pictures.set(name,load().catch(load).catch(error=>{pictures.delete(name);throw error}));
 }
 return pictures.get(name);
}
function tile(name){
 // Art is decorative. Keep the exercise usable if both requests fail.
 picture(name).catch(()=>{});
 return 'data-story="'+name+'"';
}
async function draw(q,authors,answer){
 const {width,height,commands}=plan(q,authors,answer);
 const sheet=window.CatPressArt;
 await Promise.all(commands.filter(t=>t.type==='pic').map(async t=>{
  t.image=await picture(sheet?'press':'press-'+t.actor+'-'+t.mood,sheet);
 }));
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=height;
 const c=canvas.getContext('2d');
 c.fillStyle='#fff6df';c.fillRect(0,0,width,height);
 c.fillStyle='#dbc99a';
 for(let x=12;x<width;x+=16)for(const yy of [14,26,height-14,height-26])c.fillRect(x,yy,4,4);
 c.imageSmoothingQuality='high';
 for(const t of commands){
  const {type,x,y,w,h,color}=t;
  if(type==='text'){
   c.font=font(t.size,t.bold);c.fillStyle=color;c.textAlign=t.align;
   c.fillText(t.s,x,y);
  }else if(type==='box'){
   c.beginPath();c.roundRect(x,y,w,h,t.radius);c.fillStyle=color;c.fill();
   if(t.stroke){c.strokeStyle=t.stroke;c.lineWidth=4;c.stroke()}
  }else{
   c.save();c.beginPath();c.roundRect(x,y,w,w,15);c.clip();
   const side=t.image.naturalWidth/(sheet?3:1),step=sheet?side:0;
   c.drawImage(t.image,step*t.mood+3,step*t.actor+3,side-6,side-6,x,y,w,w);c.restore();
  }
 }
 return canvas;
}
function preview(q,authors){
 return previewPNG('收藏这期橘港日报','附上答案与完整推导','量化猫猫-橘港日报-'+q.key,checked=>draw(q,authors,checked));
}
// The newspaper and the theatre ticket share the offline PNG viewer.
function previewPNG(title,option,filename,paint){
 const d=window.CatStudy.pop(title,'newsPreview',
  '<div class="newsTools"><label><input type="checkbox" data-include-answer>'+option+'</label>'+
  '<a hidden data-save-paper>保存 PNG ↓</a></div>'+
  '<p role="status"></p><button data-zoom-paper aria-pressed="false" aria-label="放大或缩小预览图" hidden><img alt="图片预览"></button>');
 const img=d.querySelector('img'),check=d.querySelector('input'),save=d.querySelector('a');
 const zoom=d.querySelector('[data-zoom-paper]'),status=d.querySelector('[role=status]');
 save.download=filename+'.png';
 let serial=0,href;
 const release=()=>{if(href)URL.revokeObjectURL(href);href=null};
 d.addEventListener('close',()=>{serial++;release()},{once:true});
 zoom.onclick=()=>zoom.setAttribute('aria-pressed',String(zoom.getAttribute('aria-pressed')!=='true'));
 async function render(){
  const gen=++serial;
  save.hidden=zoom.hidden=true;status.textContent='排版中…';
  release();
  try{
   const canvas=await paint(check.checked);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
   if(!d.open||gen!==serial)return;
   if(!blob)throw Error('No image');
   img.src=save.href=href=URL.createObjectURL(blob);
   save.hidden=zoom.hidden=false;
   status.textContent='点图片放大，手机也能长按保存。';
  }catch{
   if(d.open&&gen===serial)status.textContent='这次没能生成图片。请关闭预览后重试，练习记录会保留。';
  }
 }
 check.onchange=render;render();
 return d;
}
window.CatPaper={preview,plan,draw,previewPNG,lines,font,tile,picture};
})();


;
