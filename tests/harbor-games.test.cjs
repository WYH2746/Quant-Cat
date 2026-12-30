'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  mintStart, mintMove, mintMass, sampleStart, sampleSet, sampleMove,
  pearlStart, pearlMove, boxStart, boxMove, burnStart, burnMove, position, lampStart, lampMove,
  possible, signature, budget, pressureStart, pressureMove
} = require('../harbor-games.js');

const play = (state, move, actions) => actions.split(' ').reduce(move, state);

test('the chest may travel with either or both locks, never unlocked', () => {
  const initial = boxStart();
  assert.equal(boxMove(initial, 'send'), initial);
  assert.equal(boxMove(initial, 'open'), initial);
  const there = play(initial, boxMove, 'lock send');
  assert.equal(boxMove(there, 'open'), there);
  assert.equal(boxMove(there, 'lock').locks, 3);
  const back = play(there, boxMove, 'lock send lock');
  assert.equal(back.locks, 2);
  const result = play(back, boxMove, 'send lock open');
  assert.deepEqual(result, {bank:1, locks:0, trips:3, open:true});
  assert.equal(boxMove(result, 'send'), result);
  const detour = play(there, boxMove, 'send send lock send lock send lock open');
  assert.equal(detour.trips, 5);
  assert.equal(detour.open, true);
  assert.deepEqual(initial, boxStart());
});

test('both flames consume the same amount of fuel, not the same distance', () => {
  const initial = burnStart(false, 0);
  assert.equal(burnMove(initial, 'wait'), initial);
  assert.deepEqual(play(initial, burnMove, 'ignite00 ignite00'), initial);
  const half = play(initial, burnMove, 'ignite00 ignite01 ignite10 wait');
  assert.equal(half.t, 24);
  assert.equal(half.sticks[0].ended, 24);
  assert.equal(half.sticks[1].left, 24);
  assert.notEqual(position(half.sticks[1].load, 24), 50);
  assert.equal(burnMove(half, 'ignite10'), half);
  assert.equal(burnMove(half, 'ignite01'), half);
  const end = play(half, burnMove, 'ignite11 wait');
  assert.deepEqual(end.sticks.map(w => w.ended), [24,36]);
  assert.equal(burnMove(end, 'wait'), end);
  assert.equal(burnMove(half, 'wait').t, 48);
  assert.equal(play(initial, burnMove, 'ignite11 wait ignite00 wait').t, 96);
  assert.equal(play(initial, burnMove, 'ignite11 ignite10 ignite01 wait ignite00 wait').t, 36);
});

test('horn can ring at the first or last burnout and quarter cuts vary by rope', () => {
  const rounds = [0,1,2].map(n => burnStart(true, n));
  for (const initial of rounds) {
    assert.equal(burnMove(initial, 'horn'), initial);
    const half = play(initial, burnMove, 'ignite00 ignite01 ignite11 wait');
    const early = burnMove(half, 'horn');
    assert.equal(early.t, 20);
    assert.equal(burnMove(early, 'wait'), early);
    assert.equal(play(half, burnMove, 'ignite10 wait horn').t, 30);
    assert.equal(play(half, burnMove, 'wait horn').t, 40);
    assert.equal(burnMove(half, 'cut'), half);
  }
  assert.deepEqual(rounds.map(s => play(s, burnMove, 'cut ignite00 wait horn').t), [34,26,30]);
});

test('three bulbs retain heat after switching off until another long wait', () => {
  const initial = lampStart(false, 1);
  assert.equal(lampMove(initial, 'flip3'), initial);
  const outside = play(initial, lampMove, 'flip0 pause flip0 flip1');
  assert.deepEqual([0,1,2].map(i => signature(outside,i)), [1,2,0]);
  assert.deepEqual(possible(lampMove(outside, 'pause')), []);
  const inside = lampMove(outside, 'enter');
  assert.deepEqual(possible(inside), [0]);
  assert.equal(lampMove(inside, 'flip2'), inside);
  assert.equal(lampMove(inside, 'pause'), inside);
  const answered = lampMove(inside, 'guess2');
  assert.equal(answered.guess, 2);
  assert.equal(lampMove(answered, 'guess0'), answered);
});

