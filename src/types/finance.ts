export type PartnerId = 'partner_a' | 'partner_b';

export type ExpenseSource = 'manual' | 'macrodroid_notif' | 'email_webhook';

export type SplitType = 'equal_50_50' | 'custom_ratio' | 'full_payer';

export type ExpenseCategory =
  | 'Makan & Minum'
  | 'Belanja Bulanan'
  | 'Transportasi'
  | 'Hiburan & Kencan'
  | 'Tagihan & Utilitas'
  | 'Lainnya';

export interface PartnerProfile {
  id: PartnerId;
  name: string;
  initial: string;
  roleLabel: string;
}

export interface Transaction {
  id: string;
  coupleId: string;
  title: string;
  merchant: string;
  amount: number;
  category: ExpenseCategory;
  paidBy: PartnerId;
  splitType: SplitType;
  /** Percentage (0-100) borne by Partner A. For equal_50_50 this is 50. */
  ratioPartnerA: number;
  source: ExpenseSource;
  sourceApp?: string;
  dedupeHash: string;
  isVerified: boolean;
  notes?: string;
  rawPayloadPreview?: string;
  occurredAt: string;
}

export interface Settlement {
  id: string;
  fromPartner: PartnerId;
  toPartner: PartnerId;
  amount: number;
  note: string;
  settledAt: string;
}

export interface WebhookLog {
  id: string;
  source: Exclude<ExpenseSource, 'manual'>;
  appOrSender: string;
  rawText: string;
  status: 'accepted' | 'duplicate_ignored' | 'filtered_privacy' | 'parse_failed';
  parsedAmount?: number;
  parsedMerchant?: string;
  dedupeHash: string;
  receivedAt: string;
  reason: string;
}

export interface BalanceSummary {
  totalSharedExpense: number;
  totalAutoRecordedCount: number;
  totalManualCount: number;
  paidByA: number;
  paidByB: number;
  shareOfA: number;
  shareOfB: number;
  /** Positive means Partner B owes Partner A; Negative means Partner A owes Partner B */
  netBalanceForA: number;
  categoryTotals: Array<{
    category: ExpenseCategory;
    amount: number;
    percentage: number;
  }>;
}

export interface WebhookIngestInput {
  source: Exclude<ExpenseSource, 'manual'>;
  paidBy: PartnerId;
  appPackageOrSender: string;
  title: string;
  body: string;
  receivedAtIso?: string;
  defaultSplitType?: SplitType;
}

export interface ParsedWebhookResult {
  status: 'accepted' | 'filtered_privacy' | 'parse_failed';
  reason: string;
  amount: number | null;
  merchant: string | null;
  category: ExpenseCategory;
  dedupeHash: string;
  occurredAt: string;
}
