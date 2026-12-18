import assert from 'node:assert/strict';
import { test } from 'node:test';
import { onRequestPost } from '../functions/api/webhooks/ingest';
import { appFromText, appPackage } from '../src/utils/webhookParser';

const call = async (url: string, headers: Record<string, string>, body = 'BRImo\nRp10.000') => {
  const request = new Request(url, { method: 'POST', headers, body });
  return (await onRequestPost({ request, env: {} } as never)).status;
};

test('tanpa kunci ditolak', async () => assert.equal(await call('https://x/api?app=id.co.bri.brimo', {}), 401));
test('aplikasi di luar daftar ditolak', async () => assert.equal(await call('https://x/api?app=com.whatsapp', { 'X-Webhook-Secret': 'k' }, 'Pesan\nRp10.000'), 403));

test('nama aplikasi dikenali lewat X-App', () => {
  assert.equal(appPackage('BRImo'), 'id.co.bri.brimo');
  assert.equal(appPackage('gojek'), 'com.gojek.app');
  assert.equal(appPackage('WhatsApp'), undefined);
});

test('nama panjang tetap dikenali, kosong ditolak', () => {
  assert.equal(appPackage('BRImo BRI'), 'id.co.bri.brimo');
  assert.equal(appPackage('SeaBank Indonesia'), 'id.co.bankbkemobile.digitalbank');
  assert.equal(appPackage(''), undefined);
  assert.equal(appPackage('[not_app_name]'), undefined);
});

test('aplikasi dideteksi dari teks bila X-App tidak terisi', () => {
  assert.equal(appFromText('BRImo\nPembayaran QRIS Rp10.000'), 'id.co.bri.brimo');
  assert.equal(appFromText('Pembayaran GoPay Rp10.000'), 'com.gojek.gopay');
  assert.equal(appFromText('Halo apa kabar'), undefined);
});

const withApp = (app: string, body: string) =>
  call('https://x/api', { 'X-Webhook-Secret': 'k', 'X-App': app }, body);

test('nama aplikasi asing ditolak, placeholder tidak', async () => {
  assert.equal(await withApp('WhatsApp', 'Pesan\nRp10.000'), 403);
  const placeholder = await withApp('{not_app_name}', 'Realtime Transfer\nRp10.000').catch(() => 'lolos validasi');
  assert.notEqual(placeholder, 403);
});
