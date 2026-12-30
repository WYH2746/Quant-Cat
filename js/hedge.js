// One trading period, no interest. The two stock prices span both states.
(function (root) {
  'use strict';

  const rules = '明天鱼价只有涨、跌两种可能。现货可拆箱，负数表示卖空。负现金表示借款。利率、持有成本和交易费用均为零。';
  const titles = ['涨潮提货券', '渔船的保底价', '开市铃响', '锁住夜班费'];
  const topics = ['看涨期权', '看跌期权', '数字期权', 'Delta 对冲'];

  // type, spot, up, down, strike, digital payout, terminal wealth (held option only)
  const scenarios = [
    [['call', 10, 14, 6, 10], ['call', 11, 16, 8, 10]],
    [['put', 12, 16, 8, 12], ['put', 10, 16, 8, 14]],
    [['digital', 14, 20, 10, 15, 3], ['digital', 18, 25, 15, 22, 7]],
    [['call', 13, 16, 8, 10, 0, 3], ['put', 11, 18, 6, 9, 0, 5]]
  ];

  // Exact answers here have at most two decimals. Absorb only JS roundoff.
  const round = n => Math.round(n * 1e8) / 1e8 || 0;
  const signed = n => n < 0 ? ' − ' + (-n) : ' + ' + n;
  const slider = (min, max, step) => Object.freeze({min, max, step, initial: 0});

  function level(i, bonus = false) {
    if (!Number.isInteger(i) || i < 0 || i >= scenarios.length) {
      throw new RangeError('关卡编号应在 0 到 3 之间');
    }
    const [type, spot, up, down, strike, payout, fixed] = scenarios[i][bonus ? 1 : 0];
    const held = fixed !== undefined;
    const call = type === 'call';
    const payoff = p => {
      if (type === 'digital') return p >= strike ? payout : 0;
      return Math.max(0, call ? p - strike : strike - p);
    };
    const high = payoff(up), low = payoff(down);
    const upBase = held ? high : 0, downBase = held ? low : 0;
    const upTarget = held ? fixed : high, downTarget = held ? fixed : low;

    // Subtract the two terminal equations, then use the down state for cash.
    const gap = (upTarget - upBase) - (downTarget - downBase);
    const qty = round(gap / (up - down));
    const cash = round(downTarget - downBase - qty * down);
    const cost = round(qty * spot + cash);
    const price = held ? round(fixed - cost) : cost;
    const contract = call ? '看涨券' : '看跌券';
    const condition = call ? '高于' : '低于';
    const story = [
      '鱼铺发了一张券。明天每箱鱼价高于 ' + strike + ' 币，持券人就领超出的差额，否则领 0 币。',
      '船长怕鱼价跌。明天每箱鱼价低于 ' + strike + ' 币，保底券就补足差额，否则不赔。',
      '明天每箱鱼价达到 ' + strike + ' 币就敲铃。铃响时票付 ' + payout + ' 币，没响就不给。',
      '阿橘已有一张' + contract + '。明天每箱鱼价' + condition + ' ' + strike + ' 币就领差额，否则领 0 币。'
    ][i];
    const task = held
      ? '保留这张券，搭配现货和现金，让明天两种行情下的总值都等于 ' + fixed + ' 币。'
      : '只用现货和现金，在两种行情下都凑出' + (i === 2 ? '这张票' : '这张券') + '的兑付额。';
    const hint = [
      '现金在两边都一样。看目标相差多少，再看一箱鱼的价值相差多少。',
      '跌时要拿得更多，现货应填负数。卖空后，鱼越便宜，买回来还债的成本越低。',
      '只看铃响和不响的奖金差。用它除以两种鱼价之差，再用现金填平缺口。',
      '已有的券会造成差额。让现货产生大小相等、方向相反的差额，再调现金。'
    ][i];

    const direction = held
      ? '涨时券付 ' + high + ' 币，跌时付 ' + low + ' 币。两边都要凑够 ' + fixed + ' 币，鱼就得补上相反的差额 ' + low + '−' + high + '＝' + gap + ' 币。'
      : '涨时要有 ' + upTarget + ' 币，跌时要有 ' + downTarget + ' 币。现金两边一样，鱼要补的差额就是 ' + upTarget + '−' + downTarget + '＝' + gap + ' 币。';
    const qtyLine = '一箱鱼的价差是 ' + up + '−' + down + '＝' + (up-down) +
      ' 币。所以需要 ' + gap + '÷' + (up-down) + '＝' + qty + ' 箱。' + (qty<0 ? '负号表示卖空。' : '');
    const cashLine = '跌时，鱼的价值是 ' + qty + '×' + down + '＝' + round(qty*down) +
      ' 币。现金应为 ' + downTarget + (held ? ' − ' + low : '') +
      signed(round(-qty * down)) + ' = ' + cash + ' 币。' + (cash<0 ? '负数表示借钱。' : '');
    const costLine = '按今天的鱼价算，鱼和现金合计值 ' + qty + ' × ' + spot + signed(cash) + ' = ' + cost + ' 币。';
    const pricing = held
      ? '加上券，明天一定有 ' + fixed + ' 币。利率为零，今天也值 ' + fixed + ' 币。所以券值 ' + fixed + signed(-cost) + ' = ' + price + ' 币。'
      : '组合和合约在两种行情下付得都一样，今天也该同价。否则就能买便宜的、卖贵的，锁定差价。所以无套利价是 ' + price + ' 币。';
    const explain = [direction,qtyLine,cashLine,costLine,pricing].join('\n');
    return Object.freeze({
      title: titles[i], topic: topics[i], story, task, hint, explain,
      spot, up, down, upTarget, downTarget, upBase, downBase,
      qty: slider(-1, 1, i === 2 ? 0.1 : 0.25),
      cash: slider(-15, 15, 0.5),
      solution: Object.freeze({qty, cash}), price
    });
  }

  function onGrid(n, control) {
    return Number.isFinite(n) && n >= control.min && n <= control.max &&
      Math.abs((n - control.min) / control.step - Math.round((n - control.min) / control.step)) < 1e-8;
  }

  function check(L, qty, cash) {
    if (typeof qty === 'string' && qty.trim()) qty = Number(qty);
    if (typeof cash === 'string' && cash.trim()) cash = Number(cash);
    if (!onGrid(qty, L.qty) || !onGrid(cash, L.cash)) {
      return {up: null, down: null, cost: null, ok: false, feedback: '请按刻度设置现货和现金。'};
    }
    const up = round(L.upBase + qty * L.up + cash);
    const down = round(L.downBase + qty * L.down + cash);
    const cost = round(qty * L.spot + cash);
    const gapError = round(up - down - (L.upTarget - L.downTarget));
    const excess = round(down - L.downTarget);
    const ok = up === L.upTarget && down === L.downTarget;
    let feedback = '两种行情都吻合，明天涨跌都能交账！';
    if (gapError !== 0) {
      feedback = '涨时总值减去跌时总值是 ' + round(up - down) + ' 币，目标是 ' +
        round(L.upTarget - L.downTarget) + ' 币。现金两边一样，先' +
        (gapError > 0 ? '减少' : '增加') + '现货。';
    } else if (excess !== 0) {
      feedback = '现货对了，两边都' + (excess > 0 ? '多' : '少') +
        '了 ' + Math.abs(excess) + ' 币。' + (excess > 0 ? '减少' : '增加') + '现金，两边会一起变。';
    }
    return {up, down, cost, ok, feedback};
  }

  const api = Object.freeze({rules, level, check});
  root.Hedge = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
