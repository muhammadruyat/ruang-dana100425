export type Scheme = 'equal_50_50' | 'custom_ratio' | 'full_payer' | 'talangan';
export type Role = 'partner_a' | 'partner_b';
export type Source = 'manual' | 'macrodroid_notif' | 'email_webhook';

export type Tx = {
  id: string;
  category_id: string | null;
  paid_by_user_id: string;
  title: string;
  merchant: string;
  amount_idr: number;
  split_scheme: Scheme;
  ratio_partner_a: number;
  source: Source;
  source_app_or_sender: string | null;
  is_verified: boolean;
  raw_payload_preview: string | null;
  occurred_at: string;
};

export type Settlement = {
  id: string;
  from_user_id: string;
  to_user_id: string;
  amount_idr: number;
  note: string | null;
  settled_at: string;
};

export const rupiah = (n: number) => `${n < 0 ? '-' : ''}Rp ${Math.abs(Math.round(n)).toLocaleString('id-ID')}`;

export function shareOfA(tx: Pick<Tx, 'amount_idr' | 'split_scheme' | 'ratio_partner_a'>, paidByA: boolean) {
  if (tx.split_scheme === 'full_payer') return paidByA ? tx.amount_idr : 0;
  if (tx.split_scheme === 'talangan') return paidByA ? 0 : tx.amount_idr;
  const ratio = tx.split_scheme === 'equal_50_50' ? 50 : tx.ratio_partner_a;
  return Math.round((tx.amount_idr * ratio) / 100);
}

// Positif berarti Partner B berutang ke Partner A.
export function netForA(txs: Tx[], settlements: Settlement[], userA: string) {
  let net = 0;
  for (const tx of txs) {
    const paidByA = tx.paid_by_user_id === userA;
    net += (paidByA ? tx.amount_idr : 0) - shareOfA(tx, paidByA);
  }
  for (const s of settlements) net += s.from_user_id === userA ? s.amount_idr : -s.amount_idr;
  return net;
}

export const monthOf = (iso: string) =>
  new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }).slice(0, 7);

export function toCsv(rows: (string | number)[][]) {
  return rows
    .map((row) =>
      row
        .map((value) => {
          let s = String(value);
          // Teks dari notifikasi bisa dieksekusi Excel sebagai formula.
          if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
          return `"${s.replace(/"/g, '""')}"`;
        })
        .join(','),
    )
    .join('\n');
}