test('one bulb distinguishes any of four wires only with distinct signatures', () => {
  for (let wire = 0; wire < 4; wire++) {
    const initial = lampStart(true, wire);
    const ambiguous = play(initial, lampMove, 'flip0 flip1 enter');
    assert.equal(possible(ambiguous).length, 2);
    assert.equal(lampMove(ambiguous, 'guess'+wire), ambiguous);
    const inside = play(initial, lampMove, 'flip0 flip1 pause flip1 flip2 enter');
    assert.deepEqual(possible(inside), [wire]);
    assert.equal(lampMove(inside, 'guess'+wire).guess, wire);
  }
});

test('pressure lab accepts all safe, a fracture, or no more usable buoys', () => {
  const trial = (round, levels) => levels.reduce((s,p) =>
    pressureMove({...s,p}, 'test'), pressureStart(round));
  const safe = trial(0, [8,15,21,26,30,33,35,36]);
  assert.deepEqual([safe.lo,safe.hi,safe.tries], [36,37,8]);
  const broken = trial(1, [8,1,2,3,4,5,6,7]);
  assert.deepEqual([broken.lo,broken.hi,broken.tries], [6,7,8]);
  const unknown = trial(1, [36,10]);
  assert.equal(unknown.balls, 0);
  assert.ok(unknown.hi - unknown.lo > 1);
  assert.equal(pressureMove(unknown, 'test'), unknown);
});

test('the pressure lab picks a worst-case outcome for every valid interval', () => {
  for (let hi = 2; hi <= 37; hi++) {
    for (let lo = 0; lo < hi - 1; lo++) {
      for (const balls of [1,2]) {
        let best = Infinity;
        for (let p = lo + 1; p < hi; p++) {
          const worst = Math.max(budget(lo,p,balls-1), budget(p,hi,balls));
          best = Math.min(best, 1+worst);
          const s = pressureMove({...pressureStart(0),lo,hi,balls,p}, 'test');
          assert.equal(budget(s.lo,s.hi,s.balls), worst);
          assert.ok((s.lo===lo && s.hi===p) || (s.lo===p && s.hi===hi));
        }
        assert.equal(budget(lo,hi,balls), best);
      }
    }
  }
});

const weigh = (s,left,right) => {
  let setup = play(s, pearlMove, 'clear pan1');
  for (const i of left) setup = pearlMove(setup, 'bead'+i);
  setup = pearlMove(setup, 'pan2');
  for (const i of right) setup = pearlMove(setup, 'bead'+i);
  return pearlMove(setup, 'weigh');
};

test('moving pearls never duplicates them or changes the evidence', () => {
  const initial = pearlStart(0);
  assert.equal(pearlMove(initial, 'weigh'), initial);
  const onLeft = pearlMove(initial, 'bead0');
  assert.equal(onLeft.layout[0], 1);
  const onRight = play(onLeft, pearlMove, 'pan2 bead0');
  assert.equal(onRight.layout[0], 2);
  assert.equal(pearlMove(onRight, 'bead0').layout[0], 0);
  assert.equal(onRight.tries, 0);
  assert.equal(initial.layout[0], 0);
  const uneven = weigh(initial, [0,1], [2]);
  assert.equal(uneven.result, 1);
  assert.deepEqual(uneven.ids, initial.ids);
  assert.equal(uneven.tries, 1);
  assert.equal(pearlMove(uneven, 'weigh'), uneven);
  assert.equal(pearlMove(uneven, 'clear').tries, 1);
});

test('the scale supports left, right, and balanced results without discarding prior evidence', () => {
  for (const round of [0,1,2]) {
    const initial = pearlStart(round);
    const first = weigh(initial, [0,1,2,3,4], [5,6,7,8,9]);
    assert.equal(first.result, [1,2,0][round]);
    assert.deepEqual(first.ids, initial.ids.slice(5*round, 5*round+5));
    const second = weigh(first, first.ids.slice(0,2), first.ids.slice(2,4));
    assert.equal(second.ids.length, 2);
    const last = weigh(second, [second.ids[0]], [second.ids[1]]);
    assert.equal(last.ids.length, 1);
    assert.equal(last.tries, 3);
    for (const step of [first,second,last]) {
      assert.equal(step.layout[last.ids[0]], step.result);
    }
    assert.equal(pearlMove(last, 'clear'), last);
  }
});

test('an alternate grouping works and already excluded pearls can balance the pans', () => {
  const initial = pearlStart(1);
  const first = weigh(initial, initial.ids.slice(0,6), initial.ids.slice(6,12));
  assert.deepEqual(first.ids, [6,7,8,9,10,11]);
  const second = weigh(first, [6,7,0], [8,9,1]);
  assert.deepEqual(second.ids, [10,11]);
  const last = weigh(second, [10], [0]);
  assert.equal(last.ids.length, 1);
  assert.equal(last.tries, 3);
  assert.ok([10,11].includes(last.ids[0]));
  const slow = weigh(initial, [0], [1]);
  assert.equal(slow.result, 0);
  assert.equal(slow.ids.length, 13);
});

