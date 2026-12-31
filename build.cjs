// Make a portable, single-file edition with both game modes and embedded art.
// Use an ordinary top-level document in both modes for browser-local progress.
'use strict';
const fs=require('node:fs'), path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const data=file=>'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,file)).toString('base64');
const dist=path.join(__dirname,'dist');
fs.mkdirSync(dist,{recursive:true});
const art='.pupil{background-image:url(data:image/webp;base64,'+fs.readFileSync(path.join(__dirname,'classroom.webp')).toString('base64')+')!important}.mate{background-image:url('+data('crew.png')+')!important}'+'.art.scenes{background-image:url('+data('assets/scenes.png')+')!important}.art.harbor,.sceneArt,.logbook .dusk{background-image:url('+data('assets/harbor.png')+')!important}';
function study(html){
 return html.replace('<link rel="stylesheet" href="study.css">',()=>'<style>'+read('study.css').split('/* web-comic-art */')[0].replace('url(crew.png)','none').replace('url(classroom.webp)','none')+'</style>')
 .replace('<script src="js/mentor.js"></script>',()=>'<script type="text/javascript">'+read('js/mentor.js')+'</script>')
 .replace('<script src="study.js"></script>',()=>'<script type="text/javascript">'+read('study.js')+'</script>');
}
function lessons(html){
 for(const file of ['games.js','algo-play.js','routes-play.js','logic-play.js','math-play.js','prob-play.js','workshop-logic.js','workshop-math.js','workshop-prob.js','workshop-fin.js','crew-games.js','pier-games.js','market-games.js','bridge-game.js','harbor-games.js','more-dock.js','more-fin.js','more-math.js','more-prob.js','shell-games.js','lesson-parts.js','answer-lines.js','figures.js','atlas-ui.js','collection.js','manga.js','post.js','detective.js','proof-pieces.js','puzzle.js','teach-123.js','teach-45.js','teach-67.js','classroom.js','trails-123.js','trails-45.js','trails-67.js','trails.js','chalk-math.js','chalk-123.js','chalk-45.js','chalk-67.js','chalk.js','press-art.js','edit-123.js','edit-45.js','edit-67.js','front-page.js','press.js','stage-123.js','stage-45.js','stage-67.js','stage-book.js','stage-art.js','stage-ticket.js','stage.js','mark-model.js','mark-123.js','mark-45.js','mark-67.js','marks.js','pair-cross.js','pair-123.js','pair-45.js','pair-67.js','pair-book.js','pairs.js','zoom-123.js','zoom-45.js','zoom-67.js','zoom-model.js','zoom.js','plain-123.js','plain-45.js','plain-67.js','lens-123.js','lens-45.js','lens-67.js','plain-extra.js','plain-hints.js','plain-view.js','lens-extra.js','lens-model.js','lens.js']){
  if(!html.includes('<script src="'+file+'"></script>'))continue;
  html=html.replace('<script src="'+file+'"></script>',()=>'<script type="text/javascript">'+read(file)+'</script>');
 }
 for(const file of ['games.css','algo-play.css','routes-play.css','logic-play.css','math-play.css','prob-play.css','workshop-logic.css','workshop-math.css','workshop-prob.css','workshop-fin.css','crew-games.css','pier-games.css','market-games.css','bridge-game.css','harbor-games.css','more-dock.css','more-fin.css','more-math.css','more-prob.css','shell-games.css','manga.css','detective.css','puzzle.css','classroom.css','trails.css','mail-compare.css','chalk.css','press.css','stage.css','marks.css','pairs.css','zoom.css','lens.css','plain-view.css']){
  if(!html.includes('href="'+file+'"'))continue;
  const embedded=read(file).split('/* web-comic-art */')[0].replace(/url\(([a-z-]+\.webp)\)/g,(_,img)=>
   'url(data:image/webp;base64,'+fs.readFileSync(path.join(__dirname,img)).toString('base64')+')');
  html=html.replace('<link rel="stylesheet" href="'+file+'">',()=>'<style>'+embedded+'</style>');
 }
 return html.replace('<link rel="stylesheet" href="atlas-ui.css">',()=>'<style>'+read('atlas-ui.css').replace('url(medals.png)','url('+data('medals.png')+')')+'</style>');
}
require('./build-web.cjs')();
const editionSource=read('index.html').replace(/<script src="web\/core\.js\?v=\w+"><\/script>/,'')
 .replace(/<!-- offline-(?:styles|scripts)([\s\S]*?)-->/g,'$1');
const main=lessons(study(editionSource))
 .replace('<link rel="stylesheet" href="voyage.css">',()=>'<style>'+read('voyage.css').split('/* web-comic-art */')[0].replace('url(atlas.png)','url('+data('atlas.png')+')')+'</style>')
 .replace('<script src="js/sprites.js"></script>',()=>'<script type="text/javascript">'+read('js/sprites.js')+'</script>')
 .replace('url(assets/harbor.png)','none')
 .replace('href="lab.html"','href="#lab"')
 .replace('const webArt=true;','const webArt=false;');
const local=lessons(study(read('lab.html')))
 .replace(' data-web-art','')
 .replace('href="index.html"','href="#map"')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css').split('/* web-comic-art */')[0].replace('url("assets/harbor.png")','none')+'</style>')
 .replace(/<script src="(js\/[a-z]+\.js)"><\/script>/g,(_,name)=>'<script>'+read(name)+'</script>');
if(/src="(atlas-ui|figures|study|manga|post|detective|proof-pieces|puzzle)\.js|href="(atlas-ui|study|manga|detective|puzzle)\.css|url\((?:manga-|postmarks|detectives|graduation)|url\((medals|crew)\.png\)/.test(main+local)||(main+local).includes('url(assets/') || main.includes("preload('scenes',") || /src="js\/|href="style.css"|href="index.html"|href="lab.html"/.test(local+main)) throw Error('Unbundled resource');
if(/<script[^>]+src=|<link rel="stylesheet"|url\([a-z-]+\.webp\)/.test(main+local))throw Error('Unbundled script, style or illustration');
const safe=t=>JSON.stringify(t).replaceAll('<','\\u003c');
const offline='<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>量化猫猫 · 橘港</title></head><body><script>\n'+
  'const edition = location.hash === "#lab" ? '+safe(local)+' : '+safe(main)+';\n'+
  'const graphics = '+safe(art)+';\n'+
  'document.open();document.write(edition.replace("<head>",()=>"<head><style>"+graphics+"</style>"));document.close();\n'+
  'window.addEventListener("hashchange",()=>location.reload());\n'+
  '</script></body></html>';
const output=path.join(dist,'Quant-Cat.html');
require('./save-edition.cjs')(output,offline);
console.log('Offline edition:',output,fs.statSync(output).size,'bytes');
