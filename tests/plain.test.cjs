'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => readFileSync(path.join(__dirname, '..', name), 'utf8');
const bank = JSON.parse(read('index.html').split('<script id="bank" type="application/json">')[1].split('</script>')[0]);
const ctx = { window: {} };
vm.runInNewContext(read('lesson-parts.js'), ctx);
vm.runInNewContext(read('answer-lines.js'), ctx);
for (const name of ['123', '45', '67', 'extra', 'hints', 'view']) {
  vm.runInNewContext(read('plain-' + name + '.js'), ctx);
}
const { CatPlain: main, CatPlainExtra: extra, CatPlainView: view } = ctx.window;
const all = { ...main, ...extra };
const textOf = html => html.replace(/<[^>]*>/g, '').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&amp;', '&');

test('Answer annotations identify the conclusion in both full and brief readings', () => {
  const entries = Object.entries(ctx.window.CatAnswerLines);
  assert.equal(entries.length, 167);
  for (const [key, n] of entries) {
    assert.ok(Object.hasOwn(main, key), key);
    const lines = view.inline(main[key], key).match(/class="cpLine"/g);
    assert.ok(Number.isInteger(n) && n >= 1 && n <= lines.length, key);
  }
  assert.equal(ctx.window.CatAnswerLines['6-36'], 1);
  assert.equal(ctx.window.CatAnswerLines['3-41'], 3);
  assert.equal(ctx.window.CatAnswerLines['3-67'], undefined);
});

test('All multi-part answers are present in the order shown', () => {
  const entries = Object.entries(ctx.window.CatAnswerParts);
  assert.equal(entries.length, 59);
  for (const [key, phrases] of entries) {
    assert.ok(!ctx.window.CatCompareChoices.includes(key), key);
    assert.ok(phrases.length >= 2, key);
    let start = 0;
    for (const phrase of phrases) {
      const at = main[key].indexOf(phrase, start);
      assert.ok(phrase && at >= start, key + ' ' + phrase);
      start = at + phrase.length;
    }
  }
});

test('Only comparisons retain the option set in the solved question', () => {
  const keep = ctx.window.CatCompareChoices;
  assert.equal(keep.length, 77);
  assert.equal(new Set(keep).size, keep.length);
  for (const key of keep) assert.ok(Object.hasOwn(main, key), key);
  for (const key of ['1-3','2-60','3-20','4-19','5-39','6-52','7-58']) assert.ok(keep.includes(key));
  for (const key of ['1-1','3-67','5-62','7-31']) assert.ok(!keep.includes(key));
});

test('A complete brief can still include a separate activity and a marked answer', () => {
  const { CatCompleteBrief: complete, CatLessonParts: parts } = ctx.window;
  assert.equal(complete.length, 77);
  assert.equal(new Set(complete).size, complete.length);
  for (const key of complete) assert.ok(Object.hasOwn(main, key), key);
  assert.ok(complete.includes('2-18'));
  assert.equal(ctx.window.CatAnswerLines['2-18'], 3);
  assert.equal(complete.filter(key => ctx.window.CatAnswerLines[key]).length, 26);
  assert.equal(parts['2-18'], 'e');
  assert.equal(parts['2-33'], 'c');
  assert.ok(!complete.includes('2-42'), 'a distinct upper-bound proof remains available');
  assert.ok(main['7-63'].includes('(6＋10)÷2＝8 币'));
  assert.match(main['7-63'], /期权值 6 币/);
  assert.match(main['6-19'], /0\.25−0\.22＝0\.03/);
});

test('Plain readings cover each bank question, experiment and trading variant once', () => {
  const counts = {};
  const ids = bank.map(({ ch }) => ch + '-' + (counts[ch] = 1 + (counts[ch] || 0)));
  assert.deepEqual(Object.keys(main).sort(), ids.sort());
  assert.deepEqual(Object.keys(extra).sort(), [
    ...Array.from({ length: 6 }, (_, n) => 'lab-' + (n + 2)),
    ...Array.from({ length: 24 }, (_, n) => 'trade-' + n),
  ].sort());
  assert.equal(new Set(Object.values(all)).size, 494);
});

