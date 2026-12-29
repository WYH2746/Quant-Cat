'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = name => fs.readFileSync(path.resolve(__dirname, '..', name), 'utf8').replace(/^\uFEFF/, '');
const html = read('index.html');
const questionsPerChapter = [5, 65, 77, 96, 66, 88, 67];
const rowsPerChapter = [5, 48, 52, 82, 55, 57, 48];
const sectionsPerChapter = [5, 9, 6, 6, 4, 4, 3];
const printedPages = [[1, 2], [3, 32], [33, 58], [59, 103], [105, 136], [137, 170], [171, 191]];
// Keep this independent of both TSV exports. A linked exercise cannot replace an extension.
const extensions = new Set([
  '3-3', '3-4', '3-5', '3-6', '3-11', '3-16', '3-17', '3-18', '3-20',
  '3-21', '3-22', '3-27', '3-28', '6-8'
]);

function table(name, header) {
  const lines = read(name).replace(/\r?\n$/, '').split(/\r?\n/);
  assert.equal(lines.shift(), header.join('\t'), name + ' header');
  return lines.map((line, i) => {
    const cells = line.split('\t');
    const where = name + ' line ' + (i + 2);
    assert.equal(cells.length, header.length, where);
    cells.forEach((cell, j) => {
      assert.equal(cell, cell.trim(), where + ' ' + header[j]);
      if (header[j] !== '原书关联页') assert.ok(cell, where + ' missing ' + header[j]);
    });
    return cells;
  });
}

const coverage = table('coverage.tsv', ['章', '小节', '印刷参考页', '知识点', '关卡名', '题号', '原书关联页', '类型']);
const entries = table('book-map.tsv', ['序号', '章', '印刷起始页', 'PDF跨页号', '书中考点或分问', '游戏题号', '关卡名称']);

function checkPage(ch, page, label) {
  assert.ok(Number.isInteger(ch) && ch >= 1 && ch <= 7, label + ' invalid chapter');
  const [first, last] = printedPages[ch - 1];
  assert.ok(Number.isInteger(page) && page >= first && page <= last, label + ' page outside chapter: ' + page);
}

test('coverage.tsv lists all 464 unique game IDs in their chapters and sections', () => {
  assert.equal(coverage.length, 464);
  const counts = Array(7).fill(0);
  const sections = new Set();
  for (const [chapter, sec, page, , , id] of coverage) {
    assert.match(chapter, /^[1-7]$/);
    assert.match(page, /^[1-9]\d*$/);
    checkPage(+chapter, +page, id);
    const index = +chapter - 1;
    assert.equal(id, chapter + '-' + (++counts[index]), 'unexpected or repeated ID ' + id);
    sections.add(sec);
  }
  assert.deepEqual(counts, questionsPerChapter);
  const expectedSections = sectionsPerChapter.flatMap((n, i) =>
    Array.from({ length: n }, (_, j) => (i + 1) + '.' + (j + 1)));
  assert.deepEqual(sections, new Set(expectedSections));
});

test('book-map.tsv covers 347 ordered source entries and round-trips every game link', () => {
  assert.equal(entries.length, 347);
  const byID = new Map(coverage.map(row => [row[5], row]));
  const pages = new Map();
  const counts = Array(7).fill(0);
  const unique = new Set();
  let lastPage = 0;
  entries.forEach(([no, chapter, page, spread, topic, ids, titles], i) => {
    const label = 'book-map.tsv #' + no + ' ' + topic;
    assert.equal(no, String(i + 1), label);
    assert.match(chapter, /^[1-7]$/);
    assert.match(page, /^[1-9]\d*$/);
    checkPage(+chapter, +page, label);
    assert.ok(+page >= lastPage, label + ' out of print order');
    lastPage = +page;
    assert.equal(spread, String(Math.floor(+page / 2) + 1), label + ' wrong PDF spread');
    const source = [chapter, page, topic].join('\t');
    assert.ok(!unique.has(source), label + ' duplicate source entry');
    unique.add(source);
    counts[+chapter - 1]++;
    const keys = ids.split(',');
    assert.equal(new Set(keys).size, keys.length, label + ' duplicate target ID');
    const expectedTitles = keys.map(id => {
      const q = byID.get(id);
      assert.ok(q, label + ' unknown target ' + id);
      assert.equal(q[0], chapter, label + ' cross-chapter target ' + id);
      assert.ok(!extensions.has(id), label + ' extension linked as a source exercise ' + id);
      if (!pages.has(id)) pages.set(id, new Set());
      pages.get(id).add(page);
      return q[4];
    });
    assert.equal(titles, expectedTitles.join('、'), label + ' names do not match IDs in order');
  });
  assert.deepEqual(counts, rowsPerChapter);
  assert.equal(pages.size, 450);
  const unlinked = new Set();
  // A teaching reference page can differ from the start of a problem.
  // Rebuild the linked pages strictly from the forward map, deduplicating repeated subparts.
  for (const [, , , , , id, linked, kind] of coverage) {
    const sourcePages = pages.get(id);
    assert.equal(linked, sourcePages ? [...sourcePages].join(',') : '', id + ' linked pages');
    assert.equal(kind, sourcePages ? '对照练习' : '拓展练习', id + ' question type');
    if (!sourcePages) unlinked.add(id);
  }
  assert.deepEqual(unlinked, extensions);
});

