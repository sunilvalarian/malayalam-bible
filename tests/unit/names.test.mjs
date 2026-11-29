// app/js/names.js (people and places): every name must be spelled as in app/js/data.js, or tapping a
// verse can't find it, and every reference must point at verses the app has.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readApp } from './lib/env.mjs';

const ctx = { window: {} };
vm.runInNewContext(readApp('data.js'), ctx);
vm.runInNewContext(readApp('names.js'), ctx);
const books = new Map(ctx.window.BIBLE_DATA.books.map((b) => [b.id, b]));
const names = ctx.window.BIBLE_NAMES;
const texts = [];
for (const b of books.values()) for (const c of Object.keys(b.chapters)) for (const it of b.chapters[c]) if (typeof it.t === 'string') texts.push(it.t);
const occurs = (s) => texts.some((t) => t.includes(s));

// headwords this text only ever writes inflected (കഫർണാമിൽ, കോറിന്തോസിൽ, …): found through their stems s
const NEVER_BARE = new Set(['കഫർണാം', 'കോറിന്തോസ്', 'താർസോസ്', 'സീലാസ്']);

const verse = (id, c, v) => {
  const b = books.get(id);
  return b && b.chapters[c] && b.chapters[c].find((it) => it.v === v);
};
const refVerses = (ref) => {
  const m = /^([1-3]?[A-Z]{2,3}) (\d+):(\d+)(?:-(\d+))?$/.exec(ref);
  assert.ok(m, `reference format: ${ref}`);
  const [, id, c, a, z] = m;
  assert.ok(books.has(id), `${ref}: book ${id}`);
  assert.ok(+a <= +(z || a), `${ref}: range`);
  const out = [];
  for (let v = +a; v <= +(z || a); v++) out.push([`${id} ${c}:${v}`, verse(id, c, v)]);
  return out;
};

test('names: every entry has a name, kind, description and references', () => {
  assert.ok(names.length >= 120, `${names.length} entries`);
  for (const e of names) {
    assert.ok(typeof e.n === 'string' && e.n.trim() === e.n && e.n, `name ${JSON.stringify(e.n)}`);
    assert.ok(Array.isArray(e.a), `${e.n}: a`);
    assert.ok(['p', 'l'].includes(e.k), `${e.n}: kind ${e.k}`);
    assert.ok(typeof e.d === 'string' && e.d.length > 20, `${e.n}: description`);
    assert.ok(Array.isArray(e.r) && e.r.length >= 1, `${e.n}: references`);
    if (e.s !== undefined) assert.ok(Array.isArray(e.s) && e.s.length, `${e.n}: s`);
  }
});

test('names: no name or other spelling is listed twice', () => {
  const seen = new Map();
  for (const e of names) for (const w of [e.n, ...e.a]) {
    assert.ok(!seen.has(w), `${w} in ${seen.get(w)} and ${e.n}`);
    seen.set(w, e.n);
  }
});

test('names: every name, other spelling and stem occurs in the bundled text', () => {
  const missing = [];
  for (const e of names) {
    if (NEVER_BARE.has(e.n)) {
      assert.ok(!occurs(e.n), `${e.n} now occurs bare: take it out of NEVER_BARE`);
      assert.ok((e.s || []).some(occurs), `${e.n}: no stem occurs`);
    } else if (!occurs(e.n)) missing.push(e.n);
    for (const w of [...e.a, ...(e.s || [])]) if (!occurs(w)) missing.push(`${e.n}: ${w}`);
  }
  assert.deepEqual(missing, []);
});

test('names: every reference is in the bundled text and mentions the entry', () => {
  const missing = [];
  for (const e of names) {
    const forms = [e.n, ...e.a, ...(e.s || [])];
    let mentioned = false;
    for (const ref of e.r) for (const [where, it] of refVerses(ref)) {
      if (!it) missing.push(`${e.n}: ${where}`);
      else if (typeof it.t === 'string' && forms.some((f) => it.t.includes(f))) mentioned = true;
    }
    assert.ok(mentioned, `${e.n}: none of its references names it`);
  }
  assert.deepEqual(missing, []);
});
