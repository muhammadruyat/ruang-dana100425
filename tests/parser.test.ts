import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isAllowedSender, parsePayment } from '../src/utils/webhookParser';

test('pembayaran QRIS', () => {
  const r = parsePayment('BRImo', 'Pembayaran QRIS ke Warung Bu Sri sebesar Rp25.000 berhasil.');
  assert.equal(r.status, 'accepted');
  assert.deepEqual([r.amount, r.merchant, r.category], [25000, 'Warung Bu Sri', 'makan']);
});

test('sisa saldo tidak dianggap nominal', () => {
  const r = parsePayment('SeaBank', 'Sisa saldo Rp1.000.000. Bayar di Indomaret sebesar Rp42.500');
  assert.equal(r.amount, 42500);
});

test('privasi', () => {
  for (const text of ['Kode OTP 123', 'PIN kamu', 'Promo hari ini Rp10.000', 'Gaji Rp5.000.000', 'Saldo masuk Rp1.000']) {
    assert.equal(parsePayment('', text).status, 'filtered_privacy', text);
  }
});

test('"pakai" bukan transportasi', () => {
  assert.equal(parsePayment('', 'Bayar pakai GoPay Rp10.000').category, 'lainnya');
});

test('domain pengirim', () => {
  assert.ok(isAllowedSender('no-reply@mail.bri.co.id'));
  assert.ok(!isAllowedSender('x@bri.co.id.jahat.com'));
});

test('peringatan PIN di footer email tidak memblokir struk', () => {
  const r = parsePayment('Transaksi berhasil', 'Pembayaran ke Alfamart sebesar Rp15.000.\nJangan berikan PIN atau OTP kepada siapa pun.');
  assert.equal(r.status, 'accepted');
  assert.equal(parsePayment('', '482913 kode kamu. Jangan berikan OTP ke siapa pun.').status, 'filtered_privacy');
});

test('notifikasi SeaBank asli', () => {
  const out = parsePayment('Realtime Transfer', 'Kamu baru melakukan transfer senilai Rp10.000 kepada CANTIKA ANIQ pada 18 Des 2026 17:49 (WIB). Jika kamu tidak melakukan ini, segera hubungi 1500130.');
  assert.deepEqual([out.status, (out as { amount?: number }).amount], ['accepted', 10000]);
  assert.equal(parsePayment('Transfer Masuk', 'Kamu menerima transfer sebesar Rp100.000').status, 'filtered_privacy');
  assert.equal(parsePayment('Topup e-wallet', 'Topup GoPay Rp50.000').status, 'filtered_privacy');
  assert.equal((parsePayment('Pembayaran QRIS berhasil', 'Pembayaran QRIS untuk warkop mamang sebesar Rp15.000') as { merchant?: string }).merchant, 'warkop mamang');
});
