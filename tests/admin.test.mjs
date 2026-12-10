import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server.mjs';
test('waitlist tracker page and assets are served without exposing data', async () => {
  const server = createApp({ origin: 'https://prospectpartnership.co.uk', mailer: null });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}`;
  try {
    const page = await fetch(url + '/admin/waitlist');
    assert.equal(page.status, 200);
    assert.match(page.headers.get('x-robots-tag'), /noindex/);
    assert.match(await page.text(), /Waitlist tracker/);
    assert.equal((await fetch(url + '/admin/waitlist.js')).status, 200);
    assert.equal((await fetch(url + '/admin/waitlist.css')).status, 200);
    assert.doesNotMatch(await (await fetch(url + '/admin/waitlist')).text(), /@/);
  } finally { server.closeAllConnections(); await new Promise(r => server.close(r)); }
});
