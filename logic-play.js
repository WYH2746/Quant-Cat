// Small experiments in logic and geometry. Moves never pick a quiz answer.
(()=>{
'use strict';
const span=n=>Array.from({length:n},(_,i)=>i);
const sum=a=>a.reduce((t,x)=>t+x,0);
const random=n=>Math.floor(Math.random()*n);
const mod=(x,m)=>(x%m+m)%m;
const clip=(x,a,b)=>Math.max(a,Math.min(b,x));
const change=(a,i,v)=>a.map((x,j)=>i===j?v:x);
const toggle=(a,i)=>a.includes(i)?a.filter(j=>j!==i):[...a,i];
const swap=(a,i,j)=>a.map((v,k)=>k===i?a[j]:k===j?a[i]:v);
const yes=state=>'aria-pressed="'+!!state+'"';
const lock=state=>state?'disabled':'';
const label=name=>'aria-label="'+name+'"';
const btn=(key,html,style='',attrs='')=>'<button type="button" data-lp-act="'+key+'" class="'+style+'" '+attrs+'>'+html+'</button>';
const row=(...list)=>'<div class="gameActions">'+list.join('')+'</div>';
const status=s=>'<div class="gameStatus" role="status">'+s+'</div>';
const grid=(n,cells,style='')=>'<div class="lpGrid '+style+'" style="--lpCols:'+n+'">'+cells.map(x=>String(x).startsWith('<')?x:'<span>'+x+'</span>').join('')+'</div>';
const restart=()=>btn('reset','重来','gameQuiet');
const choose=(key,values,value,name)=>'<select data-lp-select="'+key+'" '+label(name)+'>'+values.map((v,i)=>'<option value="'+i+'" '+(i===value?'selected':'')+'>'+v+'</option>').join('')+'</select>';
const nudge=(key,name,caption,down,up)=>row(btn(key+'0','−','lpStep',label('减少'+name)+' '+lock(!down)),'<strong>'+caption+'</strong>',btn(key+'1','＋','lpStep',label('增加'+name)+' '+lock(!up)));
const svg=(body,box='0 0 100 100')=>'<svg viewBox="'+box+'" aria-hidden="true">'+body+'</svg>';
const colors=['#fb9085','#76bcff','#ffdc74','#9be6a3','#d4abff'];
function board(root,make,view,act,undo=false){
 const past=[];
 let s=make();
 function draw(focus,key){
  root.innerHTML='<div class="lpPlay">'+view(s)+(undo?row(btn('back','撤销','gameQuiet',lock(!past.length)),restart()):'')+'</div>';
  if(!focus)return;
  const el=root.querySelector('[data-lp-'+(key?'select':'act')+'="'+focus+'"]:enabled')||root.querySelector('button.gameGo:enabled,button:enabled');
  el?.focus({preventScroll:true});
 }
 function move(id,focus,key=''){
  if(id==='back'){if(!past.length)return;s=past.pop()}
  else if(id==='reset'){s=make();past.length=0}
  else{
   const next=act(s,id);
   if(!next||next===s)return;
   if(undo){if(past.length>=256)past.shift();past.push(s)}
   s=next;
  }
  draw(focus,key);
 }
 root.onclick=e=>{
  const b=e.target.closest('[data-lp-act]');
  if(b&&!b.disabled)move(b.dataset.lpAct,e.detail===0?b.dataset.lpAct:'');
 };
 root.onchange=e=>{
  const key=e.target.dataset.lpSelect;
  if(key)move(key+e.target.value,key,true);
 };
 draw();
}

// Four equally likely trials. Swapping row two preserves both marginal probabilities.
function trials(root,q){
 const walks=q.key==='1-3',types=walks?['←','→']:['准时','迟到'],first=[0,0,1,1];
 board(root,()=>({second:[0,1,0,1],pick:null}),s=>{
  const match=i=>walks?first[i]!==s.second[i]:!first[i]&&!s.second[i];
  const heads=['',...span(4).map(i=>'第'+(i+1)+'种')];
  const line=[walks?'第一步':'甲船',...first.map(x=>'<b>'+types[x]+'</b>')];
  const buttons=[walks?'第二步':'乙船',...s.second.map((x,i)=>btn('swap'+i,types[x],'',yes(s.pick===i)+' '+label('第'+(i+1)+'种，'+types[x])))];
  const result=[walks?'回原点':'都准时',...first.map((_,i)=>match(i)?'<b>✓</b>':'—')];
  const probability=first.filter((_,i)=>match(i)).length*25;
  return status('四列机会相同，'+(walks?'回原点':'两船都准时')+'的概率是 '+probability+'%。')+
   grid(5,[...heads,...line,...buttons,...result],'lpTrials')+
   row(s.pick===null?'点两格，交换'+(walks?'第二步的方向':'乙船的到港情况')+'。':'再选一格交换。',restart());
 },(s,id)=>{
  const i=+id.slice(4);
  return s.pick===null?{...s,pick:i}:{second:swap(s.second,s.pick,i),pick:null};
 });
}
function coinReports(root){
 const pairs=['正正','正反','反正','反反'];
 board(root,()=>({out:[],check:false}),s=>{
  const remaining=4-s.out.length;
  const note=!s.check?'划掉与船长的话矛盾的结果。':s.out.some(i=>i!==3)?'出现过正面，哪怕只有一次，也得保留。':!s.out.includes(3)?'还留着一次正面都没出现的结果。':'剩下 3 种等可能的结果，只有 1 种是正正。';
  return grid(4,pairs.map((p,i)=>btn('pair'+i,p.split('').map(c=>'<span>'+c+'</span>').join(''),'lpPair '+(s.out.includes(i)?'lpOff':''),yes(s.out.includes(i))+' '+label(p+(s.out.includes(i)?'，已划掉':'')))))+
   status(note)+row('还剩 '+remaining+' 种',btn('verify','核对','gameGo'),restart());
 },(s,id)=>id==='verify'?{...s,check:true}:{out:toggle(s.out,+id.slice(4)),check:false});
}

function theft(n,grab){
 // Passing once does not remove the lead cat from a later round.
 const safe=n%2===1;
 if(grab)return safe?'你戴到最后。':'下一只猫抢走金冠，你变成了木偶。';
 return safe&&n>1?'第二只猫抢走金冠，安全戴到最后。':'这一轮没人抢，金冠留在木偶头上。';
}
function crown(root,q,kit){
 const crownIcon=svg('<path d="M5 10L30 26L49 3L69 26L94 10L84 49H15Z" fill="#ffce56" stroke="#6c452a" stroke-width="4"/><path d="M18 40H82" stroke="#fff9bd" stroke-width="6"/><path d="M49 12L57 23L49 34L41 23Z" fill="#ff6f63"/>','0 0 100 54');
 board(root,()=>({n:17,grab:null}),s=>{
  const win=s.n%2===1,hold=s.grab===null?0:s.grab?win?1:2:win&&s.n>1?2:0;
  const display=['木偶','你','第二只'].slice(0,s.n>1?3:2).map((who,i)=>{
   const lost=i===0||i===1&&s.grab&&!win;
   return '<div class="lpRoyal '+(lost?'lpPuppet':'')+'">'+(i===hold?crownIcon:'')+kit.cat([3,0,1][i])+(i===1&&lost?'变成木偶':who)+'</div>';
  }).join('');
  return nudge('size','排队的猫','队里有 '+s.n+' 只猫',s.n>1,s.n<17)+'<div class="lpCourt">'+display+'</div>'+
   row(btn('take','抢金冠','',yes(s.grab===true)),btn('pass','这次不抢','',yes(s.grab===false)))+
   status(s.grab===null?'你排在第一，其他猫都按规则决定。':theft(s.n,s.grab));
 },(s,id)=>id.startsWith('size')?{n:s.n+(id==='size1'?1:-1),grab:null}:{...s,grab:id==='take'});
}

const dates=[[3,1],[3,2],[3,3],[4,1],[4,4],[5,2],[5,3],[5,4],[5,5]];
function dateKeep(still,step){
 const same=(i,k)=>still.filter(j=>dates[j][k]===dates[i][k]);
 return still.filter(i=>step===0?same(i,0).length>1&&same(i,0).every(j=>same(j,1).length>1):same(i,step===1?1:0).length===1);
}
function calendar(root){
 const lines=['甲说，我猜不到，也确定乙猜不到。','乙说，那我知道是哪天了。','甲说，现在我也知道了！'];
 const wrong=['5 日只出现一次。知道月份的甲能排除乙拿到 5 日吗？','乙只知道几号，同一天还有几个月可选？','甲只知道月份，这个月还剩几天？'];
 board(root,()=>({still:span(9),out:[],step:0,msg:''}),s=>{
  const done=s.step===3;
  return status(done?'只剩 '+dates[s.still[0]].join(' 月 ')+' 日。':lines[s.step])+
   [3,4,5].map(m=>grid(6,['<b>'+m+' 月</b>',...span(5).map(d=>{
    const i=dates.findIndex(([a,b])=>a===m&&b===d+1);
    return i===-1?'':btn('date'+i,(d+1)+' 日',s.out.includes(i)||!s.still.includes(i)?'lpOff':done?'lpKept':'','style="grid-column:'+(d+2)+'" '+yes(s.out.includes(i))+' '+lock(done||!s.still.includes(i))+' '+label(m+' 月 '+(d+1)+' 日'));
   })],'lpDate')).join('')+
   (s.msg?status(s.msg):'')+row(done?'':'点日期划掉',done?'':btn('check','核对','gameGo'),restart());
 },(s,id)=>{
  if(id!=='check')return {...s,out:toggle(s.out,+id.slice(4)),msg:''};
  const keep=dateKeep(s.still,s.step);
  if(s.still.some(i=>keep.includes(i)===s.out.includes(i)))return {...s,msg:wrong[s.step]};
  return {still:keep,step:s.step+1,out:[],msg:''};
 });
}

function coord(i,n){return [i%n,Math.floor(i/n)%n,Math.floor(i/n/n)]}
function shade(i,n){
 const r=n===4?1:2;
 return sum(coord(i,n).map(x=>Math.floor(x/r)))%2;
}
function beam(a,b,n){
 const x=coord(a,n),y=coord(b,n),len=n===4?2:4;
 if(x.filter((v,j)=>v!==y[j]).length!==1||sum(x.map((v,j)=>Math.abs(v-y[j])))!==len-1)return [];
 return span(len).map(i=>a+i*(b-a)/(len-1));
}
function cargo(root,q){
 const small=q.key==='2-11',n=small?4:6,blocked=small?[0,15]:[];
 const all=span(n**3).filter(i=>!blocked.includes(i)),layers=span(n);
 const size=small?2:4;
 board(root,()=>({layer:0,chosen:null,used:[],msg:''}),s=>{
  const cells=s.used.flat(),free=all.filter(i=>!cells.includes(i)),light=sum(free.map(i=>shade(i,n)));
  const outOfPairs=light===0||light===free.length;
  const matrix=span(n*n).map(j=>{
   const i=n*n*s.layer+j,occupied=s.used.findIndex(v=>v.includes(i)),invalid=blocked.includes(i);
   const valid=s.chosen!==null&&beam(s.chosen,i,n).length===size&&beam(s.chosen,i,n).every(k=>free.includes(k));
   const [x,y,z]=coord(i,n);
   const tag=(z+1)+' 层 '+(y+1)+' 行 '+(x+1)+' 列，'+(invalid?'缺口':occupied!==-1?(s.chosen===null?'取回第 '+(occupied+1)+' 根':'已占用'):shade(i,n)?'浅色':'深色');
   return btn('slot'+i,invalid?'×':occupied!==-1?(occupied+1):valid?'＋':'','lpBlock '+(invalid?'lpHole':occupied!==-1?'lpWood':shade(i,n)?'lpPale':'lpDeep'),lock(invalid||outOfPairs&&occupied<0)+' '+yes(i===s.chosen)+' '+label(tag));
  });
  const handle=s.chosen===null?'点木'+(small?'条':'梁')+'两端的格子，可跨层放置。':'起点在第 '+(coord(s.chosen,n)[2]+1)+' 层，再选终点。';
  const reason=light===free.length?'没有深色格了，余下的浅色格不能配对。':!light?'没有浅色格了，剩下的格子放不下木梁。':'';
  return grid(n,layers.map(i=>btn('layer'+i,(i+1)+'层','',yes(i===s.layer))),'lpLayers')+
   grid(n,matrix,'lpHold lpHold'+n)+(s.used.length?status('已放 '+s.used.length+' 根，余下深色 '+(free.length-light)+' 格，浅色 '+light+' 格。'):'')+status(reason||s.msg||handle);
 },(s,id)=>{
  if(id.startsWith('layer'))return {...s,layer:+id.slice(5),msg:''};
  const i=+id.slice(4),piece=s.used.findIndex(v=>v.includes(i));
  if(piece>=0&&s.chosen!==null)return {...s,msg:'终点已占用，请换一个格子。'};
  if(piece>=0)return {...s,used:s.used.filter((_,j)=>j!==piece),chosen:null,msg:''};
  if(s.chosen===null||s.chosen===i)return {...s,chosen:i===s.chosen?null:i,msg:''};
  const next=beam(s.chosen,i,n);
  if(!next.length)return {...s,msg:'从起点起，要沿同一直线占 '+size+' 格。'};
  if(next.some(k=>blocked.includes(k)||s.used.flat().includes(k)))return {...s,msg:'中间有格子被占了。'};
  return {...s,chosen:null,used:[...s.used,next],msg:'这一根占了 '+size/2+' 格深色和 '+size/2+' 格浅色。'};
 },true);
}

const reports=[11,29,17,33,15];
function wages(sent,mode){
 const fixed=[13,26,19,30,17];
 const left=i=>sent[(i+4)%5];
 const pay=mode===-1?reports.map((x,i)=>x-sent[i]+left(i)):fixed;
 const out=pay.map((v,i)=>v+[sent[i]-left(i),sent[i]+left(i),-sent[i],2*sent[i]-left(i)][Math.max(mode,0)]);
 return {pay,out};
}
function circle(root,q,kit){
 const fixed=q.key==='2-17';
 board(root,()=>({sent:[2,5,4,3,1],pick:0,mode:fixed?-1:1}),s=>{
  const {pay,out}=wages(s.sent,s.mode),who='甲乙丙丁戊',j=s.pick,n=s.sent[j],recv=(j+1)%5;
  const bar=['',...span(5).map(i=>btn('cat'+i,kit.cat(i)+who[i],'lpPayCat',yes(i===j)))];
  return (fixed?'':row('报数公式',choose('how',['s＋a−b','s＋a＋b','s−a','s＋2a−b'],s.mode,'报数公式')))+
   grid(6,[...bar,'传出',...s.sent,'日薪',...pay,'报数',...out].map(x=>typeof x==='number'?'<span>'+x+'</span>':x),'lpPay')+
   nudge('inc','传出数',who[j]+'传给'+who[recv]+' '+n,n>-5,n<5)+
   status(fixed&&!s.changed?'改动传出的数，看看谁的日薪会变。':'总日薪 '+sum(pay)+' 币，报数之和 '+sum(out)+'。');
 },(s,id)=>{
  if(id.startsWith('cat'))return {...s,pick:+id.slice(3)};
  if(id.startsWith('how'))return {...s,mode:+id.slice(3)};
  const next=change(s.sent,s.pick,s.sent[s.pick]+(id==='inc1'?1:-1));
  if(fixed&&wages(next,-1).pay.some(x=>x<0))return s;
  return {...s,sent:next,changed:true};
 });
}
const cards=span(12).map(i=>i+1);
function inventory(missing){
 const rest=cards.filter(i=>!missing.includes(i)),total=sum(rest);
 return [[total,sum(rest.map(i=>i*i))],[total,total/rest.length],[total,rest.length],[Math.min(...rest),Math.max(...rest)]];
}
function sameResult(missing,k){
 const tag=inventory(missing)[k].join();
 return cards.flatMap(i=>cards.filter(j=>j>i).map(j=>[i,j])).filter(v=>inventory(v)[k].join()===tag);
}
function missing(root,q){
 const test=q.key==='2-61';
 board(root,()=>({hidden:[],mode:1}),s=>{
  const {hidden,mode}=s,full=hidden.length===2,values=inventory(hidden),[a,b]=values[0];
  const selectors=['和、平方和','和、平均值','和、个数','最小值、最大值'];
  const title=test?row('用 12 个号试',choose('stats',selectors,mode,'记录哪两项')):'';
  let msg='点两张船牌，假设它们丢了。';
  if(full&&test){
   const cases=sameResult(hidden,mode),other=cases.find(v=>v.some(x=>!hidden.includes(x)));
   msg=other?'缺 '+other.join(' 和 ')+'，记录也相同。共有 '+cases.length+' 种可能。':'这次的记录只对应一对缺号。';
  }
  if(full&&!test)msg=a===65&&b===553?'两项都对上了。':a===65?'和对了，平方和还没对上。':'剩下的号码之和还不是 65。';
  return title+grid(6,cards.map(i=>btn('card'+i,i,hidden.includes(i)?'lpOff':'',yes(hidden.includes(i)))))+
   row(test?selectors[mode]+'　'+values[mode].map(x=>Number(x.toFixed(3))).join('，'):'和 '+a+'　平方和 '+b,restart())+status(msg);
 },(s,id)=>id.startsWith('stats')?{...s,mode:+id.slice(5)}:{...s,hidden:toggle(s.hidden,+id.slice(4)).slice(-2)});
}
function flags(root){
 board(root,()=>span(5).fill(0),s=>{
  const fail=s.findIndex(n=>n>=3);
  const bays=s.map((n,i)=>{
   const art=svg('<path d="M12 5V92" stroke="#fbe5b8" stroke-width="6"/><path fill="'+colors[i]+'" d="M16 10H94L68 37L94 65H16Z"/>');
   return btn('flag'+i,art+'红蓝黄绿紫'[i]+'<b>'+n+' 面</b>','lpFlag',lock(fail>=0)+' '+yes(i===fail));
  });
  return grid(5,bays)+status(fail<0?'已拿 '+sum(s)+' 面。同色不到 3 面，最多能拿几面？':'第 '+sum(s)+' 面旗让'+'红蓝黄绿紫'[fail]+'旗凑齐了 3 面。');
 },(s,id)=>change(s,+id.at(-1),s[+id.at(-1)]+1),true);
}
function scales(letter,delta){
 return [['ABCD','EFGH'],['ABE','CFI']].map(([l,r])=>delta*(Number(l.includes(letter))-Number(r.includes(letter))));
}
function mystery(root){
 const letters='ABCDEFGHIJKL';
 board(root,()=>({i:-1,d:1,found:[]}),s=>{
  const results=scales(letters[s.i],s.d);
  const illustration=(p,t,k)=>{
   const tilt=s.i<0?0:results[k],left=42+tilt*9,right=42-tilt*9;
   return svg('<path fill="#b2a695" d="M54 61L62 24L70 61Z"/><path stroke="#ffe4a2" stroke-width="3" d="M28 '+(left-18)+'L96 '+(right-18)+'"/>'+
    [[28,left,p],[96,right,t]].map(([x,y,text])=>'<path d="M'+(x-26)+' '+y+'l4 6h44l4-6Z" fill="#ffca72"/><text x="'+x+'" y="'+(y-3)+'" fill="white" text-anchor="middle" font-size="14">'+text+'</text>').join(''),'0 0 124 64');
  };
  const match=results.every(x=>x>0);
  return grid(2,[illustration('ABCD','EFGH',0),illustration('ABE','CFI',1)],'lpScales')+
   grid(6,letters.split('').map((x,i)=>btn('piece'+i,x,'',yes(s.i===i))))+
   row(btn('heavy','偏重','',yes(s.d>0)),btn('light','偏轻','',yes(s.d<0)),restart())+
   status(s.i<0?'假设哪一枚有问题？':match?'两次都是左盘重。':'第 '+(results[0]<=0?1:2)+' 次'+(results[results[0]<=0?0:1]===0?'平衡':'右盘重')+'，和题意不符。')+
   (s.found.length?status('符合记录的有 '+s.found.join('、')+'。'):'');
 },(s,id)=>{
  const i=id.startsWith('piece')?+id.slice(5):s.i,d=id==='heavy'?1:id==='light'?-1:s.d;
  const record=letters[i]+(d===1?'偏重':'偏轻');
  return {i,d,found:scales(letters[i],d).every(x=>x>0)&&!s.found.includes(record)?[...s.found,record]:s.found};
 });
}
function branches(n,k){return [2*k,2*(n-2*k),2*k]}
function pearls(root){
 board(root,()=>({n:36,k:10}),s=>{
  const {n,k}=s,counts=branches(n,k),max=Math.max(...counts);
  return nudge('total','总颗数','共 '+n+' 颗',n>3,n<60)+
   nudge('pan','每盘颗数','每盘 '+k+' 颗，盘外 '+(n-k*2)+' 颗',k>1,k*2+2<=n)+
   grid(3,counts.map((c,i)=>'<div class="lpCount '+(c>27?'lpTooMany':'')+'">'+['左盘重','平衡','右盘重'][i]+'<b>'+c+' 种</b></div>'))+
   status(max>27?'可能性超过 27 种，后三次就分不清。':'最多剩 '+max+' 种可能，没超过 27 种。');
 },(s,id)=>{
  const d=id.endsWith('1')?1:-1,n=s.n+(id.startsWith('total')?d:0);
  return {n,k:Math.min(Math.floor(n/2),s.k+(id.startsWith('pan')?d:0))};
 });
}

// Each cat's guess is computed from observations, never its own hidden hat.
function hatAnswers(hats,m,rule,first){
 const total=sum(hats);
 if(first==null)return hats.map((x,i)=>{
  const seen=total-x;
  return mod([i-seen,-seen,i,seen][rule],m);
 });
 const guesses=[first];
 for(let i=1;i<hats.length;i++){
  const observed=m===3?sum(hats.slice(1))-hats[i]:sum(guesses.slice(1))+sum(hats.slice(i+1));
  guesses.push(mod(first-observed,m));
 }
 return guesses;
}
function hats(root,q,kit){
 const sequential=['2-30','2-49'].includes(q.key),chooseRule=q.key==='2-65';
 const n={'2-30':12,'2-49':15,'2-37':5,'2-65':4}[q.key],m=sequential?n===12?2:3:n;
 const names=m===2?['蓝','红']:m===3?['红','白','蓝']:span(m).map(String);
 const palette=m===2?[colors[1],colors[0]]:m===3?[colors[0],'#fffae7',colors[1]]:colors;
 const setup=()=>({values:span(n).map(()=>random(m)),rule:chooseRule?1:0,first:null,go:false});
 board(root,setup,s=>{
  const {values,rule,first,go}=s;
  const guesses=go?hatAnswers(values,m,rule,first):[];
  const correct=guesses.filter((v,i)=>v===values[i]).length;
  const tiles=values.map((v,i)=>{
   const result=go?'<b class="'+(guesses[i]===v?'lpYes':'lpNo')+'">'+names[guesses[i]]+(guesses[i]===v?'✓':'×')+'</b>':'';
   const tag=(sequential?i+1:i)+' 号，'+names[v]+(go?'，猜'+names[guesses[i]]:'');
   const hat='<span class="lpHat" style="--hat:'+palette[v]+'">'+names[v]+'</span>';
   return btn('hat'+i,hat+kit.cat(i)+'<span>'+(sequential?i+1:i)+'号</span>'+result,'lpKitty',label(tag));
  });
  const signal=sum(values.slice(1))%m;
  const intro=sequential?(m===2?'队尾是 1 号，点猫可换灯色。':'点猫换帽子。红、白、蓝代表 0、1、2。'):'点猫换帽子。';
  const controls=sequential?
   row('1 号喊',...names.map((name,i)=>btn('signal'+i,name,'',yes(first===i))))+
   row(btn('auto',m===2?'按红灯奇偶喊':'按余数喊','gameGo'),btn('shuffle','换一组','gameQuiet')):
   row(chooseRule?choose('formula',['i−S','−S','i','S'],rule,'猜帽色的公式'):'',btn('guess','一起猜','gameGo'),btn('shuffle','换一组','gameQuiet'));
  const detail=m===2?'前方有 '+sum(values.slice(1))+' 盏红灯。1 号喊'+names[first]+'代表'+(first?'奇数':'偶数')+'。':
   m===3?'1 号看到的和除以 3 余 '+signal+'，喊'+names[first]+'代表 '+first+'。':
   '帽色总和 '+sum(values)+' 除以 '+m+' 余 '+sum(values)%m+'。';
  return status(intro)+grid(n>5?m===2?6:5:n,tiles,'lpHats')+controls+(go?status(detail+'猜对 '+correct+' 只。'):'');
 },(s,id)=>{
  if(id==='shuffle')return {...setup(),rule:s.rule};
  if(id==='guess')return {...s,go:true};
  if(id==='auto')return {...s,first:sum(s.values.slice(1))%m,go:true};
  if(id.startsWith('signal'))return {...s,first:+id.at(-1),go:true};
  if(id.startsWith('formula'))return {...s,rule:+id.at(-1),go:false};
  const i=+id.slice(3);
  return {...s,values:change(s.values,i,(s.values[i]+1)%m),go:false,first:null};
 });
}

const dialTicks=cards.map(n=>{
 const a=n*Math.PI/6;
 return {n,x:50+Math.sin(a)*38,y:50-Math.cos(a)*38,h:Math.cos((n-6.5)*Math.PI/6)};
});
function sectors(t){
 const parts=[[],[],[]];
 for(const {n,h} of dialTicks)parts[h>.5?2:h<t?0:1].push(n);
 return parts;
}
function clock(root){
 const cuts=[-.84,-.48,0,.4];
 root.innerHTML='<div class="lpPlay"><div class="lpDial"></div><div class="gameActions"><span>上切线</span><input data-lp-cut type="range" min="0" max="3" value="0" step="1" aria-label="移动上切线"></div><div role="status" class="gameStatus"></div></div>';
 const range=root.querySelector('input'),dial=root.querySelector('.lpDial');
 const line=h=>{
  const y=50+h*38,w=Math.sqrt(46**2-(38*h)**2);
  return '<path d="M'+(50-w)+' '+y+'h'+2*w+'" stroke="#ffe8bb" stroke-width="1.2" transform="rotate(15 50 50)"/>';
 };
 function draw(){
  const t=cuts[+range.value],parts=sectors(t),scores=parts.map(sum);
  const labels=dialTicks.map(({n,x,y,h})=>{
   const color=h>.5?'#ffb66e':h<t?'#a6cef9':'#81f2c7';
   return '<circle cx="'+x+'" cy="'+y+'" r="5.8" fill="'+color+'"/><text x="'+x+'" y="'+(y+2.6)+'" text-anchor="middle" font-size="7.3" fill="#162640" font-weight="bold">'+n+'</text>';
  });
  dial.innerHTML=svg('<circle cx="50" cy="50" r="47" fill="#1a3559" stroke="#ffc866" stroke-width="2"/>'+line(.5)+line(t)+labels.join('')+'<circle cx="50" cy="50" r="1.5" fill="#ffeecc"/>')+
    '<div>'+['上','中','下'].map((word,i)=>'<strong>'+word+'　'+scores[i]+'</strong>').join('')+'</div>';
  range.setAttribute('aria-valuetext','上、中、下各为 '+scores.join('、'));
  root.querySelector('.gameStatus').textContent=new Set(scores).size===1?'三块的和相同！中间是 '+parts[1].join('、')+'。':'移动上切线，让三块的和一样大。';
 }
 range.oninput=draw;draw();
}
function nearest(points){
 let dist=Infinity,pair;
 for(let i=0;i<points.length;i++)for(let j=0;j<i;j++){
  const d=Math.hypot(points[i][0]-points[j][0],points[i][1]-points[j][1]);
  if(d<dist){dist=d;pair=[j,i]}
 }
 return {dist,pair};
}
const lit=(point,center)=>Math.hypot(point[0]-center[0],point[1]-center[1])<=1.43+1e-9;
function square(root,q,kit){
 const search=q.key==='2-47',len=search?10:6;
 // Allow the light to extend past the edge of the deck without clipping it.
 const margin=search?30:12,extent=200+2*margin;
 let points,active=0,pointer=null,lines=false,spot=[1,1],record=0,moved=false;
 const px=x=>12+200*x/len,axis=n=>Array.from({length:n+1},(_,i)=>px(i*len/n));
 const mesh=n=>axis(n).map(x=>'<path stroke="#a6d5ed" stroke-width=".8" opacity=".7" stroke-dasharray="3 3" d="M'+x+' 12v200M12 '+x+'h200"/>').join('');
 const floor=span(10).map(i=>'<path fill="'+(i%2?'#255075':'#204769')+'" d="M12 '+(12+20*i)+'h200v20H12Z"/>').join('');
 root.innerHTML='<div class="lpPlay"><div class="lpDeck" tabindex="0" role="group" '+label(search?'移动探照灯，方向键微调':'五个点，数字键选点，方向键移动')+'></div><div class="gameStatus" role="status"></div>'+row(btn('grid',search?'分成 25 格':'分成 4 格'),btn('reset',search?'换一组':'重新摆','gameQuiet'))+'</div>';
 const panel=root.querySelector('.lpDeck'),grids=root.querySelector('[data-lp-act=grid]'),note=root.querySelector('.gameStatus');
 function reset(){
  if(search){
   // Two points per cell plus one extra. The grid overlay remains optional.
   const cell=random(25);
   points=span(25).flatMap(i=>{
    const slots=span(9),count=i===cell?3:2;
    return span(count).map(()=>{
     const [k]=slots.splice(random(slots.length),1);
     return [i%5*2+.25+.7*(k%3)+.1*Math.random(),Math.floor(i/5)*2+.25+.7*Math.floor(k/3)+.1*Math.random()];
    });
   });
   spot=[1,1];
  }else points=[[1,1],[5,1],[2.5,3],[1,5],[4,4.5]];
  record=0;active=0;moved=false;draw();
 }
 function draw(){
  let art=floor+(lines?mesh(search?5:2):'')+'<rect x="12" y="12" width="200" height="200" fill="none" stroke="#78c3dc" stroke-width="2"/>';
  if(search){
   const cover=points.filter(p=>lit(p,spot)).length;
   if(moved)record=Math.max(record,cover);
   const x=px(spot[0]),y=px(spot[1]);
   art+='<circle cx="'+x+'" cy="'+y+'" r="28.6" fill="#ffe46744" stroke="#ffe467" stroke-width="2"/><path d="M'+(x-5)+' '+y+'h10m-5 -5v10" stroke="#fff6b4" stroke-width="1.5"/>';
   art+=points.map(p=>'<circle cx="'+px(p[0])+'" cy="'+px(p[1])+'" r="3.6" fill="'+(lit(p,spot)?'#fff39e':'#c7e6fa')+'" stroke="#13233f"/>').join('');
   note.textContent=moved?'灯下有 '+cover+' 个标记，最多照到 '+record+' 个。':'拖动探照灯，试着照到 3 个标记。';
  }else{
   const {pair:[a,b],dist}=nearest(points);record=Math.max(dist,record);
   art+='<path d="M'+points[a].map(px).join(' ')+'L'+points[b].map(px).join(' ')+'" stroke="#ffcd6d" stroke-width="3.4"/>';
   art+=points.map(([x,y],i)=>'<circle cx="'+px(x)+'" cy="'+px(y)+'" r="10" fill="'+(i===active?'#ffda7c':'#8ee6dc')+'" stroke="#13233f" stroke-width="1.5"/><text x="'+px(x)+'" y="'+(px(y)+4.5)+'" font-size="13" text-anchor="middle" fill="#12213e">'+(i+1)+'</text>').join('');
   note.textContent='最近两点相距 '+dist.toFixed(2)+' 米。'+(!moved?'拖动五个点试试。':Math.abs(dist*dist-18)<1e-9?'精确值是 3√2 米。':dist<record?'最好 '+record.toFixed(2)+' 米。':'');
  }
  panel.innerHTML=svg(art,[12-margin,12-margin,extent,extent].join(' '));grids.setAttribute('aria-pressed',String(lines));
 }
 const at=e=>{
  const area=panel.getBoundingClientRect();
  return [e.clientX-area.left,e.clientY-area.top].map(x=>clip((extent*x/area.width-margin)*len/200,0,len));
 };
 function move(xy){
  if(search)spot=xy;
  else points[active]=xy.map(v=>Math.round(v*10)/10);
  moved=true;kit.explore();draw();
 }
 panel.onpointerdown=e=>{
  if(pointer!==null||e.button!==0)return;
  const xy=at(e);
  if(!search){
   const gap=points.map(([x,y])=>Math.hypot(x-xy[0],y-xy[1]));
   active=gap.indexOf(Math.min(...gap));
  }
  pointer=e.pointerId;panel.setPointerCapture(pointer);move(xy);
 };
 panel.onpointermove=e=>{if(e.pointerId===pointer)move(at(e))};
 panel.onlostpointercapture=panel.onpointercancel=panel.onpointerup=e=>{if(e.pointerId===pointer)pointer=null};
 panel.onkeydown=e=>{
  if(!search&&/^[1-5]$/.test(e.key)){active=Number(e.key)-1;draw();return}
  const keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],index=keys.indexOf(e.key);
  if(index<0)return;
  e.preventDefault();
  const p=(search?spot:points[active]).slice(),axis=Math.floor(index/2);
  p[axis]=clip(p[axis]+(index%2?1:-1)*(e.shiftKey?1:.1),0,len);move(p);
 };
 grids.onclick=()=>{lines=!lines;draw()};
 root.querySelector('[data-lp-act=reset]').onclick=reset;reset();
}
const registry=[
 ['1-3','走两步',trials],['1-4','筛选硬币结果',coinReports],['1-5','安排到港时间',trials],
 ['2-2','抢金冠',crown],['2-4','排查靠岸日期',calendar],['2-11','摆放木条',cargo],
 ['2-17','传递数字',circle],['2-22','找回船牌',missing],['2-25','取船旗',flags],['2-28','摆放五个点',square],
 ['2-30','传灯色暗号',hats],['2-37','试戴五色帽',hats],['2-39','检验两次称量',mystery],
 ['2-42','摆放木梁',cargo],['2-44','验证报数公式',circle],['2-45','切钟面',clock],['2-47','移动探照灯',square],
 ['2-49','传帽色暗号',hats],['2-57','分配称量次数',pearls],['2-61','试记货单',missing],['2-65','试猜帽色',hats]
];
if(typeof module!=='undefined'&&module.exports){
 module.exports={registry,theft,dateKeep,shade,beam,wages,inventory,sameResult,scales,branches,hatAnswers,sectors,nearest,lit};return;
}
for(const game of registry)window.CatGames.register(...game);
})();
