// Rebuild only when the original sheets change. Requires sharp.
// Each script holds one image as a data URL, so exported PNGs work on file:// too.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name));
function sheet(name){
 const data=read(name+'-art.js').toString().match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/);
 if(!data)throw Error('Missing artwork in '+name+'-art.js');
 return Buffer.from(data[1],'base64');
}
async function buildStoryPacks(out=path.join(__dirname,'web','story')){
 const sharp=require('sharp');
 fs.mkdirSync(out,{recursive:true});
 async function split(source,cols,rows,size,name){
  const {width,height}=await sharp(source).metadata();
  const x=i=>Math.round(i*width/cols),y=j=>Math.round(j*height/rows);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const tile=await sharp(source)
    .extract({left:x(i),top:y(j),width:x(i+1)-x(i),height:y(j+1)-y(j)})
    .resize({width:size,withoutEnlargement:true})
    .webp({quality:86,effort:6}).toBuffer();
   const script='document.currentScript.picture="data:image/webp;base64,'+tile.toString('base64')+'";\n';
   fs.writeFileSync(path.join(out,name(j,i)+'.js'),script);
  }
 }
 // Keep about 2x the largest rendered size for portraits and the original
 // resolution for the landscape backgrounds on the theatre ticket.
 await split(sheet('press'),3,3,328,(actor,mood)=>'press-'+actor+'-'+mood);
 await split(sheet('stage'),2,4,627,(row,col)=>'stage-'+(row*2+col+1));
 await split(read('director.webp'),2,2,232,(row,col)=>'director-'+(row*2+col));
}
module.exports=buildStoryPacks;
if(require.main===module)buildStoryPacks().catch(e=>{console.error(e);process.exitCode=1});
