import assert from 'node:assert/strict';
import { test } from 'node:test';
import { onRequestPost } from '../functions/api/webhooks/ingest';

const call = async (url: string, headers: Record<string, string>) => {
  const request = new Request(url, { method: 'POST', headers, body: 'BRImo\nRp10.000' });
  return (await onRequestPost({ request, env: {} } as never)).status;
};

test('tanpa kunci ditolak', async () => assert.equal(await call('https://x/api?app=id.co.bri.brimo', {}), 401));
test('aplikasi di luar daftar ditolak', async () => assert.equal(await call('https://x/api?app=com.whatsapp', { 'X-Webhook-Secret': 'k' }), 403));
