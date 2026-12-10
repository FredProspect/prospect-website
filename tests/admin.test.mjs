import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../server.mjs';
const secret = 'controlled-test-secret-32-characters-long';
const adminToken = 'admin-token-for-tests-123456';
test('admin waitlist endpoint requires the token and returns signups as JSON and CSV', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'prospect-admin-'));
  const server = createApp({ origin: 'https://prospectpartnership.co.uk', dbPath: join(folder, 'w.sqlite'), secret, adminToken });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}`;
  try {
    await fetch(url + '/api/waitlist', { method: 'POST', headers: { Origin: 'https://prospectpartnership.co.uk', 'Content-Type': 'application/json' }, body: JSON.stringify({ email: '=evil@example.com', consent: true, source: 'hero' }) });
    assert.equal((await fetch(url + '/api/admin/waitlist')).status, 401);
    assert.equal((await fetch(url + '/api/admin/waitlist', { headers: { Authorization: 'Bearer wrong' } })).status, 401);
    const auth = { headers: { Authorization: 'Bearer ' + adminToken } };
    const json = await (await fetch(url + '/api/admin/waitlist', auth)).json();
    assert.equal(json.total, 1); assert.equal(json.signups[0].source, 'hero');
    const csv = await (await fetch(url + '/api/admin/waitlist?format=csv', auth)).text();
    assert.match(csv, /"'=evil@example.com"/);
    const page = await fetch(url + '/admin/waitlist');
    assert.equal(page.status, 200); assert.match(await page.text(), /Waitlist tracker/);
  } finally { server.closeAllConnections(); await new Promise(r => server.close(r)); rmSync(folder, { recursive: true, force: true }); }
});
test('admin endpoint is disabled when no token is configured', async () => {
  const server = createApp({ origin: 'https://x.test' });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  try { assert.equal((await fetch(`http://127.0.0.1:${server.address().port}/api/admin/waitlist`, { headers: { Authorization: 'Bearer ' } })).status, 401); }
  finally { server.closeAllConnections(); await new Promise(r => server.close(r)); }
});
