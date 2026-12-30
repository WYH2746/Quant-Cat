/* Exact fractions for short, typed intermediate results. No expression evaluation. */
((root)=>{
 'use strict';
 function decimal(s){
  const m=/^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))$/.exec(s);
  if(!m)return null;
  const fraction=m[3]||m[4]||'';
  return [(m[1]==='-'?-1n:1n)*BigInt((m[2]||'0')+fraction),10n**BigInt(fraction.length)];
 }
 function parse(raw,percentBlank=false){
  if(typeof raw!=='string'||raw.length>64)return null;
  // Normalize full-width keyboard characters but never merge two separate digits.
  let s=raw.trim().replace(/[！-～]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248))
   .replace(/[−﹣]/g,'-').replace(/[÷⁄∕]/g,'/').replace(/\s*\/\s*/g,'/').replace(/\s+%$/,'%');
  const percent=s.endsWith('%');
  if(percent)s=s.slice(0,-1);
  const parts=s.split('/');
  if(!s||parts.length>2)return null;
  for(const [i,v] of parts.entries()){
   if(v.includes(',')){
    if(!/^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(v))return null;
    parts[i]=v.replaceAll(',','');
   }
  }
  const a=decimal(parts[0]),b=decimal(parts[1]??'1');
  if(!a||!b||b[0]===0n)return null;
  // "□ %" already supplies the unit, so a pasted "25%" means entering 25 there.
  const n=a[0]*b[1],d=a[1]*b[0]*(percent&&!percentBlank?100n:1n);
  return [n,d];
 }
 function equivalent(a,b,percentBlank=false){
  const x=parse(a,percentBlank),y=parse(b,percentBlank);
  if(!x||!y)return null;
  return x[0]*y[1]===x[1]*y[0];
 }
 function numeric(row){
  return row.slice(1,4).every(s=>parse(s)!==null);
 }
 const isPercent=prompt=>/□\s*[%％]/.test(prompt);
 // Compare exact values so a close decimal never triggers a misleading hint.
 function retryClue(raw,answer,percentBlank=false){
  const x=parse(raw,percentBlank),y=parse(answer,percentBlank);
  if(!x||!y||!x[0]||!y[0])return '';
  const a=x[0]*y[1],b=y[0]*x[1];
  if(a===b)return '';
  if(a===-b)return '再看一眼正负号';
  if(percentBlank&&a*100n===b)return '这里填百分号前的数，小数要先乘 100';
  if(!percentBlank&&/\//.test(answer)&&a===b*100n&&!/[%％]$/.test(raw.trim()))return '如果写的是百分数，记得加 %';
  if(/[\/／÷⁄∕]/.test(raw)&&x[0]*y[0]===x[1]*y[1])return '分子和分母写反了吗？';
  return '';
 }
 root.ChalkMath={parse,equivalent,numeric,isPercent,retryClue};
})(typeof window==='undefined'?module.exports:window);
