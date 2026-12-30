// From the repository root: node tests/browser-lab.cjs
// Optional: node tests/browser-lab.cjs /path/to/lab.html
// Requires Playwright and installed Chrome. Uses a fresh, isolated browser context.
'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const engines = [require('../js/market.js'), require('../js/walk.js'), require('../js/hedge.js')];
const file = pathToFileURL(resolve(process.argv[2] || resolve(__dirname, '../lab.html'))).href + (process.argv.includes('--offline') ? '#lab' : '');
const level = (i, variant) => engines[Math.floor(i / 4)].level(i % 4, variant);
const normalize = text => text.replace(/\s/g, '');
const issues = new Set();

async function checkWidth(page, label) {
  const results = await page.evaluate(() => {
    const visible = document.querySelector('dialog[open]') || document;
    const width = document.documentElement.clientWidth;
    const bad = [];
    if (document.documentElement.scrollWidth > width + 1) bad.push('document ' + document.documentElement.scrollWidth);
    const dialog = document.querySelector('dialog[open]');
    if (dialog && dialog.scrollWidth > dialog.clientWidth + 1) bad.push('dialog ' + dialog.scrollWidth + '/' + dialog.clientWidth);
    for (const target of visible.querySelectorAll('h1,h2,button,input,.ledger,.fishrow,.policy,.entry,.speaker,.bubble,.order,.play,.desk')) {
      const box = target.getBoundingClientRect();
      if (box.width && (box.left < -1 || box.right > width + 1)) bad.push((target.id || target.className || target.tagName) + ' x=' + Math.round(box.left) + '..' + Math.round(box.right));
    }
    return bad;
  });
  if (results.length) issues.add(page.viewportSize().width + 'px ' + label + ' — ' + results.slice(0, 4).join(', '));
}
async function play(browser, width, height) {
  const mobile = width < 800;
  const p = await browser.newPage({
    viewport: {width, height}, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce',
  });
  p.setDefaultTimeout(5500);
  // Three viewports parse the entire self-contained edition on each load.
  // Allow extra time for offline navigation only. Keep the interaction budget above.
  if (process.argv.includes('--offline')) p.setDefaultNavigationTimeout(30000);
  p.on('pageerror', err => issues.add('JS ' + err.message));
  p.on('requestfailed', request => issues.add('Failed resource ' + request.url().slice(0, 120)));
  const loc = s => p.locator(s);
  const click = s => mobile ? loc(s).tap() : loc(s).click();
  const action = name => click('[data-action="' + name + '"]');
  const modalAction = name => click('#modal [data-action="' + name + '"]');
  const close = () => click('#modal .modalhead [data-action="close"]');
  const score = async n => assert.equal(Number(await loc('#score strong').textContent()), n, 'unique stars');
  const text = selector => loc(selector).textContent();
  const setRange = async (id, value) => {
    await loc('#' + id).fill(String(value));
    assert.equal(Number(await text('#out-' + id)), value, 'slider ' + id);
  };
  const answer = async (i, L) => {
    if (i === 3) {
      for (let t = 0; t < 2; t++) for (let j = 0; j < 3; j++) {
        const sel = '[data-policy="' + t + ',' + j + '"]';
        if (await loc(sel).getAttribute('aria-pressed') !== String(L.policy[t][j])) await click(sel);
        assert.equal(await loc(sel).getAttribute('aria-pressed'), String(L.policy[t][j]));
      }
      assert.equal(await text('#stat'), '', 'changing policy clears old simulations');
    } else if (i < 8) {
      await setRange('quote', L.answer);
    } else {
      await setRange('qty', L.solution.qty);
      await setRange('cash', L.solution.cash);
      assert.equal(Number(await text('#up')), L.upTarget);
      assert.equal(Number(await text('#down')), L.downTarget);
      assert.equal(await loc('.ledger td.match').count(), 2);
      const cents = Math.round(100 * L.solution.qty) * L.spot + Math.round(100 * L.solution.cash);
      assert.equal(parseFloat(await text('#cost')), cents / 100);
    }
  };

  try {
    await p.goto(file);
    assert.ok(await p.locator('.sceneArt').evaluate(el => getComputedStyle(el).backgroundImage.startsWith('url(')), 'missing trading scene');
    await loc('#submit').waitFor();
    await score(0);
    await checkWidth(p, 'start');
    await click('#audio');
    assert.equal(await loc('#audio').getAttribute('aria-pressed'), 'true');
    await click('#map');
    assert.equal(await loc('.leveltile').count(), 12);
    assert.equal(await loc('#modal .fine').count(), 0);
    await checkWidth(p, 'map');
    await click('.leveltile[data-go="11"]');
    assert.equal(await text('h1'), level(11, false).title);
    await p.reload();
    assert.equal(await text('h1'), level(11, false).title);
    assert.equal(await loc('#audio').getAttribute('aria-pressed'), 'true');
    await click('#audio');
    await click('#map');
    await click('.leveltile[data-go="0"]');
    await click('[data-adjust="quote"][data-by="1"]');
    assert.equal(await text('#out-quote'), '4.1');
    await click('[data-adjust="quote"][data-by="-1"]');
    assert.equal(await text('#out-quote'), '4.0');
    await click('#notes');
    assert.equal(await loc('.entry').count(), 0);
    await close();

    for (let i = 0; i < 12; i++) for (const b of [false, true]) {
      const L = level(i, b), stage = (i + 1) + (b ? '★' : ''), before = i * 2 + Number(b);
      assert.equal(await text('h1'), L.title, stage);
      assert.equal(await loc('.leveltag.bonus').count(), Number(b));
      assert.equal(await loc('.dots .current').getAttribute('data-go'), String(i));
      await checkWidth(p, stage);
      if (i === 1) assert.equal(await loc('.prob').filter({hasText:'占比'}).count(), 3);
      if (i === 8 && !b) {
        assert.ok(await loc('.rules').isHidden());
        await click('.tradeRules summary');
        assert.ok(await loc('.rules').isVisible());
        assert.equal(await text('.rules'), engines[2].rules);
        await checkWidth(p, stage + ' expanded rules');
        await click('.tradeRules summary');
      }
      await action('hint');
      assert.equal(await loc('#modal .fine').count(), 0);
      const hintKey = 'trade-' + (i + (b ? 12 : 0));
      assert.equal(await text('#modal .cpStart'), await p.evaluate(k => CatFirstExtra[k],hintKey));
      assert.ok(await loc('#modal .cpOriginal').isHidden());
      await click('#modal .cpNext');
      assert.ok(await loc('#modal .cpOriginal').isVisible());
      assert.equal(await text('#modal .cpOriginal'), L.hint);
      await checkWidth(p, stage + ' second hint');
      await click('#modal .cpNext');
      assert.ok(await loc('#modal .cpOriginal').isHidden());
      await score(before);
      await checkWidth(p, stage + ' hint');
      await close();
      if (i < 8) {
        assert.ok(await loc('.clear').isDisabled());
        await action('run');
        assert.ok((await text('#stat')).length);
        await action('batch');
        assert.match(await text('#stat'), /101/);
        assert.ok(!/NaN|undefined|Infinity/.test(await text('#stat')));
        if (i >= 4) assert.ok(await loc('#chart circle').count() > 1);
        await checkWidth(p, stage + ' stats');
        await action('reset');
        assert.equal(await text('#stat'), '');
        assert.ok(await loc('.clear').isDisabled());
        if (i === 3) await action('batch');
        else await setRange('quote', 0);
      } else {
        assert.equal(await loc('.ledger tbody tr').count(), i === 11 ? 3 : 2);
      }
      await click('#submit');
      assert.ok(await loc('#feedback').isVisible(), 'wrong attempt ' + stage);
      const tip = await text('#feedback .cpClue');
      assert.ok(tip.trim() && tip.length <= 55, stage + ' ' + tip);
      if (i === 3) {
        const cell = loc('[data-policy][aria-invalid=true]');
        assert.equal(await cell.count(), 1);
        assert.equal(await cell.getAttribute('aria-describedby'), 'feedback');
        assert.notEqual(await cell.evaluate(b => getComputedStyle(b).backgroundColor),
          await loc('[data-policy="0,0"]').evaluate(b => getComputedStyle(b).backgroundColor));
        assert.equal(await cell.getAttribute('data-policy'), '1,0');
        assert.match(tip, /第二网的沙丁鱼.*最后一网/);
      }
      await score(before);
      await checkWidth(p, stage + ' feedback');
      await answer(i, L);
      assert.ok(await loc('#feedback').isHidden());
      assert.equal(await loc('.policy [aria-invalid]').count(), 0);
      await click('#submit');
      await loc('#modal.result[open]').waitFor();
      await score(before + 1);
      assert.doesNotMatch(await text('#modal .won'), /已记入|已经拿到过/);
      assert.equal(normalize(await text('#modal .explain')), normalize(L.explain));
      const key = 'trade-' + (i + (b ? 12 : 0));
      assert.equal(await text('#modal .cpBrief'), await p.evaluate(k => CatPlainExtra[k], key));
      assert.ok(await loc('#modal .explain').isHidden());
      await checkWidth(p, stage + ' result');
      if (i === 0) {
        await click('#modal .cpMore > summary');
        assert.ok(await loc('#modal .explain').isVisible());
        await checkWidth(p, stage + ' proof');
        await click('#modal .cpMore > summary');
      }
      if (!b) {
        await modalAction('variant');
        if (i === 0) {
          await p.reload();
          await score(1);
          assert.equal(await loc('.leveltag.bonus').count(), 1, 'reload restores star challenge');
        }
      } else if (i < 11) await modalAction('next');
      else await modalAction('trophy');
    }
    assert.equal(await loc('.medal.got').count(), 3);
    assert.match(await text('.medals h3'), /大师$/);
    await checkWidth(p, 'trophy');
    await modalAction('unfinished');
    await p.reload();
    await score(24);
    assert.equal(await loc('.dots .gold').count(), 12);
    await click('#notes');
    assert.equal(await loc('.entry').count(), 24);
    const explanations = await loc('.entry .explain').allTextContents();
    for (const [k, value] of explanations.entries()) {
      assert.equal(normalize(value), normalize(level(Math.floor(k / 2), !!(k % 2)).explain));
    }
    await click('#modal .modalbody > details:first-of-type > summary');
    await click('#modal .modalbody > details:first-of-type .entry:first-of-type .cpMore > summary');
    assert.ok(await loc('#modal .entry .explain').first().isVisible());
    await checkWidth(p, 'journal');
    await click('#modal .entry [data-go="0"][data-bonus="1"]');
    assert.equal(await loc('.leveltag.bonus').count(), 1);
    await answer(0, level(0, true));
    await click('#submit');
    await loc('#modal.result[open]').waitFor();
    await score(24);
    assert.equal(await loc('#modal .won span').count(), 0, 'no duplicate rewards on replay');
    await close();
    await action('variant');
    assert.equal(await loc('.leveltag.bonus').count(), 0);
    await score(24);
    console.log(width + ' × ' + height + ': 12 main + 12 bonus, experiments, retries, notes, trophy, replay and reload passed');
  } finally {
    await p.close();
  }
}
(async () => {
  const browser = await chromium.launch({channel: 'chrome', headless: true});
  try {
    const runs = await Promise.allSettled([[320, 640], [390, 844], [1366, 768]].map(v => play(browser, ...v)));
    for (const r of runs) if (r.status === 'rejected') issues.add(String(r.reason.stack || r.reason));
    if (issues.size) throw new Error('Lab regressions (' + issues.size + ')\n' + [...issues].slice(0, 20).join('\n'));
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
