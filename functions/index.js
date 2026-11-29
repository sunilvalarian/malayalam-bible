// GET /?v=GEN.3.15 (or GEN.3.15-17): the link preview of a shared verse.
// Apps that show a card under a link (WhatsApp, Telegram, Facebook, …) read the page's og: tags
// without running its scripts, and never see the #/GEN/3/15 part. The share sheet (app/js/app.js,
// openShare) therefore adds ?v=; here the page's title and description become the reference and
// the verse. Only that chapter's bytes of data.js are fetched (offsets in /og-index.json, built by
// tools/build-og-index.js). Anything unexpected: the page as it is.

const MAX = 280;   // characters of verse text in the card

export async function onRequestGet(context) {
  const res = await context.next();
  try {
    const url = new URL(context.request.url);
    const m = /^([1-3]?[A-Z]{2,3})\.(\d{1,3})\.(\d{1,3})(?:-(\d{1,3}))?/.exec(url.searchParams.get('v') || '');
    if (!m || !(res.headers.get('content-type') || '').includes('text/html')) return res;
    const [, book, c, v1, v2] = m;
    const first = +v1, last = Math.max(first, Math.min(+(v2 || v1), first + 30));
    const idx = await (await context.env.ASSETS.fetch(new URL('/og-index.json', url))).json();
    const name = idx.names && idx.names[book];
    if (!name) return res;
    const ref = `${name} ${c}:${first}${last > first ? '-' + last : ''}`;
    const text = await verses(context, url, idx, `${book}.${c}`, first, last);
    const desc = text ? (text.length > MAX ? text.slice(0, MAX - 1).trim() + '…' : text) : 'പരിഷ്കരിച്ച മലയാളം ബൈബിൾ — ഈ വാക്യം Penuel ആപ്പിൽ വായിക്കുക';
    const title = `${ref} · Penuel`;
    const page = `https://${url.host}/?v=${encodeURIComponent(m[0])}#/${book}/${c}/${first}`;
    const set = (value) => ({ element(el) { el.setAttribute('content', value); } });
    return new HTMLRewriter()
      .on('title', { element(el) { el.setInnerContent(title); } })
      .on('meta[property="og:title"]', set(title))
      .on('meta[property="og:description"]', set(desc))
      .on('meta[name="description"]', set(desc))
      .on('meta[property="og:url"]', set(page))
      .transform(res);
  } catch (e) {
    return res;
  }
}

async function verses(context, url, idx, key, first, last) {
  const at = idx.ch && idx.ch[key];
  if (!at) return '';
  const r = await context.env.ASSETS.fetch(new Request(new URL('/js/data.js', url), { headers: { Range: `bytes=${at[0]}-${at[1]}` } }));
  let bytes;
  if (r.status === 206) {
    // a different data.js than the index was made for: no text rather than the wrong text
    const total = +((r.headers.get('content-range') || '').split('/')[1] || 0);
    if (total && total !== idx.size) return '';
    bytes = await r.arrayBuffer();
  } else if (r.ok) {
    const all = await r.arrayBuffer();
    if (all.byteLength !== idx.size) return '';
    bytes = all.slice(at[0], at[1] + 1);
  } else return '';
  const items = JSON.parse(new TextDecoder().decode(bytes));
  if (!Array.isArray(items)) return '';
  const out = [];
  for (const it of items) if (it && it.v >= first && it.v <= last && typeof it.t === 'string') out.push(it.t);
  return out.join(' ').replace(/\s+/g, ' ').trim();
}