test('Reading layout preserves short steps and symbols, with complete proof available', () => {
  for (const [key, answer] of Object.entries(all)) {
    const brief = view.brief(key);
    const lines = brief.match(/class="cpLine"/g)?.length;
    assert.ok(lines >= 2 && lines <= 4, key);
    assert.ok([...answer].length <= 90, key);
    assert.equal(textOf(brief), answer, key);
    for (const sentence of answer.match(/[^。！？]+[。！？]?/gu)) {
      assert.ok([...sentence].length <= 36, key + ' ' + sentence);
    }
    assert.ok((brief.match(/data-cp-term=/g) || []).length <= 2, key);
    assert.doesNotMatch(answer, /undefined|NaN|Infinity|\uFFFD/, key);
    const proof = 'x < 1 & "y" > 0\n第二步。';
    assert.equal(textOf(view.review(key, proof)), answer + '看完整推导' + proof, key);
  }
  assert.match(view.inline('宽是 2−y。', '3-11'), /class="cpCalc">2−y<\/span>/);
  assert.doesNotMatch(view.inline('y＝ln x。', '3-1'), />y＝l<\/span>n/);
  assert.equal(view.brief('unknown'), '');
  assert.equal(view.review('unknown', '<img onerror="x">'), '<p class="">&lt;img onerror=&quot;x&quot;&gt;</p>');
  assert.equal(textOf(view.inline('x＜1！为什么？1.2＋0.3＝1.5。', 'demo')), 'x＜1！为什么？1.2＋0.3＝1.5。');
});

test('A number, its unit and punctuation stay together in the short reading', () => {
  const example = '需要 3＋1＋12＋3＋3＝22 分钟。每箱 50÷10＝5 币，平均值为 10÷2＝5。';
  const html = view.inline(example, 'lab-2');
  assert.equal(textOf(html), example);
  assert.equal((html.match(/class="cpEnd"/g) || []).length, 3);
  for (const ending of ['22</span> 分钟。</span>', '5</span> 币，</span>', '5</span>。</span>']) {
    assert.ok(html.includes(ending), ending);
  }
});

test('Quiz hints are omitted when the question or the selected mistake covers them', () => {
  const { CatSkipHints: skip, CatHintBeforeMiss: before, CatHintSteps: steps } = ctx.window;
  assert.equal(skip.length, 26);
  assert.equal(before.length, 162);
  assert.equal(new Set([...skip, ...before]).size, skip.length + before.length);
  for (const key of [...skip, ...before]) assert.ok(Object.hasOwn(main, key), key);
  assert.ok(skip.includes('1-1') && skip.includes('7-45'));
  assert.ok(before.includes('4-34') && !before.includes('7-31'));
  const kept = Object.keys(main).filter(k => !skip.includes(k));
  assert.equal(kept.filter(k => steps[k] === 'both').length, 189);
  assert.equal(kept.filter(k => steps[k] !== 'both').length, 249);
});

