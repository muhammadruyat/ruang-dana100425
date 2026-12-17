import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTransactionsCsv,
  calculateCoupleBalance,
  computeSplitShares,
  formatIDR,
} from './financeEngine';
import {
  extractAmountIDR,
  generateDedupeHash,
  parseNotificationOrEmail,
} from './webhookParser';
import type { Settlement, Transaction } from '../types/finance';

test('formatIDR formats positive and negative Rupiah accurately', () => {
  assert.equal(formatIDR(125000), 'Rp 125.000');
  assert.equal(formatIDR(-45500), '-Rp 45.500');
  assert.equal(formatIDR(0), 'Rp 0');
});

test('computeSplitShares distributes odd amounts without losing 1 Rupiah', () => {
  const split = computeSplitShares(10001, 'equal_50_50', 'partner_a');
  assert.equal(split.shareA + split.shareB, 10001);
  assert.equal(split.shareA, 5001);
  assert.equal(split.shareB, 5000);

  const custom = computeSplitShares(200000, 'custom_ratio', 'partner_b', 70);
  assert.equal(custom.shareA, 140000);
  assert.equal(custom.shareB, 60000);

  const full = computeSplitShares(90000, 'full_payer', 'partner_b');
  assert.equal(full.shareA, 0);
  assert.equal(full.shareB, 90000);
});

test('calculateCoupleBalance computes net owed balance and settlements correctly', () => {
  const txs: Transaction[] = [
    {
      id: 't1',
      coupleId: 'c1',
      title: 'Belanja Mingguan',
      merchant: 'Superindo',
      amount: 300000,
      category: 'Belanja Bulanan',
      paidBy: 'partner_a',
      splitType: 'equal_50_50',
      ratioPartnerA: 50,
      source: 'macrodroid_notif',
      dedupeHash: 'h1',
      isVerified: true,
      occurredAt: '2026-12-10T10:00:00.000Z',
    },
    {
      id: 't2',
      coupleId: 'c1',
      title: 'Kopi Sore',
      merchant: 'Fore Coffee',
      amount: 100000,
      category: 'Makan & Minum',
      paidBy: 'partner_b',
      splitType: 'equal_50_50',
      ratioPartnerA: 50,
      source: 'manual',
      dedupeHash: 'h2',
      isVerified: true,
      occurredAt: '2026-12-11T09:00:00.000Z',
    },
  ];

  const summaryBefore = calculateCoupleBalance(txs, []);
  // Total = 400.000, fair share = 200.000 each. A paid 300.000 => B owes A 100.000
  assert.equal(summaryBefore.totalSharedExpense, 400000);
  assert.equal(summaryBefore.netBalanceForA, 100000);
  assert.equal(summaryBefore.totalAutoRecordedCount, 1);
  assert.equal(summaryBefore.totalManualCount, 1);

  const settlements: Settlement[] = [
    {
      id: 's1',
      fromPartner: 'partner_b',
      toPartner: 'partner_a',
      amount: 100000,
      note: 'Transfer BCA',
      settledAt: '2026-12-12T12:00:00.000Z',
    },
  ];

  const summaryAfter = calculateCoupleBalance(txs, settlements);
  assert.equal(summaryAfter.netBalanceForA, 0);
});

test('extractAmountIDR handles Indonesian Bank & E-Wallet currency strings', () => {
  assert.equal(extractAmountIDR('Pembayaran QRIS sebesar Rp125.000 di KOPI KENANGAN'), 125000);
  assert.equal(extractAmountIDR('Total Tagihan: IDR 1.450.000,00 berhasil'), 1450000);
  assert.equal(extractAmountIDR('Transaksi Rp 42.500,- sukses'), 42500);
  assert.equal(extractAmountIDR('Tidak ada nominal di pesan ini'), null);
});

test('parseNotificationOrEmail extracts SeaBank/BRImo/ShopeePay expense and filters OTP', () => {
  const seabankNotif = parseNotificationOrEmail({
    source: 'macrodroid_notif',
    paidBy: 'partner_a',
    appPackageOrSender: 'com.seabank.id',
    title: 'SeaBank',
    body: 'Pembayaran QRIS sebesar Rp85.000 di KOPI KENANGAN berhasil pada 16/12/2026.',
    receivedAtIso: '2026-12-16T08:03:00.000Z',
  });

  assert.equal(seabankNotif.status, 'accepted');
  assert.equal(seabankNotif.amount, 85000);
  assert.equal(seabankNotif.merchant, 'KOPI KENANGAN');
  assert.equal(seabankNotif.category, 'Makan & Minum');

  const shopeepayNotif = parseNotificationOrEmail({
    source: 'macrodroid_notif',
    paidBy: 'partner_b',
    appPackageOrSender: 'com.shopee.id',
    title: 'ShopeePay',
    body: 'Pembayaran ShopeePay Rp64.000 ke Indomaret Point berhasil.',
    receivedAtIso: '2026-12-16T09:10:00.000Z',
  });

  assert.equal(shopeepayNotif.status, 'accepted');
  assert.equal(shopeepayNotif.amount, 64000);
  assert.equal(shopeepayNotif.merchant, 'Indomaret Point');
  assert.equal(shopeepayNotif.category, 'Belanja Bulanan');

  const otpNotif = parseNotificationOrEmail({
    source: 'macrodroid_notif',
    paidBy: 'partner_a',
    appPackageOrSender: 'id.co.bri.brimo',
    title: 'BRImo OTP',
    body: 'JANGAN BERIKAN KODE OTP 839210 kepada siapa pun. Nominal Rp 500.000.',
    receivedAtIso: '2026-12-16T08:05:00.000Z',
  });

  assert.equal(otpNotif.status, 'filtered_privacy');
  assert.equal(otpNotif.amount, null);
});

test('generateDedupeHash matches between MacroDroid notification and Email within 10-minute window', () => {
  const notifHash = generateDedupeHash(85000, 'KOPI KENANGAN', '2026-12-16T08:02:00.000Z');
  const emailHash = generateDedupeHash(85000, 'Kopi Kenangan', '2026-12-16T08:07:00.000Z');
  assert.equal(notifHash, emailHash);
});

test('buildTransactionsCsv escapes commas and quotes properly', () => {
  const csv = buildTransactionsCsv(
    [
      {
        id: 'tx1',
        coupleId: 'c1',
        title: 'Makan "Sushi", Ramen',
        merchant: 'Sushi Tei',
        amount: 250000,
        category: 'Makan & Minum',
        paidBy: 'partner_a',
        splitType: 'equal_50_50',
        ratioPartnerA: 50,
        source: 'manual',
        dedupeHash: 'h1',
        isVerified: true,
        occurredAt: '2026-12-16T12:00:00.000Z',
      },
    ],
    { partner_a: 'Yatz', partner_b: 'Dinda' }
  );
  assert.ok(csv.includes('"Makan ""Sushi"", Ramen"'));
});
