const $ = id => document.getElementById(id);
const KEY = 'prospect-admin-token';
let signups = [];

const api = (format = '') => fetch('/api/admin/waitlist' + (format ? '?format=' + format : ''), {
  headers: { Authorization: 'Bearer ' + sessionStorage.getItem(KEY) }, cache: 'no-store'
});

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
  $('rows').replaceChildren(...shown.map(s => { const tr = el('tr'); tr.append(el('td', s.email), el('td', fmt(s.created_at)), el('td', s.source || '—')); return tr; }));
  $('updated').textContent = `Showing ${shown.length} of ${signups.length} · updated ${new Date().toLocaleTimeString('en-GB')}`;
}

async function load() {
  const res = await api();
  if (res.status === 401) { signOut('That token was not accepted.'); return; }
  if (!res.ok) { $('error').textContent = (await res.json().catch(() => ({}))).error || 'Could not load signups.'; return; }
  signups = (await res.json()).signups;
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
  const res = await api('csv'); if (!res.ok) return;
  const a = el('a'); a.href = URL.createObjectURL(await res.blob());
  a.download = `prospect-waitlist-${dayKey(new Date())}.csv`; a.click(); URL.revokeObjectURL(a.href);
});
setInterval(() => { if (!$('dash').hidden && document.visibilityState === 'visible') load(); }, 60000);
if (sessionStorage.getItem(KEY)) load();
