'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Market = require('../js/market.js');

// Every primitive probability is a multiple of 1/10. Ten equally likely
// tickets per draw let us exhaust the sample space without random test runs.
const tickets = Array.from({length: 10}, (_, k) => (k + 0.5) / 10);
function deck(L) {
  assert.equal(L.x.length, 3);
  assert.ok(L.x[0] < L.x[1] && L.x[1] < L.x[2]);
  const fish = L.p.flatMap((p, j) => Array(10 * p).fill(j));
  assert.equal(fish.length, 10);
  return fish.map((j, k) => ({j, value: L.x[j], u: tickets[k]}));
}

function replay(L, policy, random, selected, draws, lit) {
  let used = 0;
  const actual = Market.run(L, policy, () => random[used++]);
  assert.equal(used, draws.length + Number(lit !== undefined));
  assert.deepEqual(actual.draws, draws);
  assert.equal(actual.j, selected.j);
  assert.equal(actual.value, selected.value);
  assert.equal(actual.lit, lit);
}

function checkSlider(L, expected) {
  assert.equal(L.answer, expected);
  const scale = L.i === 1 ? 1 : 10;
  const limit = L.i === 1 ? 100 : Math.max(...L.x);
  assert.ok(Number.isInteger(expected * scale), '正确答案必须落在滑杆刻度上');
  const wins = [];
  for (let k = 0; k <= limit * scale; k++) {
    const result = Market.check(L, k / scale);
    if (result.ok) wins.push(k / scale);
    else assert.ok(result.feedback);
  }
  assert.deepEqual(wins, [expected]);
  for (const invalid of [NaN, Infinity, null, undefined]) {
    assert.equal(Market.check(L, invalid).ok, false);
  }
}

for (const bonus of [false, true]) {
  const label = bonus ? ' · 加星' : ' · 主线';

  test('盲盒鱼市' + label, () => {
    const L = Market.level(0, bonus), fish = deck(L);
    let sum = 0;
    for (const a of fish) {
      replay(L, null, [a.u], a, [a.j]);
      sum += a.value;
    }
    checkSlider(L, sum / fish.length);
  });

  test('金鳞警报' + label, () => {
    const L = Market.level(1, bonus), fish = deck(L);
    let lit = 0, gold = 0;
    for (const a of fish) {
      const triggers = L.glow[a.j] * tickets.length;
      assert.ok(Number.isInteger(triggers) && triggers > 0 && triggers < tickets.length);
      for (const [k, u] of tickets.entries()) {
        const on = k < triggers;
        replay(L, null, [a.u, u], a, [a.j], on);
        if (on) {
          lit++;
          if (a.j === 2) gold++;
        }
      }
    }
    checkSlider(L, Math.round(100 * gold / lit));
  });

  test('双箱竞拍' + label, () => {
    const L = Market.level(2, bonus), fish = deck(L);
    const counts = [0, 0, 0];
    let sum = 0;
    for (const a of fish) for (const b of fish) {
      const selected = a.value >= b.value ? a : b;
      replay(L, null, [a.u, b.u], selected, [a.j, b.j]);
      counts[selected.j]++;
      sum += selected.value;
    }
    assert.deepEqual(L.odds, counts.map(n => n / fish.length ** 2));
    checkSlider(L, sum / fish.length ** 2);
  });

  test('最后一网' + label + ' · 64 套策略逐一检验', () => {
    const L = Market.level(3, bonus), fish = deck(L);
    const strategies = [];
    let bestTwo = -Infinity;
    for (let mask = 0; mask < 64; mask++) {
      const policy = [0, 3].map(offset => [0, 1, 2].map(j => Boolean(mask & (1 << (offset + j)))));
      let sum = 0, two = 0;
      for (const a of fish) for (const b of fish) {
        two += policy[1][a.j] ? a.value : b.value;
        for (const c of fish) {
          const final = policy[0][a.j] ? 0 : policy[1][b.j] ? 1 : 2;
          const chosen = [a, b, c][final];
          sum += chosen.value;
          replay(L, policy, [a.u, b.u, c.u], chosen, [a.j, b.j, c.j].slice(0, final + 1));
        }
      }
      bestTwo = Math.max(bestTwo, two / fish.length ** 2);
      strategies.push({policy, score: sum / fish.length ** 3});
    }
    const best = Math.max(...strategies.map(s => s.score));
    assert.equal(L.best, best);
    assert.deepEqual(L.thresholds, [bestTwo, fish.reduce((s, f) => s + f.value, 0) / fish.length]);
    assert.deepEqual(strategies.filter(s => s.score === best).map(s => s.policy), [L.policy]);
    for (const {policy, score} of strategies) {
      const result = Market.check(L, policy);
      assert.equal(result.ok, score === best);
      if (!result.ok) assert.ok(result.feedback);
    }
  });
}

test('鱼市拒绝不存在的关卡', () => {
  for (const i of [NaN, -1, 1.5, 4]) assert.throws(() => Market.level(i), RangeError);
});
