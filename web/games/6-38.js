(()=>{
'use strict';
const {clamp,btn,head,note,cells,step,exercise,strike,targets,run}=window.CatGames.parts["workshop-fin"];
function experiment(n){switch(n){
  case 38:return ['行权收付实验',{spot:50,k:40},strike];
}}
for(const n of [38]){
 const [name]=experiment(n);
 window.CatGames.register('6-'+n,name,(root,q,kit)=>run(root,n,kit,experiment));
}
})();
