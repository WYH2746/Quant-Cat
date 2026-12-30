'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const main = read('index.html');
const bank = JSON.parse(main.split('<script id="bank" type="application/json">')[1].split('</script>')[0]);
const clues = JSON.parse(read('detective.js').split('window.CatClues=')[1].split(';')[0]);
const Market = require('../js/market.js'), Walk = require('../js/walk.js'), Hedge = require('../js/hedge.js');
const context = {window:{}};
vm.runInNewContext(read('plain-view.js'), context);
const view = context.window.CatPlainView;

function short(s, key, max = 50) {
  assert.ok(s && [...s].length <= max, key + ' ' + s);
  const parts = s.match(/[^。！？]+[。！？]/gu) || [];
  assert.equal(parts.join(''), s);
  assert.ok(parts.length <= 2 && parts.every(line => [...line].length <= 34), key + ' ' + s);
  assert.doesNotMatch(s, /NaN|undefined|Infinity|\uFFFD|;;|\d\.\d{6}/);
}

test('Every original distractor gets its own short, intact explanation', () => {
  const seen = new Set(), counts = {};
  for (const q of bank) {
    const key = q.ch + '-' + (counts[q.ch] = (counts[q.ch] || 0) + 1);
    assert.equal(clues[key].length, q.options.length - 1);
    for (const text of clues[key]) {
      short(text, key, 40);
      assert.ok(!seen.has(text), key);
      seen.add(text);
      const html = view.feedback(text, key);
      assert.equal(html.replace(/<[^>]+>/g, '').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&'), text);
    }
  }
  assert.equal(seen.size, 1392);
  assert.equal(Object.keys(clues).length, bank.length);
});

test('The joint probability in 5-38 is distinguished from the conditional answer', () => {
  const q = bank.filter(q => q.ch === 5)[37];
  assert.equal(q.options[3], '1/5');
  assert.match(clues['5-38'][2], /4\/15.*3\/6.*2\/15.*除以.*全红/);
  assert.equal((4/15)*(3/6), 2/15);
  assert.ok(Math.abs((2/15)/(2/6) - 2/5) < 1e-12);
  assert.equal(q.options[0], '2/5');
});

const lab = vm.runInNewContext(main.match(/const num=n=>[^\n]+\nconst team=[^\n]+/)[0] + '\n' +
  main.match(/function labRetry\([\s\S]*?\n}/)[0] + '\nlabRetry');

test('Experiment feedback follows the actual route, rectangle, price, chance and holdings', () => {
  assert.match(lab(0,{a:0, spent:24, route:[12,12]}), /送灯回来.*12/);
  assert.match(lab(0,{a:15, spent:25, route:[8,1,12,1,3]}), /超时 3.*8 分和 12 分/);
  assert.match(lab(1,{a:5}), /5×7＝35.*5.5×6.5/);
  assert.match(lab(1,{a:9}), /9×3＝27.*8.5×3.5/);
  assert.match(lab(2,{a:4.1}), /41 币.*偏低/);
  assert.match(lab(3,{a:50}), /下一步/);
  assert.match(lab(4,{a:.5,b:-2}), /多 1 币.*调现金/);
  assert.match(lab(4,{a:-.25,b:10}), /-2 币.*增加/);
  for (let i=1;i<5;i++) {
    const [min,max,scale,correct] = [[1,11,2,6],[0,16,10,5],[0,100,1,40],[-1,1,4,.5]][i-1];
    for(let n=min*scale;n<=max*scale;n++) {
      const a=n/scale;
      if(i!==4 && a===correct)continue;
      for(let b=-10;b<=10;b+=.5) {
        if(i!==4 && b!==0 || i===4 && a===correct && b===-3)continue;
        short(lab(i,{a,b}), 'lab-'+(i+2), 60);
      }
    }
  }
});

test('Stall instructions distinguish incomplete selections, losses and all 35 other intervals', () => {
  assert.match(lab(5, {a:-1,b:-1}), /点同一天两次/);
  for (let a=0; a<8; a++) {
    assert.match(lab(5,{a,b:-1}), new RegExp('第 '+(a+1)+' 天'));
    for (let b=a;b<8;b++) {
      if(a===2 && b===5)continue;
      short(lab(5,{a,b}), 'day '+a+'..'+b, 55);
    }
  }
  assert.match(lab(5,{a:2,b:2}), /第 4 天.*第 5 天/);
  assert.match(lab(5,{a:2,b:7}), /9−6＝3/);
});

test('All 24 trading levels point to the next comparison and never accept an incorrect attempt', () => {
  for(const bonus of [false,true]) {
    for(let i=0;i<4;i++) {
      const w=Walk.level(i,bonus), h=Hedge.level(i,bonus), m=Market.level(i,bonus);
      for (const g of [0,100]) short(Walk.check(w,g).feedback,w.title);
      for (const qty of [-1,0,1]) short(Hedge.check(h,qty,0).feedback,h.title);
      if(i<3) {
        for(const g of [0,i===1?100:Math.max(...m.x)])short(Market.check(m,g).feedback,m.title,55);
      } else {
        for(let t=0;t<2;t++)for(let j=0;j<3;j++){
          const guess = m.policy.map(row=>row.slice());
          guess[t][j] = !guess[t][j];
          const r = Market.check(m,guess);
          assert.equal(r.ok,false);
          assert.deepEqual(r.cell,[t,j]);
          short(r.feedback,m.title,55);
          assert.ok(r.feedback.includes(m.names[j]) && r.feedback.includes(m.thresholds[t]+' 币'));
        }
      }
    }
  }
});