test('the forged bag differs from the all-real mass by the number of sampled coins', () => {
  const initial = mintStart(true);
  assert.equal(mintMass(initial), 216);
  const matches = [];
  for (const grams of [5,7]) {
    for (let i = 0; i < 8; i++) {
      const s = play(initial, mintMove, 'fake'+grams+' bag'+i);
      assert.equal(mintMass(s), 216+(i+1)*(grams-6));
      if (mintMass(s) === 211) matches.push([i+1,grams]);
      assert.equal(mintMass(mintMove(s, 'bag'+i)), 216);
    }
  }
  assert.deepEqual(matches, [[5,5]]);
});

test('all 81 four-bag assignments give different readings and only one matches 425 g', () => {
  const initial = mintStart(false);
  const seen = new Map();
  for (let k = 0; k < 81; k++) {
    let s = initial;
    for (let j = 0; j < 4; j++) {
      s = mintMove(s, 'coin'+j+(9+Math.floor(k/3**j)%3));
    }
    seen.set(mintMass(s), s.weights);
  }
  assert.equal(seen.size, 81);
  assert.deepEqual(seen.get(425), [11,9,10,11]);
  assert.equal(mintMass(initial), 400);
});

const tryScale = (s,counts) => sampleMove(sampleSet(s, counts), 'weigh');

test('sample counts must fit the inventory and an empty scale cannot weigh', () => {
  for (const shell of [false,true]) {
    const s = sampleStart(shell), limit = shell ? 90 : 100;
    assert.equal(sampleSet(s, [1,1,1,1]), s);
    for (const bad of [-1,0.5,NaN,limit+1]) {
      assert.equal(sampleSet(s, [0,0,bad,0,0]), s);
    }
    const uneven = sampleSet(s, [0,limit,1,1,1]);
    assert.equal(sampleMove(uneven, 'less0'), uneven);
    assert.equal(sampleMove(uneven, 'more1'), uneven);
    assert.deepEqual(sampleMove(uneven, 'more3').counts, [0,limit,1,2,1]);
    assert.equal(tryScale(s, [0,0,0,0,0]).hit, null);
  }
});

test('one-shot coin draws retain all 243 assignments between independent attempts', () => {
  const s = sampleStart(false);
  const trial = sampleMove(s, 'weigh');
  assert.equal(trial.hit.distinct, 11);
  assert.equal(trial.hit.grams, 50);
  assert.equal(trial.hit.rows.length, 51);
  assert.equal(trial.variants.length, 243);
  const fresh = sampleMove(trial, 'next');
  for (const counts of [[1,3,9,27,81],[81,1,27,3,9],[1,3,9,27,89]]) {
    const outcome = tryScale(fresh, counts);
    assert.equal(outcome.hit.distinct, 243);
    assert.equal(outcome.hit.rows.length, 1);
    assert.equal(outcome.tries, 1);
  }
  const near = tryScale(fresh, [1,3,9,27,80]);
  assert.ok(near.hit.distinct < 243 && near.hit.rows.length >= 2);
  for (const row of near.hit.rows) {
    assert.equal(row.reduce((g,w,i) => g+w*near.counts[i], 0), near.hit.grams);
  }
});

test('shell readings keep a consistent hidden assignment across repeated trials', () => {
  const s = sampleStart(true);
  const one = tryScale(s, [1,3,9,27,81]);
  assert.equal(one.variants.length, 1);
  assert.equal(sampleMove(one, 'next'), one);
  assert.equal(one.tries, 1);
  let trial = s;
  const results = [];
  for (let i = 0; i < 5; i++) {
    const counts = [0,0,0,0,0];
    counts[i] = 1;
    trial = tryScale(sampleMove(trial,'next'), counts);
    assert.equal(trial.variants.length, 3**(4-i));
    assert.equal(trial.tries, i+1);
    results.push(trial.hit.grams);
  }
  assert.deepEqual(trial.variants[0], results);
  const first = sampleMove(s, 'weigh');
  const repeated = sampleMove(sampleMove(first, 'next'), 'weigh');
  assert.equal(first.variants.length, 51);
  assert.equal(repeated.hit.grams, first.hit.grams);
  assert.deepEqual(repeated.variants, first.variants);
});