test('Only selected questions offer a second hint, and single hints use the selected wording', () => {
  const steps = ctx.window.CatHintSteps;
  for (const [id, mode] of Object.entries(steps)) {
    assert.ok(Object.hasOwn(main, id), id);
    assert.ok(['both', 'original'].includes(mode), id);
  }
  const seen = new Set();
  const starts = ctx.window.CatFirstHints;
  const counts = {};
  let n = 0;
  for (const q of bank) {
    const key = q.ch + '-' + (counts[q.ch] = 1 + (counts[q.ch] || 0));
    const html = view.hint({ ...q, key });
    n++;
    const mode = steps[key] || 'first';
    seen.add(mode);
    assert.equal((html.match(/class="cpStart"/g) || []).length, 1, key);
    if (mode === 'both') {
      assert.match(html, /class="cpNext"[^>]*aria-expanded="false".*<span hidden class="cpOriginal">/, key);
      assert.equal(textOf(html), starts[key] + '再看一步' + q.hint, key);
    } else {
      assert.doesNotMatch(html, /cpNext|cpOriginal|再看一步/, key);
      assert.equal(textOf(html), mode === 'original' ? q.hint : starts[key], key);
    }
    assert.ok(starts[key].length <= 70 && starts[key] !== q.hint, key);
    assert.ok(!starts[key].includes(main[key]), key);
  }
  assert.equal(n, Object.keys(starts).length);
  assert.equal(n, new Set(Object.values(starts)).size);
  assert.equal(n, 464);
  assert.deepEqual([...seen].sort(), ['both', 'first', 'original']);
  for (const [id, hint] of Object.entries(starts)) {
    assert.ok(hint.match(/[^。！？]+[。！？]?/gu).every(step => [...step].length <= 40), id);
  }
});

test('All 494 first-hint source texts are short and unique, and extra activities keep two steps', () => {
  const starts = { ...ctx.window.CatFirstHints, ...ctx.window.CatFirstExtra };
  assert.deepEqual(Object.keys(starts).sort(), Object.keys(all).sort());
  assert.equal(new Set(Object.values(starts)).size, 494);
  for (const [key, start] of Object.entries(starts)) {
    const sentences = start.match(/[^。！？]+[。！？]?/gu) || [];
    assert.ok(sentences.length >= 1 && sentences.length <= 2, key);
    assert.ok([...start].length <= 50 && sentences.every(t => [...t].length <= 36), key);
    assert.match(start, /[。？]$/, key);
    assert.notEqual(start, all[key], key);
    const original = '第二步 < 3 & 5 > 4';
    const html = view.hint({key, hint: original});
    const mode = Object.hasOwn(extra, key) ? 'both' : ctx.window.CatHintSteps[key];
    if (mode === 'both') {
      assert.equal(textOf(html), start + '再看一步' + original, key);
      assert.match(html, /<span hidden class="cpOriginal">/, key);
    } else {
      assert.equal(textOf(html), mode === 'original' ? original : start, key);
      assert.doesNotMatch(html, /cpOriginal|cpNext/, key);
    }
    if (mode) assert.match(html, /&lt; 3 &amp; 5 &gt;/, key);
  }
  assert.doesNotMatch(starts['2-21'], /15|十五/);
  assert.match(starts['4-1'], /几次/);
});
test('Math notation is read as a single term and kept separate from similarly named distributions', () => {
  assert.match(view.meanings('C(78,39)', '4-65')[0].meaning, /从 78 个里选 39 个/);
  assert.match(view.brief('6-67'), />N\(−0.2\)<\/button>/);
  assert.equal(view.meanings('负二项分布', '4-80')[0].term, '负二项分布');
  assert.equal(view.meanings('5!＝120', '3-14')[0].term, '5!');
  assert.equal(view.meanings('Θ(n²(log n)²)', '7-59')[0].term, 'Θ(n²(log n)²)');
  assert.equal(view.meanings('N 艘船，n 次实验', '4-56').length, 0);
  assert.match(view.meanings('N(0,h)', '5-50')[0].meaning, /均值 0.*方差 h/);
  assert.match(view.meanings('N(−0.2)', '6-67')[0].meaning, /面积/);
});

