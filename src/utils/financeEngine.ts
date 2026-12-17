import type {
  BalanceSummary,
  ExpenseCategory,
  PartnerId,
  Settlement,
  SplitType,
  Transaction,
} from '../types/finance';

export function formatIDR(amount: number): string {
  const abs = Math.round(Math.abs(amount));
  const formatted = new Intl.NumberFormat('id-ID').format(abs);
  return amount < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export function computeSplitShares(
  amount: number,
  splitType: SplitType,
  paidBy: PartnerId,
  ratioPartnerA = 50
): { shareA: number; shareB: number } {
  const safeAmount = Math.max(0, Math.round(amount));
  if (splitType === 'full_payer') {
    return paidBy === 'partner_a'
      ? { shareA: safeAmount, shareB: 0 }
      : { shareA: 0, shareB: safeAmount };
  }

  const ratioA =
    splitType === 'equal_50_50'
      ? 50
      : Math.min(100, Math.max(0, Math.round(ratioPartnerA)));

  const shareA = Math.round((safeAmount * ratioA) / 100);
  const shareB = safeAmount - shareA;
  return { shareA, shareB };
}

export function calculateCoupleBalance(
  transactions: Transaction[],
  settlements: Settlement[]
): BalanceSummary {
  let totalSharedExpense = 0;
  let totalAutoRecordedCount = 0;
  let totalManualCount = 0;
  let paidByA = 0;
  let paidByB = 0;
  let shareOfA = 0;
  let shareOfB = 0;

  const categoryMap = new Map<ExpenseCategory, number>();

  for (const tx of transactions) {
    const amt = Math.max(0, Math.round(tx.amount));
    totalSharedExpense += amt;

    if (tx.source === 'manual') {
      totalManualCount += 1;
    } else {
      totalAutoRecordedCount += 1;
    }

    if (tx.paidBy === 'partner_a') {
      paidByA += amt;
    } else {
      paidByB += amt;
    }

    const { shareA, shareB } = computeSplitShares(
      amt,
      tx.splitType,
      tx.paidBy,
      tx.ratioPartnerA
    );
    shareOfA += shareA;
    shareOfB += shareB;

    categoryMap.set(tx.category, (categoryMap.get(tx.category) ?? 0) + amt);
  }

  // Net balance from Partner A's perspective before settlements:
  // If Partner A paid more than Partner A's fair share, Partner B owes Partner A.
  let netBalanceForA = paidByA - shareOfA;

  for (const s of settlements) {
    const sAmt = Math.max(0, Math.round(s.amount));
    if (s.fromPartner === 'partner_b' && s.toPartner === 'partner_a') {
      // Partner B paid back Partner A, reducing what B owes A
      netBalanceForA -= sAmt;
    } else if (s.fromPartner === 'partner_a' && s.toPartner === 'partner_b') {
      // Partner A paid back Partner B, reducing what A owes B (increasing A's net)
      netBalanceForA += sAmt;
    }
  }

  const categoryTotals = Array.from(categoryMap.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      percentage:
        totalSharedExpense > 0
          ? Math.round((amount / totalSharedExpense) * 100)
          : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    totalSharedExpense,
    totalAutoRecordedCount,
    totalManualCount,
    paidByA,
    paidByB,
    shareOfA,
    shareOfB,
    netBalanceForA,
    categoryTotals,
  };
}

export function buildTransactionsCsv(
  transactions: Transaction[],
  partnerNames: Record<PartnerId, string>
): string {
  const headers = [
    'ID',
    'Tanggal',
    'Judul',
    'Merchant',
    'Kategori',
    'Nominal_IDR',
    'Dibayar_Oleh',
    'Skema_Split',
    'Porsi_Partner_A_Pct',
    'Sumber',
    'Terverifikasi',
  ];

  const escapeCsv = (val: string | number | boolean) => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const rows = transactions.map((tx) =>
    [
      tx.id,
      tx.occurredAt,
      tx.title,
      tx.merchant,
      tx.category,
      tx.amount,
      partnerNames[tx.paidBy],
      tx.splitType,
      tx.ratioPartnerA,
      tx.source,
      tx.isVerified ? 'Ya' : 'Belum',
    ]
      .map(escapeCsv)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}
