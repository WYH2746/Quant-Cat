// Rebuild web thumbnails with `node build-thumbnails.cjs` (sharp 0.35.5).
// Commit the generated files so regular builds and the offline edition need no sharp install.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const dest = path.join(__dirname, 'assets', 'thumb');
const open = file => sharp(path.join(__dirname, file));
async function save(source, name, width, quality = 86) {
  const result = await source.resize({width, withoutEnlargement:true})
    .webp({quality, effort:6, smartSubsample:true})
    .toFile(path.join(dest, name+'.webp'));
  console.log(name, result.width+'x'+result.height, result.size+' bytes');
}

async function main() {
  fs.mkdirSync(dest, {recursive:true});
  await save(open('atlas.png'), 'map-mobile', 768, 84);
  await save(open('atlas.png'), 'map', 1020);
  await save(open('atlas.png'), 'map-hd', 1536, 84);

  // The 4x4 sheet is only shown at full size inside the medal album.
  await save(open('medals.png'), 'medals', 272);
  await save(open('medals.png'), 'medals-large', 1024, 88);

  // Match the original CSS background-size and background-position so the
  // small gutters of the 2x3 sheet stay outside each chapter's frame.
  const scenes = open('assets/scenes.png');
  const {width:w, height:h} = await scenes.metadata();
  const width = Math.round(w / 2.01), height = Math.round(h / 3.03);
  const chapters = [1,2,3,5,6,7];
  for (const [i, chapter] of chapters.entries()) {
    const left = Math.round((w-width) * [0.003,0.997][i%2]);
    const top = Math.round((h-height) * [0.002,0.497,0.995][Math.floor(i/2)]);
    await save(scenes.clone().extract({left, top, width, height}), 'chapter-'+chapter, 448);
  }
  await save(open('assets/harbor.png'), 'chapter-4', 600);

  // The trading desk reuses chapter 4 on phones and a larger banner on wide screens.
  await save(open('assets/harbor.png'), 'harbor', 1320);
  await save(open('crew.png'), 'crew', 576);
  await save(open('classroom.webp'), 'classroom', 448);
  await save(open('lens.webp'), 'lens', 352);
}

main().catch(error => {console.error(error);process.exitCode = 1;});
