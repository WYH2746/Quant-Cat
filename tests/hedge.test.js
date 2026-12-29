'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Hedge = require('../js/hedge.js');

// Terminal cash flows are recorded independently from the model's solver.
// Each row is [payout if up, payout if down, locked wealth if already held].
const payoffs = [
  [[4, 0], [6, 0]],
  [[0, 4], [0, 6]],
  [[3, 0], [7, 0]],
  [[6, 0, 3], [0, 3, 5]]
];

function settings({min, max, step}) {
  const count = Math.round((max - min) / step);
  return Array.from({length: count + 1}, (_, j) => Math.round((min + j * step) * 100) / 100);
}

for (let i = 0; i < 4; i++) {
  for (const bonus of [false, true]) {
    const L = Hedge.level(i, bonus);
    test('对冲交易台 ' + L.title + (bonus ? ' · 加星' : ' · 主线'), () => {
      const [high, low, constant] = payoffs[i][+bonus];
      assert.ok(L.down < L.spot && L.spot < L.up);
      assert.deepEqual([L.upBase, L.downBase], constant == null ? [0, 0] : [high, low]);
      assert.deepEqual([L.upTarget, L.downTarget], [constant ?? high, constant ?? low]);
      assert.equal(Hedge.check(L, L.qty.initial, L.cash.initial).ok, false);
      // Independent check via the unique risk-neutral probabilities at rate 0.
      const p = (L.spot - L.down) / (L.up - L.down);
      assert.ok(Math.abs(L.price - (p * high + (1 - p) * low)) < 1e-10);
      const winning = [];
      for (const qty of settings(L.qty)) {
        for (const cash of settings(L.cash)) {
          const result = Hedge.check(L, qty, cash);
          // All controls and payoffs lie on a 1/100 grid.
          const value = (s, base) => (Math.round(qty * 100) * s + (cash + base) * 100) / 100;
          assert.equal(result.up, value(L.up, L.upBase));
          assert.equal(result.down, value(L.down, L.downBase));
          assert.equal(result.cost, value(L.spot, 0));
          assert.equal(result.ok, result.up === L.upTarget && result.down === L.downTarget);
          assert.ok(result.feedback);
          if (result.ok) {
            winning.push({qty, cash});
            assert.equal(constant == null ? result.cost : constant - result.cost, L.price);
          }
        }
      }
      assert.deepEqual(winning, [L.solution]);
      const {qty, cash} = L.solution;
      assert.ok(Hedge.check(L, String(qty), String(cash)).ok);
      assert.match(Hedge.check(L, qty, cash - L.cash.step).feedback, /现金/);
      assert.match(Hedge.check(L, qty + L.qty.step, cash).feedback, /减少现货/);
      assert.match(Hedge.check(L, qty - L.qty.step, cash).feedback, /增加现货/);
    });
  }
}

test('对冲交易台拒绝越界和非刻度输入', () => {
  for (const index of [NaN, -1, 1.1, 4]) assert.throws(() => Hedge.level(index), RangeError);
  const L = Hedge.level(0);
  for (const bad of [Infinity, NaN, -99, 99, 0.001, '', ' ', null, undefined, false]) {
    assert.equal(Hedge.check(L, bad, L.solution.cash).ok, false);
    assert.equal(Hedge.check(L, L.solution.qty, bad).ok, false);
  }
});
