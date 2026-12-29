'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Walk = require('../js/walk.js');

const cases = [[25, 23], [38, 45], [40, 60], [64, 36]];

test('all eight tides use rounded integer probabilities and a unique valid answer', () => {
  assert.equal(globalThis.Walk, Walk);
  for (const [i, answers] of cases.entries()) {
    for (const [j, expected] of answers.entries()) {
      const L = Walk.level(i, Boolean(j));
      assert.equal(L.answer, expected);
      assert.equal(Math.round(L.chance * 100), expected);
      assert.equal(Walk.check(L, String(expected)).ok, true);
      for (let guess = 0; guess <= 100; guess++) {
        assert.equal(Walk.check(L, guess).ok, guess === expected);
      }
      for (const guess of [expected + 0.01, NaN, null, '', false, ' ', -1, 101]) {
        assert.equal(Walk.check(L, guess).ok, false);
      }
    }
  }
  for (const i of [0.5, 4, -1, '1']) assert.throws(() => Walk.level(i), RangeError);
});

test('enumerate all four- and six-step histories, distinguishing endpoint from prior contact', () => {
  for (const bonus of [false, true]) {
    const end = Walk.level(0, bonus), touch = Walk.level(1, bonus);
    let ended = 0, touched = 0;
    const n = 2 ** end.steps;
    for (let mask = 0; mask < n; mask++) {
      const rng = () => {
        let j = 0;
        return () => (mask >> j++ & 1) ? 0.75 : 0.25;
      };
      const a = Walk.run(end, rng()), b = Walk.run(touch, rng());
      assert.deepEqual(a.path, b.path);
      assert.equal(a.path.length, end.steps + 1);
      assert.ok(a.path.every(x => x >= end.min && x <= end.max));
      assert.equal(a.win, a.path.at(-1) === end.target);
      assert.equal(b.win, b.path.includes(touch.target));
      assert.equal(a.continued || b.continued, false);
      ended += Number(a.win);
      touched += Number(b.win);
    }
    assert.equal(ended / n, end.chance);
    assert.equal(touched / n, touch.chance);
    assert.ok(touched > ended);
  }
});

// Independent verification via propagation of transient probability mass.
function propagate(L, start) {
  let mass = Array(L.target + 1).fill(0);
  mass[start] = 1;
  for (let i = 0; i < 300; i++) {
    const next = Array(mass.length).fill(0);
    next[0] = mass[0];
    next[L.target] = mass[L.target];
    for (let j = 1; j < L.target; j++) {
      next[j - 1] += (1 - L.p) * mass[j];
      next[j + 1] += L.p * mass[j];
    }
    mass = next;
  }
  assert.ok(Math.abs(mass[L.target] + mass[0] - 1) < 1e-12);
  return mass[L.target];
}

test('two-sided walks stop on first arrival and agree with independent mass propagation', () => {
  for (const i of [2, 3]) for (const bonus of [false, true]) {
    const L = Walk.level(i, bonus);
    assert.ok(Math.abs(propagate(L, L.start) - L.chance) < 1e-12);
    for (const win of [true, false]) {
      const goal = win ? L.target : L.lower;
      const result = Walk.run(L, () => win ? 0 : 0.99);
      assert.equal(result.win, win);
      assert.equal(result.continued, false);
      assert.equal(result.path.at(-1), goal);
      assert.equal(result.path.length, Math.abs(goal - L.start) + 1);
    }
  }
});

test('long trips sample an exact tail from the last plotted state even for a periodic RNG', () => {
  for (const i of [2, 3]) for (const bonus of [false, true]) {
    const L = Walk.level(i, bonus);
    // End the plotted segment two steps away from the original position.
    const dir = bonus ? -1 : 1;
    const last = L.start + dir * 2;
    const cutoff = propagate(L, last);
    for (const win of [true, false]) {
      let n = 0;
      const sample = Walk.run(L, () => {
        if (n++ >= L.steps) return cutoff + (win ? -1 : 1) * 1e-7;
        return n <= L.steps - 2 ? (n % 2 ? 0.95 : 0) : (dir > 0 ? 0 : 0.95);
      });
      assert.equal(n, L.steps + 1);
      assert.equal(sample.path.at(-1), last);
      assert.equal(sample.continued, true);
      assert.equal(sample.win, win);
    }
  }
});
