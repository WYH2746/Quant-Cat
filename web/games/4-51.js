(()=>{
'use strict';
const {list,round,action,row,say,grid,ink,dock}=window.CatGames.parts["more-prob"];
function gates(root,q,kit){
 const visited=new Set();
 let port=0,advance='both';
 function allows(i){return (advance==='b'||i%2===0)&&(advance==='a'||i>=5)}
 dock(root,()=>{
  const pass=[...visited].filter(allows);
  return row(action('a','只查甲闸',advance==='a'),action('both','两闸全查',advance==='both'),action('b','只查乙闸',advance==='b'))+
   grid(4,list(8).map(i=>action(i+1,(i+1)+(visited.has(i+1)?allows(i+1)?' ✓':' ×':''),port===i+1)))+
   row(kit.cat(0),port?ink(port+' 号'+(allows(port)?'放行':'拦下'),allows(port)?'#7beaaf':'#ff9794'):'选个泊位试闯关')+
   (visited.size?say('试过 '+visited.size+' 个泊位，其中 '+pass.length+' 个能通过。'):'');
 },k=>{if(/^[0-9]/.test(k)){port=+k;visited.add(port)}else advance=k});
}
window.CatGames.register("4-51","逐个泊位闯关",gates);

})();
