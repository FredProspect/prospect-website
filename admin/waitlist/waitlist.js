const $ = id => document.getElementById(id);
const KEY = 'prospect-admin-token';
let signups = [];

const api = () => fetch('https://prospect-public-website-staging.up.railway.app/api/waitlist/export', {
  headers: { Authorization: 'Bearer ' + sessionStorage.getItem(KEY) }, cache: 'no-store'
});

// Minimal RFC 4180 parser for the export's fully quoted CSV.
function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  return body.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}
const unprotect = v => v.replace(/^'(?=[=+@-])/, '');
let lastCsv = '';

const dayKey = d => d.toISOString().slice(0, 10);
const fmt = iso => new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

function el(tag, text, cls) { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }

function render() {
  const now = Date.now(), day = 864e5, today = dayKey(new Date());
  const since = n => signups.filter(s => now - Date.parse(s.created_at) < n * day).length;
  $('s-total').textContent = signups.length;
  $('s-today').textContent = signups.filter(s => s.created_at.startsWith(today)).length;
  $('s-week').textContent = since(7);
  $('s-month').textContent = since(30);
  $('s-confirmed').textContent = signups.filter(s => s.confirmed_at).length;
  $('s-referred').textContent = signups.filter(s => s.referred_by).length;
  // Same thresholds as tierFor in server.mjs; the export counts confirmed referrals once email confirmation is on.
  $('s-beta').textContent = signups.filter(s => +s.referrals >= 3 && +s.referrals < 10).length;
  $('s-founding').textContent = signups.filter(s => +s.referrals >= 10).length;

  const counts = {};
  for (const s of signups) counts[s.created_at.slice(0, 10)] = (counts[s.created_at.slice(0, 10)] || 0) + 1;
  const days = Array.from({ length: 30 }, (_, i) => dayKey(new Date(now - (29 - i) * day)));
  const max = Math.max(1, ...days.map(d => counts[d] || 0));
  $('chart').replaceChildren(...days.map(d => { const b = el('div'); const n = counts[d] || 0; b.style.height = (n / max * 100) + '%'; b.title = `${d}: ${n}`; return b; }));

  const src = {};
  for (const s of signups) { const k = s.source || 'unknown'; src[k] = (src[k] || 0) + 1; }
  const sorted = Object.entries(src).sort((a, b) => b[1] - a[1]);
  const top = sorted[0]?.[1] || 1;
  $('sources').replaceChildren(...sorted.map(([k, n]) => { const li = el('li'); const bar = el('div', null, 'bar'); bar.style.width = (n / top * 100) + '%'; li.append(el('span', k), el('div').appendChild(bar).parentNode, el('b', n)); return li; }));
  if (!sorted.length) $('sources').replaceChildren(el('li', 'No signups yet.', 'muted'));

  const q = $('search').value.trim().toLowerCase();
  const shown = signups.filter(s => !q || s.email.includes(q) || (s.source || '').toLowerCase().includes(q));
  $('rows').replaceChildren(...shown.map(s => { const tr = el('tr'); tr.append(el('td', s.position), el('td', s.email), el('td', fmt(s.created_at)), el('td', s.source || '—'), el('td', s.confirmed_at ? fmt(s.confirmed_at) : '—'), el('td', s.referrals || '0'), el('td', +s.referrals >= 10 ? 'Founding Member' : +s.referrals >= 3 ? 'January beta' : '—')); return tr; }));
  $('updated').textContent = `Showing ${shown.length} of ${signups.length} · updated ${new Date().toLocaleTimeString('en-GB')}`;
}

async function load() {
  const res = await api();
  if (res.status === 401 || res.status === 404) { signOut('That token was not accepted.'); return; }
  if (!res.ok) { $('error').textContent = (await res.json().catch(() => ({}))).error || 'Could not load signups.'; return; }
  lastCsv = await res.text();
  signups = parseCsv(lastCsv).map(r => ({ ...r, email: unprotect(r.email) })).sort((a, b) => b.created_at.localeCompare(a.created_at));
  $('login').hidden = true; $('dash').hidden = false; $('actions').hidden = false;
  render();
}

function signOut(msg = '') {
  sessionStorage.removeItem(KEY); signups = [];
  $('dash').hidden = true; $('actions').hidden = true; $('login').hidden = false;
  $('error').textContent = msg;
}

$('login').addEventListener('submit', e => { e.preventDefault(); sessionStorage.setItem(KEY, $('token').value.trim()); $('token').value = ''; load(); });
$('refresh').addEventListener('click', load);
$('signout').addEventListener('click', () => signOut());
$('search').addEventListener('input', render);
$('csv').addEventListener('click', async () => {
  const a = el('a'); a.href = URL.createObjectURL(new Blob([lastCsv], { type: 'text/csv' }));
  a.download = `prospect-waitlist-${dayKey(new Date())}.csv`; a.click(); URL.revokeObjectURL(a.href);
});
setInterval(() => { if (!$('dash').hidden && document.visibilityState === 'visible') load(); }, 60000);
if (sessionStorage.getItem(KEY)) load();
