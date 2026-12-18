export const APPS: Record<string, string> = {
  'id.co.bankbkemobile.digitalbank': 'SeaBank',
  'id.co.bri.brimo': 'BRImo',
  'com.shopee.id': 'Shopee',
  'com.shopeepay.id': 'ShopeePay',
  'com.gojek.app': 'Gojek',
  'com.gojek.gopay': 'GoPay',
};

// MacroDroid satu makro hanya bisa mengirim nama aplikasi, bukan package.
export const appPackage = (app: string) => {
  const name = app.trim().toLowerCase();
  if (Object.hasOwn(APPS, app)) return app;
  if (!name) return undefined;
  // Nama di HP bisa lebih panjang, misal "BRImo BRI" atau "SeaBank Indonesia".
  return Object.keys(APPS).find((id) => name === APPS[id].toLowerCase()) ??
    Object.keys(APPS).find((id) => name.includes(APPS[id].toLowerCase()));
};

// Cadangan bila header X-App kosong atau magic text tidak terisi.
export const appFromText = (text: string) => {
  const t = text.toLowerCase();
  return Object.keys(APPS).find((id) => t.includes(APPS[id].toLowerCase())) ??
    (/\bbri\b/.test(t) ? 'id.co.bri.brimo' : /\bgo-?pay\b/.test(t) ? 'com.gojek.gopay' : undefined);
};

// Sesuaikan dengan pengirim yang benar-benar muncul di Gmail.
const SENDER_DOMAINS = ['seabank.co.id', 'bri.co.id', 'shopee.com', 'shopee.co.id', 'gojek.com', 'gopay.co.id'];

export const isAllowedSender = (address: string) => {
  const domain = address.toLowerCase().split('@').pop() ?? '';
  return SENDER_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`));
};

const BLOCKED =
  /\b(otp|pin|promo|gaji)\b|kode\s*(verifikasi|keamanan)|(saldo|uang|dana|transfer)\s*masuk|\b(menerima|diterima dari)\b|top\s*up/i;

const CATEGORIES: [string, RegExp][] = [
  ['makan', /\b(kopi|coffee|gofood|shopeefood|grabfood|bakso|bakmi|martabak|sate|warung|resto|cafe|kafe|makan)\b/i],
  ['belanja', /\b(indomaret|alfamart|alfamidi|superindo|hypermart|tokopedia|shopee mart|sayurbox)\b/i],
  ['transport', /\b(goride|gocar|grabcar|grabbike|bluebird|kai|mrt|krl|transjakarta|pertamina|spbu|parkir|tol)\b/i],
  ['hiburan', /\b(xxi|cgv|cinepolis|bioskop|netflix|spotify|tiket\.com|traveloka|karaoke)\b/i],
  ['tagihan', /\b(pln|listrik|pdam|indihome|biznet|telkomsel|xl|indosat|wifi|bpjs|ipl)\b/i],
];

export function parsePayment(title: string, body: string) {
  const text = `${title}\n${body}`;
  // Email bank selalu memuat "jangan berikan PIN/OTP"; kalimat tanpa angka itu tidak ikut disaring.
  const screened = text.split(/(?<=[.!?\n])/).filter((s) => /\d/.test(s) || !/\b(jangan|tidak pernah)\b/i.test(s)).join('');
  const hasAmount = /(rp|idr)\.?\s*\d/i.test(text);
  if (BLOCKED.test(screened) || (!hasAmount && BLOCKED.test(text))) return { status: 'filtered_privacy' as const, reason: 'Mengandung OTP, PIN, promo, atau dana masuk.' };

  const spending = text.replace(/(sisa saldo|saldo akhir|saldo (anda|kamu))[^\n]*?(rp|idr)\.?\s*[\d.,]+/gi, '');
  const found = spending.match(/(?:rp|idr)\.?\s*(\d{1,3}(?:[.,]\d{3})+|\d+)/i);
  const amount = found ? Number(found[1].replace(/[.,]/g, '')) : 0;
  if (!amount) return { status: 'parse_failed' as const, reason: 'Nominal Rupiah tidak ditemukan.' };

  const named =
    text.match(/(?:merchant|toko|penerima)\s*[:\-]\s*([^\n.,]{2,40})/i) ??
    body.match(/\b(?:di|ke|kepada|untuk)\s+([A-Za-z0-9][A-Za-z0-9 &'\-]{1,38}?)(?=\s+(?:sebesar|senilai|berhasil|sukses|pada|tgl|rp|idr|dengan|via)\b|[.,\n]|$)/i);
  const merchant = named?.[1].trim() || 'Pembayaran tanpa nama';
  const category = CATEGORIES.find(([, pattern]) => pattern.test(text))?.[0] ?? 'lainnya';

  return { status: 'accepted' as const, reason: 'Tercatat.', amount, merchant, category };
}
