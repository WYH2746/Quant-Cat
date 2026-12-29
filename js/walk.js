// Each tide is an independent unit step. Only the first two tasks have a deadline.
(function (root) {
  'use strict';

  // Probability of reaching target before lower. The harmonic function is
  // affine for a fair walk, affine in ((1-p)/p)^x for a biased walk.
  function raceChance(L, x) {
    const a = x - L.lower, b = L.target - L.lower;
    if (L.p === 0.5) return a / b;
    const r = (1 - L.p) / L.p;
    return (1 - r ** a) / (1 - r ** b);
  }

  // Count equally likely paths on the small finite grids, including all
  // possible continuations after an early hit for a touch contract.
  function count(L, x, left) {
    if (L.mode === 'touch' && x === L.target) return 2 ** left;
    if (left === 0) return Number(x === L.target);
    return count(L, x + 1, left - 1) + count(L, x - 1, left - 1);
  }

  function fixed(touch, bonus) {
    const steps = bonus ? 6 : 4;
    const L = {
      mode: touch ? 'touch' : 'end', infinite: false, start: 6, target: 8, lower: null,
      min: 6 - steps, max: 6 + steps, p: 0.5, steps
    };
    const hits = count(L, L.start, steps), total = 2 ** steps;
    const chance = hits / total, answer = Math.round(chance * 100);
    const story = touch
      ? '我在第 8 格挂了铃铛。只要响过，今晚就有鱼吃！'
      : '第 8 格有一网银鱼。要在收网那一拍刚好赶到！';
    const timing = touch ? steps + ' 拍内碰过' : '第 ' + steps + ' 拍结束时恰在';
    const task = '船从第 6 格出发，每拍独立等概率上或下 1 格。' +
      timing + '第 8 格的概率是多少？四舍五入到整数百分比。';
    const hint = touch
      ? (bonus ? '想想碰铃后又落到下方的航线。如果从第一次碰铃起，把后面每拍的方向反转，终点会在哪里？'
        : '按第一次碰铃的时刻分组。前两拍都向上，后面怎么走都算成功。')
      : '先算向上要走几拍，再选出这些拍子的位置。每一串上下顺序都等可能。';
    const derivation = touch
      ? (bonus
        ? '收船时恰在第 8 格有 15 条，更高有 7 条（最多向下 1 拍）。碰铃后收在下方的航线，把首次碰铃后的上下方向对调，就与收在上方的航线一一对应，也有 7 条。合计 15 + 7 + 7 = 29 条。'
        : '前两拍都向上就碰铃，后两拍随意，共 4 条。到第 4 拍才响的有“上下上上”和“下上上上”两条。合计 6 条，即使后来漂走也算。')
      : (bonus
        ? '净上移 2 格需要 4 上 2 下。从 6 拍中选 2 拍向下，有 6 × 5 ÷ 2 = 15 种走法。'
        : '净上移 2 格需要 3 上 1 下。向下的一拍可以放在 4 个位置中的任意一个。');
    const explain = derivation + '共 ' + total + ' 条等可能的航线。成功率为 ' +
      hits + '/' + total + ' = ' + chance * 100 + '%。' +
      (chance * 100 === answer ? '' : '取整后报 ' + answer + '%。');
    return {...L, title: touch ? '只响一次也算' : '银鱼收网时', topic: touch ? '首次到达' : '随机游走',
      story, task, hint, explain, answer, chance};
  }

  function race(biased, bonus) {
    const start = bonus ? 3 : 2;
    const p = biased ? (bonus ? 0.4 : 0.6) : 0.5;
    const L = {
      mode: 'race', infinite: true, start, target: 5, lower: 0,
      min: 0, max: 5, p, steps: 24
    };
    const chance = raceChance(L, start), answer = Math.round(chance * 100);
    const story = biased
      ? (bonus ? '离家近了一格，却赶上退潮！' : '涨潮啦！这回有望翻盘吗？')
      : '第 5 格是家，第 0 格有一群抢鱼的海鸥。';
    const task = '从第 ' + start + ' 格出发。每拍独立，有 ' +
      (100 * p) + '% 的概率上移一格，否则下移一格。不限时，先到 5 赢，先到 0 输。胜率？' + (biased ? '百分比四舍五入取整。' : '');
    const hint = biased
      ? '设第 i 格的成功率为 f(i)。它等于上、下两格成功率按潮向概率的加权平均。试试相邻成功率之差。'
      : '两端的成功率分别为 0 和 1。中间每格的成功率都是左右邻居的平均数，相邻两格相差多少？';
    const explain = biased
      ? '设 f(i) 是从第 i 格出发的成功率，p 是上行概率。按第一拍拆开，f(i) = p × f(i+1) + (1−p) × f(i−1)。' +
        '相邻两格的成功率之差因此构成等比数列，公比 r = (1−p)/p = ' + (bonus ? '3/2' : '2/3') +
        '。总共 5 段，前 ' + start + ' 段之和占 (1−r' + (bonus ? '³' : '²') +
        ')/(1−r⁵) = ' + (bonus ? '76' : '135') + '/211，约 ' + answer + '%。'
      : '每拍上、下等可能，所以每格的成功率是相邻两格的平均数。从第 0 格的 0% 到第 5 格的 100%，' +
        '每格恰好增加 20 个百分点。第 ' + start + ' 格就有 ' + start + ' × 20% = ' + answer + '% 的机会先到家。';
    return {...L, title: biased ? (bonus ? '逆潮护鱼' : '顺潮翻盘') : '海鸥封港',
      topic: biased ? '偏置游走' : '吸收边界', story, task, hint, explain, answer, chance};
  }

  function level(i, bonus = false) {
    if (!Number.isInteger(i) || i < 0 || i > 3) throw new RangeError('关卡编号应在 0 到 3 之间');
    return Object.freeze(i < 2 ? fixed(i === 1, bonus) : race(i === 3, bonus));
  }

  function run(L, rng = Math.random) {
    let x = L.start;
    const path = [x];
    for (let i = 0; i < L.steps; i++) {
      x += rng() < L.p ? 1 : -1;
      path.push(x);
      if (L.infinite && (x === L.target || x === L.lower)) {
        return {path, win: x === L.target, continued: false};
      }
    }
    // L.steps caps rendering, never success. Sample the unshown tail from
    // its exact conditional law, so even a repeating test RNG terminates.
    if (L.infinite) return {path, win: rng() < raceChance(L, x), continued: true};
    const win = L.mode === 'touch' ? path.includes(L.target) : x === L.target;
    return {path, win, continued: false};
  }

  function check(L, guess) {
    if (typeof guess === 'string' && guess.trim()) guess = Number(guess);
    if (!Number.isInteger(guess) || guess < 0 || guess > 100) {
      return {ok: false, feedback: '请填 0 到 100 之间的整数。'};
    }
    if (guess === L.answer) return {ok: true, feedback: '航线算准了！'};
    const clue = L.mode === 'touch' ? '碰铃后又离开的航线也算成功。'
      : L.mode === 'end' ? '收网那一拍的位置才算数。'
      : L.p === 0.5 ? '从海鸥那头到家，成功率均匀增加。'
      : '每一拍的潮向都会改变回家的机会。';
    return {ok: false, feedback: (guess < L.answer ? '估低啦。' : '估高啦。') + clue};
  }

  const api = Object.freeze({level, run, check});
  root.Walk = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
