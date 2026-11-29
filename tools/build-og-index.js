/*
 * app/og-index.json: where each chapter's JSON sits in app/js/data.js (byte offsets), and the book
 * names. functions/index.js reads it to put a shared verse into the link preview (the card WhatsApp,
 * Telegram, … show under a link like https://penuel.pages.dev/?v=GEN.3.15#/GEN/3/15): it fetches only
 * that chapter's bytes of data.js instead of the whole 13 MB.
 *
 *   node tools/build-og-index.js      (tools/build-data.js runs it after writing data.js)
 *
 * Run it again whenever app/js/data.js changes (also after replacing it with a data.js exported from
 * the app); tests/unit/og-index.test.mjs fails while it is out of date. If it is stale anyway, the
 * function notices (size check) and shows the reference without the verse text.
 */
const fs = require('fs');
const path = require('path');

function buildIndex(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  const data = JSON.parse(text.slice(start, end + 1));
  const index = { size: Buffer.byteLength(text), names: {}, ch: {} };
  let pos = 0, bytes = 0;   // character position and its byte offset, moving forward only
  const byteAt = (p) => { bytes += Buffer.byteLength(text.slice(pos, p)); pos = p; return bytes; };
  for (const b of data.books) {
    index.names[b.id] = b.name;
    for (const [c, items] of Object.entries(b.chapters)) {
      const json = JSON.stringify(items);
      const at = text.indexOf(json, pos);
      if (at < 0) throw new Error(`${b.id} ${c}: not found in data.js`);
      const s = byteAt(at);
      index.ch[`${b.id}.${c}`] = [s, s + Buffer.byteLength(json) - 1];
      byteAt(at + json.length);
    }
  }
  return index;
}

module.exports = { buildIndex };

if (require.main === module) {
  const root = path.join(__dirname, '..');
  const text = fs.readFileSync(path.join(root, 'app', 'js', 'data.js'), 'utf8');
  const index = buildIndex(text);
  const out = path.join(root, 'app', 'og-index.json');
  fs.writeFileSync(out, JSON.stringify(index));
  console.log(`Wrote ${Object.keys(index.ch).length} chapters → ${path.relative(process.cwd(), out)}`);
}
