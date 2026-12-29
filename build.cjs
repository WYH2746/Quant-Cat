// Make a portable, single-file edition with both game modes and embedded art.
// Use an ordinary top-level document in both modes for browser-local progress.
'use strict';
const fs=require('node:fs'), path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const data=file=>'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,file)).toString('base64');
const dist=path.join(__dirname,'dist');
fs.mkdirSync(dist,{recursive:true});
const art='.mate{background-image:url('+data('crew.png')+')!important}'+'.art.scenes{background-image:url('+data('assets/scenes.png')+')!important}.art.harbor,.sceneArt,.logbook .dusk{background-image:url('+data('assets/harbor.png')+')!important}';
function study(html){
 return html.replace('<link rel="stylesheet" href="study.css">',()=>'<style>'+read('study.css').replace('url(crew.png)','none')+'</style>')
 .replace('<script src="study.js"></script>',()=>'<script type="text/javascript">'+read('study.js')+'</script>');
}
function lessons(html){
 for(const file of ['figures.js','atlas-ui.js','manga.js','post.js']){
  html=html.replace('<script src="'+file+'"></script>',()=>'<script type="text/javascript">'+read(file)+'</script>');
 }
 const manga=read('manga.css').replace(/url\(((?:manga-(?:harbor|islands|props)|postmarks)\.webp)\)/g,(_,file)=>'url(data:image/webp;base64,'+fs.readFileSync(path.join(__dirname,file)).toString('base64')+')');
 html=html.replace('<link rel="stylesheet" href="manga.css">',()=>'<style>'+manga+'</style>');
 return html.replace('<link rel="stylesheet" href="atlas-ui.css">',()=>'<style>'+read('atlas-ui.css').replace('url(medals.png)','url('+data('medals.png')+')')+'</style>');
}
const main=lessons(study(read('index.html')))
 .replace('<link rel="stylesheet" href="voyage.css">',()=>'<style>'+read('voyage.css').replace('url(atlas.png)','url('+data('atlas.png')+')')+'</style>')
 .replace('<script src="js/sprites.js"></script>',()=>'<script type="text/javascript">'+read('js/sprites.js')+'</script>')
 .replace('url(assets/harbor.png)','none')
 .replace('href="lab.html"','href="#lab"')
 .replace("preload('scenes','assets/scenes.png');preload('harbor','assets/harbor.png');","art.scenes=true;art.harbor=true;")
 .replace("background:url(assets/'+k+'.png) ","background:none ");
const local=study(read('lab.html'))
 .replace('href="index.html"','href="#map"')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css').replace('url("assets/harbor.png")','none')+'</style>')
 .replace(/<script src="(js\/[a-z]+\.js)"><\/script>/g,(_,name)=>'<script>'+read(name)+'</script>');
if(/src="(atlas-ui|figures|study|manga|post)\.js|href="(atlas-ui|study|manga)\.css|url\((?:manga-|postmarks)|url\((medals|crew)\.png\)/.test(main+local)||(main+local).includes('url(assets/') || main.includes("preload('scenes',") || /src="js\/|href="style.css"|href="index.html"|href="lab.html"/.test(local+main)) throw Error('Unbundled resource');
const safe=t=>JSON.stringify(t).replaceAll('<','\\u003c');
const offline='<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>量化猫猫 · 橘港</title></head><body><script>\n'+
  'const edition = location.hash === "#lab" ? '+safe(local)+' : '+safe(main)+';\n'+
  'const graphics = '+safe(art)+';\n'+
  'document.open();document.write(edition.replace("<head>",()=>"<head><style>"+graphics+"</style>"));document.close();\n'+
  'window.addEventListener("hashchange",()=>location.reload());\n'+
  '</script></body></html>';
const output=path.join(dist,'Quant-Cat.html');
fs.writeFileSync(output,offline);
console.log('Offline edition:',output,fs.statSync(output).size,'bytes');
