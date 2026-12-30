'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const publish=require('../save-edition.cjs');
// Simulate disk-full, truncated writes and a locked destination without
// exhausting the user's drive or modifying an actual game file.
function drive(failure){
 const entries=new Map([['game.html','previous']]);
 let pending;
 const io={
  openSync(name,flag){assert.equal(flag,'wx');pending=name;entries.set(name,'');return 42},
  writeFileSync(fd,s){
   assert.equal(fd,42);entries.set(pending,failure==='short'?s.slice(0,3):s);
   if(failure==='full')throw Error('ENOSPC');
  },
  fstatSync(){return {size:Buffer.byteLength(entries.get(pending))}},
  fsyncSync(){if(failure==='flush')throw Error('write failed')},
  closeSync(){},
  renameSync(a,b){
   if(failure==='busy')throw Error('locked');
   entries.set(b,entries.get(a));entries.delete(a);
  },
  unlinkSync(a){assert.equal(a,pending);entries.delete(a)}
 };
 return {io,entries};
}
test('offline build preserves the previous edition after disk, flush, short-write or replacement errors',()=>{
 for(const fault of ['full','short','flush','busy']){
  const {io,entries}=drive(fault);
  assert.throws(()=>publish('game.html','新版本 · 🐾',io));
  assert.deepEqual([...entries],[['game.html','previous']]);
 }
});
test('a complete multibyte HTML file replaces the previous edition',()=>{
 const {io,entries}=drive();
 publish('game.html','猫猫平行剧场 · 🐾',io);
 assert.deepEqual([...entries],[['game.html','猫猫平行剧场 · 🐾']]);
});

