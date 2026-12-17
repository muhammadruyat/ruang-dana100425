import assert from 'node:assert/strict';
import { test } from 'node:test';
import { netForA, shareOfA, toCsv, type Settlement, type Tx } from '../src/utils/financeEngine';

const tx = (over: Partial<Tx>) => ({ amount_idr: 100000, split_scheme: 'equal_50_50', ratio_partner_a: 50, paid_by_user_id: 'a', ...over }) as Tx;

test('porsi Partner A untuk tiap skema', () => {
  assert.equal(shareOfA(tx({}), true), 50000);
  assert.equal(shareOfA(tx({ split_scheme: 'custom_ratio', ratio_partner_a: 60 }), true), 60000);
  assert.equal(shareOfA(tx({ split_scheme: 'full_payer' }), false), 0);
  assert.equal(shareOfA(tx({ split_scheme: 'talangan' }), false), 100000);
});

test('saldo bersih jadi nol setelah pelunasan', () => {
  const txs = [tx({ amount_idr: 662000 })];
  assert.equal(netForA(txs, [], 'a'), 331000);
  assert.equal(netForA(txs, [{ from_user_id: 'b', to_user_id: 'a', amount_idr: 331000 } as Settlement], 'a'), 0);
});

test('CSV menetralkan formula', () => {
  assert.equal(toCsv([['=1+1', 'a"b']]), `"'=1+1","a""b"`);
});
