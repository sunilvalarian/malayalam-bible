// app/js/prayers.js (rosary and Way of the Cross): every mystery / station points at verses
// app/js/data.js has, and every weekday has a set of mysteries.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readApp } from './lib/env.mjs';

const ctx = { window: {} };
vm.runInNewContext(readApp('data.js'), ctx);
vm.runInNewContext(readApp('prayers.js'), ctx);
const books = new Map(ctx.window.BIBLE_DATA.books.map((b) => [b.id, b]));
const PR = ctx.window.PRAYERS;
// Luke 2:30-31 is one sentence in this translation, printed as verse 30
const KNOWN_MISSING = new Set(['LUK 2:31']);

const verses = (ref) => {
  const m = /^(\S+) (\d+):(\d+)(?:-(\d+))?$/.exec(ref);
  assert.ok(m, 'reference format: ' + ref);
  const b = books.get(m[1]);
  assert.ok(b, 'book ' + m[1]);
  const ch = b.chapters[m[2]] || [];
  const out = [];
  for (let v = +m[3]; v <= +(m[4] || m[3]); v++) out.push([v, ch.some((it) => it.v === v)]);
  return out;
};

test('rosary: four sets of five mysteries, a set for every weekday', () => {
  assert.equal(PR.rosary.sets.length, 4);
  const ids = new Set(PR.rosary.sets.map((s) => s.id));
  assert.equal(PR.rosary.days.length, 7);
  PR.rosary.days.forEach((d) => assert.ok(ids.has(d), d));
  PR.rosary.sets.forEach((s) => assert.equal(s.items.length, 5, s.id));
  assert.ok(PR.rosary.prayers.length >= 3);
});

test('Way of the Cross: fourteen stations', () => {
  assert.equal(PR.stations.items.length, 14);
  assert.ok(PR.stations.response);
});

test('every passage is in the bundled text', () => {
  const all = [...PR.rosary.sets.flatMap((s) => s.items), ...PR.stations.items];
  for (const [title, ref] of all) {
    assert.ok(title, ref);
    const chap = ref.split(':')[0];
    const missing = verses(ref).filter(([v, ok]) => !ok && !KNOWN_MISSING.has(`${chap}:${v}`)).map(([v]) => v);
    assert.deepEqual(missing, [], `${ref} (${title}) missing verses`);
  }
});
