'use strict';
// Publish within the same directory only after the entire offline edition
// has been written. A failed rebuild must not truncate the previous HTML.
function saveEdition(file,html,io=require('node:fs')){
 const tmp=file+'.'+process.pid+'.part';
 const fd=io.openSync(tmp,'wx');
 try{
  try{
   io.writeFileSync(fd,html,'utf8');
   if(io.fstatSync(fd).size!==Buffer.byteLength(html,'utf8'))throw Error('Incomplete offline HTML');
   io.fsyncSync(fd);
  }finally{
   io.closeSync(fd);
  }
  io.renameSync(tmp,file);
 }catch(error){
  try{io.unlinkSync(tmp)}catch{/* Preserve the original write failure. */}
  throw error;
 }
}
module.exports=saveEdition;

