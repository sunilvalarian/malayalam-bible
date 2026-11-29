// functions/index.js — the link preview of a shared verse (/?v=GEN.3.15), and app/og-index.json
// (tools/build-og-index.js), which says where each chapter is in app/js/data.js.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { ROOT } from './lib/env.mjs';

const require = createRequire(import.meta.url);
const { buildIndex } = require(path.join(ROOT, 'tools', 'build-og-index.js'));
const dataText = fs.readFileSync(path.join(ROOT, 'app', 'js', 'data.js'), 'utf8');
const dataBytes = fs.readFileSync(path.join(ROOT, 'app', 'js', 'data.js'));

test('app/og-index.json is up to date with app/js/data.js (run node tools/build-og-index.js)', () => {
  const stored = JSON.parse(fs.readFileSync(path.join(ROOT, 'app', 'og-index.json'), 'utf8'));
  assert.deepEqual(stored, buildIndex(dataText));
});

test('every chapter offset holds that chapter as JSON', () => {
  const idx = buildIndex(dataText);
  const ctx = { window: {} };
  new Function('window', dataText)(ctx.window);
  for (const b of ctx.window.BIBLE_DATA.books) {
    for (const [c, items] of Object.entries(b.chapters)) {
      const [s, e] = idx.ch[`${b.id}.${c}`];
      assert.deepEqual(JSON.parse(dataBytes.subarray(s, e + 1).toString('utf8')), items, `${b.id} ${c}`);
    }
  }
});

describe('functions/index.js', () => {
  let dir, onRequestGet;
  before(async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'og-test-'));
    fs.copyFileSync(path.join(ROOT, 'functions', 'index.js'), path.join(dir, 'index.js'));
    fs.writeFileSync(path.join(dir, 'package.json'), '{ "type": "module" }');
    ({ onRequestGet } = await import(pathToFileURL(path.join(dir, 'index.js')).href));
  });
  after(() => { fs.rmSync(dir, { recursive: true, force: true }); delete globalThis.HTMLRewriter; });

  // the static files of app/, with Range requests like Cloudflare's asset server
  const ASSETS = (range = true) => ({
    async fetch(req) {
      const u = new URL(req.url || req);
      const file = fs.readFileSync(path.join(ROOT, 'app', u.pathname));
      const r = range && req.headers && req.headers.get('range');
      if (r) {
        const [, s, e] = /bytes=(\d+)-(\d+)/.exec(r);
        return new Response(file.subarray(+s, +e + 1), { status: 206, headers: { 'content-range': `bytes ${s}-${e}/${file.length}` } });
      }
      return new Response(file);
    },
  });
  // what HTMLRewriter would set: selector → value
  globalThis.HTMLRewriter = class {
    constructor() { this.set = {}; }
    on(sel, h) {
      const el = { setAttribute: (k, v) => { this.set[sel] = v; }, setInnerContent: (v) => { this.set[sel] = v; } };
      h.element(el);
      return this;
    }
    transform() { return { rewritten: this.set }; }
  };
  const page = () => new Response('<html></html>', { headers: { 'content-type': 'text/html; charset=utf-8' } });
  const call = (q, range) => onRequestGet({ request: new Request('https://penuel.pages.dev/' + q), env: { ASSETS: ASSETS(range) }, next: async () => page() });

  test('no ?v=: the page as it is', async () => {
    const res = await call('');
    assert.ok(res instanceof Response);
  });
  test('?v=JHN.3.16: the reference and the verse in the card', async () => {
    for (const range of [true, false]) {
      const res = await call('?v=JHN.3.16', range);
      const s = res.rewritten;
      assert.match(s['meta[property="og:title"]'], /^യോഹന്നാൻ 3:16 · Penuel$/);
      assert.ok(s['meta[property="og:description"]'].length > 20, 'verse text');
      assert.equal(s['meta[property="og:url"]'], 'https://penuel.pages.dev/?v=JHN.3.16#/JHN/3/16');
    }
  });
  test('a range of verses, and an unknown book', async () => {
    const res = await call('?v=GEN.1.1-3');
    assert.match(res.rewritten.title, /^ഉത്പത്തി 1:1-3/);
    assert.ok(res.rewritten['meta[property="og:description"]'].startsWith('ആദിയിൽ'));
    assert.ok((await call('?v=XYZ.1.1')) instanceof Response);
  });
});