test('Terms in both hint steps preserve symbols, text and the original hint', () => {
  assert.equal(ctx.window.CatHintSteps['6-67'], 'both');
  const html = view.hint({key:'6-67', hint:'以 B 为计价单位，价格比是鞅。'});
  const single = view.hint({key:'3-10', hint:'分别算两个方向的偏导，再乘对应速度相加。'});
  assert.match(single, /cpStart.*>偏导<\/button>/);
  assert.doesNotMatch(single, /cpNext|cpOriginal/);
  assert.match(html, /cpOriginal.*>计价单位<\/button>.*>鞅<\/button>/);
  assert.equal(textOf(view.hint({key:'demo', hint:'甲 < 乙，方差怎么算？'})), '甲 < 乙，方差怎么算？');
  assert.match(view.meanings('C(2n,n−1)', '5-41')[0].meaning, /从 2n 个里选 n−1 个/);
  assert.match(view.meanings('Θ(n²)', '7-34')[0].meaning, /4 倍/);
});
test('Density and orthogonality have the correct local meaning', () => {
  const look = (term, id) => view.meanings(term, id)[0].meaning;
  assert.match(look('密度', '3-11'), /帆.*单位面积/);
  assert.match(look('密度', '3-34'), /单位长度.*沙/);
  assert.match(look('密度', '4-81'), /概率/);
  assert.match(look('联合密度', '4-95'), /瓶子/);
  assert.match(look('正交', '3-36'), /圆柱/);
  assert.match(look('正交矩阵', '3-51'), /长度/);
});

test('Look up the whole concept and ignore everyday words with the same ending', () => {
  const terms = (text, key) => Array.from(view.meanings(text, key), t => t.term);
  assert.deepEqual(terms('平方差公式','6-53'), ['平方差公式']);
  assert.deepEqual(terms('平方差与方差','6-53'), ['平方差','方差']);
  assert.deepEqual(terms('高斯–马尔可夫定理','3-52'), ['高斯–马尔可夫定理']);
  assert.deepEqual(terms('风停时，不停时，暂停时','5-54'), []);
  assert.deepEqual(terms('这是一个停时','5-39'), ['停时']);
  assert.deepEqual(terms('协方差矩阵','3-52'), ['协方差矩阵']);
  assert.deepEqual(terms('条件期望','5-10'), ['条件期望']);
  assert.deepEqual(terms('贴现因子','6-35'), ['贴现因子']);
  assert.match(view.meanings('C(σ)','6-21')[0].meaning, /看涨期权/);
  assert.equal(view.meanings('C(x)','demo').length, 0);
  assert.match(view.meanings('n!','4-69')[0].meaning, /4!＝/);
  assert.match(view.inline('所以 Rβ＝Qᵀy。','3-51'), /class="cpCalc">Rβ＝Qᵀy<\/span>/);
  assert.match(view.inline('3β₂＝9。','3-51'), /class="cpCalc">3β₂＝9<\/span>/);
  assert.match(view.brief('3-51'), /class="cpCalc">β＝\(2,3\)ᵀ<\/span>/);
  assert.match(view.inline('(1−2/14)÷2＝3/7。','4-3'), /class="cpCalc">\(1−2\/14\)÷2＝3\/7<\/span>/);
  assert.match(view.sidebar({q:'根据高斯–马尔可夫定理',topic:'',key:'3-52'}),/线性无偏估计/);
  assert.doesNotMatch(view.sidebar({q:'根据高斯–马尔可夫定理',topic:'',key:'3-52'}), /现在的状态/);
});

test('Glossary accounts for context, overlapping words and relevance', () => {
  const terms = (s, id) => Array.from(view.meanings(s, id), x => x.term);
  assert.deepEqual(terms('协方差与协方差', '7-25'), ['协方差']);
  assert.deepEqual(terms('两次方差分别是', '3-57'), ['方差']);
  assert.deepEqual(terms('规模 n', '7-1'), []);
  assert.deepEqual(terms('鱼群密度 y，初始密度为 3', '3-44'), ['鱼群密度']);
  assert.deepEqual(terms('线密度', '3-6'), ['线密度']);
  assert.match(view.meanings('Gamma', '4-83')[0].meaning, /船/);
  assert.match(view.meanings('Gamma', '7-29')[0].meaning, /Delta/);
  assert.match(view.brief('7-29'), />Delta<\/button>.*>Gamma<\/button>/);
  assert.ok(!view.sidebar({ q: '数数', topic: '谜题', key: '4-83', explain: 'Gamma' }));
});
