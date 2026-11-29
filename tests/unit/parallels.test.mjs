// app/js/parallels.js (gospel parallels) holds only references: every one must point at verses
// that app/js/data.js has, or the parallels window shows a passage as missing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readApp } from './lib/env.mjs';

const ctx = { window: {} };
vm.runInNewContext(readApp('data.js'), ctx);
vm.runInNewContext(readApp('parallels.js'), ctx);
const books = new Map(ctx.window.BIBLE_DATA.books.map((b) => [b.id, b]));
const entries = ctx.window.PARALLELS;
const GOSPELS = ['MAT', 'MRK', 'LUK', 'JHN'];

// verses inside a parallel's range that the bundled text doesn't have (the window shows the rest):
// Matthew 11:23-24 aren't in the text yet; Matthew 14:7 is printed as part of verse 6;
// Luke 23:17 isn't in this translation (a later addition to the Greek text).
const KNOWN_MISSING = new Set(['MAT 11:23', 'MAT 11:24', 'MAT 14:7', 'LUK 23:17']);

// "c:v", "c:v-v" or "c1:v1-c2:v2" → { c1, v1, c2, v2 }
const parse = (ref) => {
  const m = /^(\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$/.exec(ref);
  if (!m) return null;
  const c1 = +m[1], v1 = +m[2];
  return { c1, v1, c2: m[3] ? +m[3] : c1, v2: m[4] ? +m[4] : v1 };
};
const verses = (id, c) => {
  const ch = books.get(id)?.chapters[c];
  return ch ? [...new Set(ch.filter((it) => typeof it.v === 'number').map((it) => it.v))] : [];
};

test('every parallel has a title and at least two gospels, and nothing else', () => {
  assert.ok(Array.isArray(entries) && entries.length >= 70, `entries: ${entries && entries.length}`);
  const titles = new Set();
  for (const e of entries) {
    assert.equal(typeof e.t, 'string');
    assert.ok(e.t.trim(), 'title');
    assert.ok(!titles.has(e.t), `duplicate title ${e.t}`);
    titles.add(e.t);
    for (const k of Object.keys(e)) assert.ok(k === 't' || GOSPELS.includes(k), `${e.t}: key ${k}`);
    const n = GOSPELS.filter((g) => e[g]).length;
    assert.ok(n >= 2, `${e.t}: ${n} gospel(s)`);
  }
});

test('every referenced verse of every parallel is in the bundled text', () => {
  const missing = [];
  for (const e of entries) {
    for (const id of GOSPELS) {
      if (!e[id]) continue;
      const r = parse(e[id]);
      assert.ok(r, `${e.t}: ${id} ${e[id]} is not "c:v", "c:v-v" or "c1:v1-c2:v2"`);
      assert.ok(r.c1 < r.c2 || (r.c1 === r.c2 && r.v1 <= r.v2), `${e.t}: ${id} ${e[id]} runs backwards`);
      for (let c = r.c1; c <= r.c2; c++) {
        const have = verses(id, c);
        if (!have.length) { missing.push(`${id} ${c}`); continue; }
        const from = c === r.c1 ? r.v1 : 1;
        const to = c === r.c2 ? r.v2 : Math.max(...have);
        for (let v = from; v <= to; v++) {
          if (!have.includes(v) && !KNOWN_MISSING.has(`${id} ${c}:${v}`)) missing.push(`${id} ${c}:${v} (${e.t})`);
        }      }
    }
  }
  assert.deepEqual(missing, []);
});
