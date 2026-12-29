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
      await action('hint');
      assert.equal(await text('#modal .explain'), L.hint);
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
      assert.ok((await text('#feedback')).trim());
      await score(before);
      await checkWidth(p, stage + ' feedback');
      await answer(i, L);
      assert.ok(await loc('#feedback').isHidden());
      await click('#submit');
      await loc('#modal.result[open]').waitFor();
      await score(before + 1);
      assert.equal(normalize(await text('#modal .explain')), normalize(L.explain));
      await checkWidth(p, stage + ' result');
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
    await click('#modal details:first-of-type summary');
    await checkWidth(p, 'journal');
    await click('#modal .entry [data-go="0"][data-bonus="1"]');
    assert.equal(await loc('.leveltag.bonus').count(), 1);
    await answer(0, level(0, true));
    await click('#submit');
    await loc('#modal.result[open]').waitFor();
    await score(24);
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
