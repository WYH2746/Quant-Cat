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
        ? '6 拍后恰好到第 8 格，需要 4 上 2 下，共 6×5÷2＝15 条路线。超过第 8 格的有 7 条，全往上有 1 条，只有一拍往下有 6 条。\n' +
          '碰铃后停在下方的路线，把第一次碰铃后的上下方向互换，就得到一条停在上方的路线。反过来也能还原，所以两边各有 7 条。\n共 15＋7＋7＝29 条成功路线。'
        : '头两拍都往上就能碰铃。后两拍随便走，哪怕船又退回去也算赢，共 4 条路线。\n' +
          '到第 4 拍才响铃的有“上下上上”和“下上上上”两条。合起来有 4＋2＝6 条成功路线。')
      : (bonus
        ? '从第 6 格走到第 8 格，要多走 2 拍向上。6 拍里就得 4 上 2 下。\n选两个位置往下，依次有 6 和 5 种选法。交换这两个位置，路线没变，所以有 6×5÷2＝15 条。'
        : '从第 6 格到第 8 格要净上移 2 格。4 拍里必须 3 上 1 下。\n向下的那一拍可以放在 4 个位置中的任意一个，所以有 4 条成功路线。');
    const explain = derivation + '\n每拍有两种选择，共有 2' + (bonus ? '⁶' : '⁴') + '＝' + total + ' 条等可能的路线。成功率为 ' +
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
      ? '用 f(i) 表示第 i 格的胜率，p 表示上移概率。按第一拍往哪走来算，f(i)＝p×f(i＋1)＋(1−p)×f(i−1)。\n' +
        '移项得 p×[f(i＋1)−f(i)]＝(1−p)×[f(i)−f(i−1)]。所以每段增量是前一段的 r＝(1−p)/p＝' + (bonus ? '3/2' : '2/3') + ' 倍。\n' +
        '从第 0 格到第 5 格，胜率从 0 升到 1。五段的增量按 ' + (bonus ? '16、24、36、54、81' : '81、54、36、24、16') + ' 的比例分，共 211 份。\n' +
        '第 ' + start + ' 格取前 ' + start + ' 段，共 ' + (bonus ? '16＋24＋36＝76' : '81＋54＝135') + ' 份。用等比数列求和也一样，(1−r' +
        (bonus ? '³' : '²') + ')/(1−r⁵)＝' + (bonus ? '76' : '135') + '/211，约 ' + answer + '%。'
      : '往上和往下的机会一样，所以每格胜率都是相邻两格的平均数。往上多出的胜率正好等于往下少的胜率。\n' +
        '第 0 格的胜率是 0%，第 5 格是 100%。平分成 5 段，每格就多 20 个百分点。\n' +
        '从第 ' + start + ' 格出发，先到家的概率为 ' + start + '×20%＝' + answer + '%。';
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
    const low = guess < L.answer;
    let clue;
    if (L.mode === 'touch') {
      clue = low ? '前两拍都往上就碰铃了，剩下 ' + (L.steps - 2) + ' 拍怎么走都算赢。'
        : '同一条路线碰两次铃也只算一次，试着按第一次碰铃分组。';
    } else if (L.mode === 'end') {
      clue = low ? '要净上移 2 格，试着从 ' + L.steps + ' 拍里选出 ' + (L.steps - 2) / 2 + ' 拍往下。'
        : '上上再一路往下，中途到了第 8 格，收网时还在吗？';
    } else if (L.p === 0.5) {
      clue = '把 0% 到 100% 平分成 5 段，第 ' + L.start + ' 格占几段？';
    } else {
      clue = '从第 ' + L.start + ' 格出发，胜率是 ' + L.p + '×上格胜率＋' + (1 - L.p) + '×下格胜率。';
    }
    return {ok: false, feedback: (low ? '估低了。' : '估高了。') + clue};
  }

  const api = Object.freeze({level, run, check});
  root.Walk = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
