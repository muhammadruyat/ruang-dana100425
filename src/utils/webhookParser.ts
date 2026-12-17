import type {
  ExpenseCategory,
  ParsedWebhookResult,
  WebhookIngestInput,
} from '../types/finance';

const PRIVACY_OR_NON_EXPENSE_PATTERNS = [
  /\botp\b/i,
  /kode\s*(verifikasi|keamanan|akses)/i,
  /jangan\s*berikan\s*kode/i,
  /promo\s*(spesial|diskon|cashback)/i,
  /cashback\s*masuk/i,
  /uang\s*masuk/i,
  /saldo\s*masuk/i,
  /top\s*up\s*berhasil\s*dari/i,
  /gaji\s*bulanan/i,
];

const CATEGORY_KEYWORDS: Array<{ category: ExpenseCategory; keywords: RegExp[] }> = [
  {
    category: 'Makan & Minum',
    keywords: [
      /kopi|coffee|kenangan|fore|starbucks|janji\s*jiwa/i,
      /gofood|grabfood|shopeefood|martabak|sate|ramen|sushi|bakmi|resto|warung|cafe|kafe|makan/i,
    ],
  },
  {
    category: 'Belanja Bulanan',
    keywords: [
      /indomaret|alfamart|alfamidi|superindo|grand\s*lucky|ranch\s*market|hypermart|lottemart|tokopedia|shopee|blibli|astro|sayurbox/i,
    ],
  },
  {
    category: 'Transportasi',
    keywords: [
      /goride|gocar|grabcar|grabbike|bluebird|kai|mrt|krl|transjakarta|pertamina|shell|spbu|parkir|tol|e-money/i,
    ],
  },
  {
    category: 'Hiburan & Kencan',
    keywords: [
      /xxi|cgv|cinepolis|bioskop|netflix|spotify|tiket\.com|traveloka|hotel|karaoke/i,
    ],
  },
  {
    category: 'Tagihan & Utilitas',
    keywords: [
      /pln|listrik|pdam|indihome|biznet|myrepublic|telkomsel|xl|indosat|wifi|air|ipl|bpjs/i,
    ],
  },
];

export function extractAmountIDR(text: string): number | null {
  // Match Indonesian Rupiah formats like:
  // Rp 125.000, Rp125.000,00, IDR 1.250.500, Rp 42.500,-
  const regex = /(?:Rp|IDR)\.?\s*([0-9]{1,3}(?:[.,][0-9]{3})+|[0-9]+)(?:[.,]([0-9]{2}))?/i;
  const match = text.match(regex);
  if (!match) return null;

  const rawIntegerPart = match[1].replace(/[.,]/g, '');
  const parsed = Number.parseInt(rawIntegerPart, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
}

export function extractMerchant(title: string, body: string): string {
  const combined = `${title} ${body}`;

  const explicitMerchant = combined.match(
    /(?:Merchant|Toko|Outlet|Penerima)\s*[:\-]\s*([A-Za-z0-9\s&'.-]{2,40})/i
  );
  if (explicitMerchant?.[1]) {
    return cleanMerchantName(explicitMerchant[1]);
  }

  const prepositionMerchant = combined.match(
    /(?:\bdi\b|\bke\b|\bat\b|\bto\b)\s+([A-Za-z0-9][A-Za-z0-9\s&'.-]{1,36}?)(?=\s+(?:sebesar|senilai|berhasil|sukses|pada|tgl|rp|idr|dengan|via|$|[.,\n]))/i
  );
  if (prepositionMerchant?.[1]) {
    return cleanMerchantName(prepositionMerchant[1]);
  }

  if (
    title &&
    !/seabank|bri|brimo|shopeepay|shopee|gopay|gojek|transaksi|pembayaran|notifikasi/i.test(
      title
    )
  ) {
    return cleanMerchantName(title);
  }

  return 'Merchant QRIS / Transfer';
}

function cleanMerchantName(raw: string): string {
  return raw
    .replace(/\s+/g, ' ')
    .replace(/^[-:.\s]+|[-:.\s]+$/g, '')
    .slice(0, 42);
}

export function detectCategory(text: string): ExpenseCategory {
  for (const rule of CATEGORY_KEYWORDS) {
    if (rule.keywords.some((kw) => kw.test(text))) {
      return rule.category;
    }
  }
  return 'Lainnya';
}

export function generateDedupeHash(
  amount: number,
  merchant: string,
  occurredAtIso: string
): string {
  // Bucket timestamp to 10-minute window so notification + email for the same
  // QRIS/card transaction collide cleanly on the same dedupe hash.
  const ms = Date.parse(occurredAtIso);
  const bucket = Number.isFinite(ms)
    ? Math.floor(ms / (10 * 60 * 1000))
    : 0;
  const normalizedMerchant = merchant
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 14);
  const seed = `${amount}:${normalizedMerchant}:${bucket}`;

  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `tx_${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

export function parseNotificationOrEmail(
  input: WebhookIngestInput
): ParsedWebhookResult {
  const occurredAt = input.receivedAtIso || new Date().toISOString();
  const fullText = `${input.title}\n${input.body}`.trim();

  if (PRIVACY_OR_NON_EXPENSE_PATTERNS.some((pattern) => pattern.test(fullText))) {
    return {
      status: 'filtered_privacy',
      reason:
        'Difilter otomatis oleh aturan privasi (OTP, promo, atau dana masuk bukan pengeluaran).',
      amount: null,
      merchant: null,
      category: 'Lainnya',
      dedupeHash: generateDedupeHash(0, 'filtered', occurredAt),
      occurredAt,
    };
  }

  const amount = extractAmountIDR(fullText);
  if (amount === null) {
    return {
      status: 'parse_failed',
      reason:
        'Nominal Rupiah (Rp/IDR) tidak ditemukan dalam payload notifikasi atau email.',
      amount: null,
      merchant: null,
      category: 'Lainnya',
      dedupeHash: generateDedupeHash(0, 'failed', occurredAt),
      occurredAt,
    };
  }

  const merchant = extractMerchant(input.title, input.body);
  const category = detectCategory(`${input.appPackageOrSender} ${fullText}`);
  const dedupeHash = generateDedupeHash(amount, merchant, occurredAt);

  return {
    status: 'accepted',
    reason: 'Berhasil diekstrak dan divalidasi untuk pencatatan real-time.',
    amount,
    merchant,
    category,
    dedupeHash,
    occurredAt,
  };
}