test('index.html bank and coverage.tsv have identical chapter-local IDs and metadata', () => {
  const blocks = [...html.matchAll(/<script\b[^>]*\bid=["']bank["'][^>]*>([\s\S]*?)<\/script>/gi)];
  assert.equal(blocks.length, 1, 'expected one #bank JSON block');
  const bank = JSON.parse(blocks[0][1]);
  assert.ok(Array.isArray(bank));
  assert.equal(bank.length, 464);
  const counts = Array(7).fill(0);
  const byID = new Map(coverage.map(row => [row[5], row]));
  for (const q of bank) {
    checkPage(q.ch, q.page, q.title);
    const id = q.ch + '-' + (++counts[q.ch - 1]);
    assert.ok(byID.has(id), 'missing from coverage.tsv: ' + id);
    assert.ok(q.sec.startsWith(q.ch + '.'), id + ' incorrect section ' + q.sec);
    assert.deepEqual(byID.get(id).slice(0, 6),
      [String(q.ch), q.sec, String(q.page), q.topic, q.title, id], id + ' bank metadata');
  }
  assert.deepEqual(counts, questionsPerChapter);
});

test('index.html embedded bookMap exactly matches the source table including every subpart', () => {
  const blocks = [...html.matchAll(/\bconst\s+bookMap\s*=\s*(\[[\s\S]*?\])\s*;/g)];
  assert.equal(blocks.length, 1, 'expected one const bookMap JSON array');
  const embedded = JSON.parse(blocks[0][1]);
  assert.ok(Array.isArray(embedded));
  assert.equal(embedded.length, entries.length);
  entries.forEach(([no, chapter, page, , topic, ids], i) => {
    assert.deepEqual(embedded[i], [+chapter, +page, topic, ids], 'bookMap #' + no);
  });
});


test('191 printed pages match all 96 PDF spreads, 18 continuations and both blank pages', () => {
  const rows = table('page-guide.tsv', ['印刷页', 'PDF跨页号', '位置', '章', '页面内容', '考点或接续内容', '游戏题号']);
  const notes = JSON.parse(html.match(/const pageNotes=(.*);/)[1]);
  const expectedContinued = [8,20,23,30,32,70,77,96,103,112,125,128,136,140,146,162,175,181];
  assert.deepEqual(Object.keys(notes).map(Number), expectedContinued);
  assert.equal(rows.length,191);
  const allIDs = new Set(entries.flatMap(r=>r[5].split(',')));
  const pageIDs = new Set();
  let populated = 0;
  rows.forEach(([printed,spread,side,ch,type,title,ids],i)=>{
    const p = i+1, message='printed page '+p;
    assert.equal(+printed,p,message);
    assert.equal(+spread,Math.floor(p/2)+1,message);
    assert.equal(side,p%2?'右':'左',message);
    const source = entries.filter(row=>+row[2]===p);
    if (p===104 || p===170) {
      assert.equal(source.length,0,message);
      assert.deepEqual([ch,type,title,ids],['-','空白过渡','无正文','-'],message);
      return;
    }
    populated++;
    checkPage(+ch,p,message);
    if ([140,162,181].includes(p)) {
      assert.ok(source.length>0,message);
      assert.equal(type,'考点及接续页',message);
      assert.equal(title,source.map(r=>r[4]).join('｜')+'｜接续复习 · '+notes[p][0],message);
      assert.equal(ids,[...new Set(source.flatMap(r=>r[5].split(',')).concat(notes[p][1].split(',')))].join(','),message);
    } else if (expectedContinued.includes(p)) {
      assert.equal(type,'接续页',message);
      assert.equal(source.length,0,message);
      assert.deepEqual([title,ids],notes[p],message);
    } else {
      assert.equal(type,'考点起始页',message);
      assert.ok(source.length>0,message);
      assert.equal(title,source.map(r=>r[4]).join('｜'),message);
      assert.equal(ids,[...new Set(source.flatMap(r=>r[5].split(',')))].join(','),message);
    }
    for(const id of ids.split(',')){
      assert.ok(allIDs.has(id) && id.startsWith(ch+'-'),message+' / '+id);
      pageIDs.add(id);
    }
  });
  assert.equal(populated,189);
  assert.deepEqual(pageIDs,allIDs);
});
