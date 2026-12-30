// Build one ordered set of cards from the original proof, retaining all punctuation
// and whitespace. Only Chinese sentence endings can be cuts, never decimal points,
// factorials, or punctuation inside a quotation. Keep a question with its answer.
(() => {
  'use strict';
  // These long proofs have natural case boundaries that matter more than length.
  // Use sentence numbers only while the original sentence count still matches.
  const cuts = {
    '2-39': [2, 6, 9, 12, 15, 18], // Weighings, conclusion, other branches.
    '2-55': [2, 4, 6, 8, 10, 12]   // Two rounds per card, then the vote and bound.
  };
  window.CatProofPieces = function ({ key, explain }) {
    const ends = [0];
    let quoted = false;
    for (let i = 0; i < explain.length; i++) {
      const ch = explain[i];
      if (ch === '“') quoted = true;
      if (ch === '”') quoted = false;
      if (quoted || !'。！'.includes(ch)) continue;
      while (i + 1 < explain.length && /\s/.test(explain[i + 1])) i++;
      ends.push(i + 1);
    }
    if (ends.at(-1) !== explain.length) ends.push(explain.length);
    const count = ends.length - 1;
    if (!count) return [];
    const plan = cuts[key];
    if (plan?.at(-1) === count) {
      return plan.map((end, i) => explain.slice(ends[plan[i - 1] ?? 0], ends[end]));
    }

    // For each prefix and number of cards keep the best grouping so far.
    // Prefer paragraph breaks, then balance the space the cards need on a phone.
    const best = Array.from({length: count + 1}, () => []);
    best[0][0] = { cost: 0, parts: [] };
    for (let end = 1; end <= count; end++) {
      for (let start = 0; start < end; start++) {
        const piece = explain.slice(ends[start], ends[end]);
        const text = piece.trim(), n = text.length;
        const penalty = (n - 38) ** 2 + 14 * Math.max(0, 19 - n) ** 2
          + 6 * Math.max(0, n - 76) ** 2 + (text.includes('\n') ? 2400 : 450);
        best[start].forEach(({ cost, parts }, k) => {
          if (k === 6 || cost + penalty >= (best[end][k + 1]?.cost ?? Infinity)) return;
          best[end][k + 1] = { cost: cost + penalty, parts: [...parts, piece] };
        });
      }
    }
    return best[count].slice(Math.min(3, count)).reduce((a, b) => a.cost <= b.cost ? a : b).parts;
  };
})();
