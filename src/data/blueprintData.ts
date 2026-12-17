import type {
  PartnerId,
  PartnerProfile,
  Settlement,
  Transaction,
  WebhookIngestInput,
  WebhookLog,
} from '../types/finance';

export const APP_DOMAIN = 'ruang-dana.nadasaurus.my.id';

export const SUPPORTED_CHANNELS = [
  'SeaBank',
  'BRI (BRImo)',
  'ShopeePay',
  'GoPay',
] as const;

export const DEFAULT_PARTNERS: Record<PartnerId, PartnerProfile> = {
  partner_a: {
    id: 'partner_a',
    name: 'Yatz (Kamu)',
    initial: 'Y',
    roleLabel: 'Partner A',
  },
  partner_b: {
    id: 'partner_b',
    name: 'Pasangan',
    initial: 'P',
    roleLabel: 'Partner B',
  },
};

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx_101',
    coupleId: 'couple_ruang_dana_01',
    title: 'Belanja Mingguan & Buah',
    merchant: 'Grand Lucky SCBD',
    amount: 468000,
    category: 'Belanja Bulanan',
    paidBy: 'partner_a',
    splitType: 'equal_50_50',
    ratioPartnerA: 50,
    source: 'macrodroid_notif',
    sourceApp: 'com.seabank.id (SeaBank QRIS)',
    dedupeHash: 'tx_8f12a401',
    isVerified: true,
    rawPayloadPreview:
      'SeaBank: Pembayaran QRIS sebesar Rp468.000 di GRAND LUCKY SCBD berhasil pada 15/12/2026 19:42.',
    occurredAt: '2026-12-15T19:42:00.000Z',
  },
  {
    id: 'tx_102',
    coupleId: 'couple_ruang_dana_01',
    title: 'Makan Malam Ramen',
    merchant: 'Ikkudo Ichi',
    amount: 284000,
    category: 'Makan & Minum',
    paidBy: 'partner_b',
    splitType: 'equal_50_50',
    ratioPartnerA: 50,
    source: 'email_webhook',
    sourceApp: 'brimo@bri.co.id',
    dedupeHash: 'tx_4c90b112',
    isVerified: true,
    rawPayloadPreview:
      'BRI BRImo: Transaksi QRIS berhasil. Merchant: Ikkudo Ichi. Nominal: Rp 284.000.',
    occurredAt: '2026-12-14T20:15:00.000Z',
  },
  {
    id: 'tx_103',
    coupleId: 'couple_ruang_dana_01',
    title: 'Tagihan Listrik & Internet Bersama',
    merchant: 'ShopeePay Tagihan',
    amount: 520000,
    category: 'Tagihan & Utilitas',
    paidBy: 'partner_a',
    splitType: 'custom_ratio',
    ratioPartnerA: 60,
    source: 'email_webhook',
    sourceApp: 'no-reply@shopee.com',
    dedupeHash: 'tx_99e21d88',
    isVerified: true,
    rawPayloadPreview:
      'Pembayaran ShopeePay Berhasil - Tagihan PLN & WiFi Rumah. Total Pembayaran: Rp 520.000.',
    occurredAt: '2026-12-13T10:05:00.000Z',
  },
  {
    id: 'tx_104',
    coupleId: 'couple_ruang_dana_01',
    title: 'Kopi & Croissant Pagi',
    merchant: 'Fore Coffee',
    amount: 98000,
    category: 'Makan & Minum',
    paidBy: 'partner_b',
    splitType: 'equal_50_50',
    ratioPartnerA: 50,
    source: 'macrodroid_notif',
    sourceApp: 'com.gojek.app (GoPay)',
    dedupeHash: 'tx_11a7c302',
    isVerified: false,
    rawPayloadPreview:
      'Pembayaran Rp98.000 ke Fore Coffee via GoPay berhasil. Cek riwayat di aplikasi.',
    occurredAt: '2026-12-12T08:50:00.000Z',
  },
  {
    id: 'tx_105',
    coupleId: 'couple_ruang_dana_01',
    title: 'Nonton Bioskop Weekend',
    merchant: 'Cinema XXI',
    amount: 160000,
    category: 'Hiburan & Kencan',
    paidBy: 'partner_a',
    splitType: 'equal_50_50',
    ratioPartnerA: 50,
    source: 'manual',
    dedupeHash: 'tx_71d3e920',
    isVerified: true,
    notes: '2 tiket IMAX + popcorn',
    occurredAt: '2026-12-11T16:30:00.000Z',
  },
];

export const INITIAL_SETTLEMENTS: Settlement[] = [];

export const INITIAL_WEBHOOK_LOGS: WebhookLog[] = [
  {
    id: 'wh_01',
    source: 'macrodroid_notif',
    appOrSender: 'com.seabank.id',
    rawText: 'SeaBank: Pembayaran QRIS sebesar Rp468.000 di GRAND LUCKY SCBD berhasil.',
    status: 'accepted',
    parsedAmount: 468000,
    parsedMerchant: 'GRAND LUCKY SCBD',
    dedupeHash: 'tx_8f12a401',
    receivedAt: '2026-12-15T19:42:02.000Z',
    reason: 'Berhasil diekstrak dan divalidasi untuk pencatatan real-time.',
  },
  {
    id: 'wh_02',
    source: 'email_webhook',
    appOrSender: 'brimo@bri.co.id',
    rawText:
      'BRI BRImo: Transaksi QRIS berhasil. Merchant: Ikkudo Ichi. Nominal: Rp 284.000.',
    status: 'accepted',
    parsedAmount: 284000,
    parsedMerchant: 'Ikkudo Ichi',
    dedupeHash: 'tx_4c90b112',
    receivedAt: '2026-12-14T20:15:11.000Z',
    reason: 'Berhasil diekstrak dan divalidasi untuk pencatatan real-time.',
  },
];

export interface WebhookTemplatePreset {
  id: string;
  label: string;
  payload: WebhookIngestInput;
}

export const WEBHOOK_PRESETS: WebhookTemplatePreset[] = [
  {
    id: 'seabank_qris',
    label: 'MacroDroid: SeaBank QRIS',
    payload: {
      source: 'macrodroid_notif',
      paidBy: 'partner_a',
      appPackageOrSender: 'com.seabank.id',
      title: 'SeaBank',
      body: 'Pembayaran QRIS sebesar Rp145.000 di KOPI KENANGAN berhasil pada 16/12/2026.',
      defaultSplitType: 'equal_50_50',
    },
  },
  {
    id: 'brimo_qris',
    label: 'MacroDroid: BRI BRImo',
    payload: {
      source: 'macrodroid_notif',
      paidBy: 'partner_b',
      appPackageOrSender: 'id.co.bri.brimo',
      title: 'BRImo',
      body: 'Transaksi QRIS BRImo sebesar Rp185.000 di Superindo berhasil.',
      defaultSplitType: 'equal_50_50',
    },
  },
  {
    id: 'shopeepay_notif',
    label: 'MacroDroid: ShopeePay',
    payload: {
      source: 'macrodroid_notif',
      paidBy: 'partner_a',
      appPackageOrSender: 'com.shopee.id',
      title: 'ShopeePay',
      body: 'Pembayaran ShopeePay Rp64.000 ke Indomaret Point berhasil.',
      defaultSplitType: 'equal_50_50',
    },
  },
  {
    id: 'gopay_food',
    label: 'MacroDroid: GoPay GoFood',
    payload: {
      source: 'macrodroid_notif',
      paidBy: 'partner_b',
      appPackageOrSender: 'com.gojek.app',
      title: 'GoPay',
      body: 'Pembayaran Rp92.500 ke GoFood Martabak Pecenongan berhasil.',
      defaultSplitType: 'equal_50_50',
    },
  },
  {
    id: 'email_seabank_bri',
    label: 'Email: Notif SeaBank / BRI',
    payload: {
      source: 'email_webhook',
      paidBy: 'partner_a',
      appPackageOrSender: 'alerts@seabank.co.id',
      title: 'Notifikasi Transaksi SeaBank',
      body: 'Merchant: Ramen Ya\nTotal Pembayaran: Rp 210.000\nMetode: QRIS SeaBank',
      defaultSplitType: 'equal_50_50',
    },
  },
  {
    id: 'privacy_otp',
    label: 'Uji Filter Privasi (OTP BRI)',
    payload: {
      source: 'macrodroid_notif',
      paidBy: 'partner_a',
      appPackageOrSender: 'id.co.bri.brimo',
      title: 'BRImo Kode Keamanan',
      body: 'JANGAN BERIKAN KODE OTP 491820 untuk transaksi Rp 500.000 kepada siapapun.',
      defaultSplitType: 'equal_50_50',
    },
  },
];

export const FULL_PRD_MARKDOWN = `# PRD — Ruang Dana (Manajemen Keuangan Pasangan Real-Time)
Subdomain Produksi: https://ruang-dana.nadasaurus.my.id
Kanal Bank & E-Wallet yang Didukung: SeaBank, BRI (BRImo), ShopeePay, dan GoPay
Stack Deployment: Cloudflare (Pages, Workers, Email Routing) + Supabase (PostgreSQL, Auth, Realtime, RLS)

## 1. Ringkasan Eksekutif & Latar Belakang Masalah
Mengelola pengeluaran bersama antara dua pasangan (pacaran serius / tunangan / hidup bersama) sering terkendala oleh tiga masalah utama:
1. **Friksi Pencatatan Manual**: Pengeluaran kecil harian (QRIS SeaBank, BRImo, ShopeePay, GoPay) sering terlewat karena malas membuka aplikasi setiap habis bayar.
2. **Kurang Transparan**: Bukti transaksi tersebar di dua HP berbeda, sehingga sulit merekap siapa sudah membayar apa di akhir bulan.
3. **Canggung Saat Tagih-Menagih**: Menghitung selisih manual di spreadsheet memakan waktu dan rentan salah hitung.

**Solusi**: Aplikasi web mobile-friendly real-time di **https://ruang-dana.nadasaurus.my.id** untuk **2 pengguna (Partner A & Partner B)** dengan sinkronisasi Supabase Realtime seketika, mekanisme split otomatis (50:50, rasio kustom, atau ditanggung pribadi), serta **pencatatan otomatis nol-klik** khusus untuk kanal pembayaran pasangan: **SeaBank**, **BRI (BRImo)**, **ShopeePay**, dan **GoPay** via notifikasi MacroDroid dan Email Webhook.

## 2. Target Pengguna & Persona
- **Partner A & Partner B (Shared Couple Workspace)**:
  - Keduanya memiliki akses setara (*symmetric transparency*) ke buku kas bersama.
  - Menggunakan Android dengan aplikasi **SeaBank**, **BRImo (BRI)**, **ShopeePay**, dan **GoPay** serta email notifikasi resmi masing-masing penyedia.
  - Membutuhkan laporan bulanan yang jujur, dapat diaudit (\`webhook_logs\`), dan langsung menunjukkan angka bersih pelunasan (*net settlement*).

## 3. Ruang Lingkup Fitur (Product Scope)

### P0 — Fitur Inti (MVP)
1. **Shared Real-Time Ledger (Supabase Realtime)**: Daftar pengeluaran bersama yang langsung muncul di layar kedua pasangan (< 2 detik) melalui subscription WebSocket PostgreSQL \`transactions\`.
2. **Smart Split & Settlement Calculator**:
   - Skema split: \`50:50\` (rata), \`Custom Ratio\` (misal 60:40 sesuai proporsi gaji), atau \`Full Payer\` (ditalangi penuh / pengeluaran pribadi).
   - Kalkulasi saldo bersih otomatis: *"Pasangan perlu transfer Rp X ke Kamu"* + tombol **Catat Pelunasan** beserta riwayat transfer pelunasan.
3. **MacroDroid Notification Webhook (\`POST https://ruang-dana.nadasaurus.my.id/api/webhooks/ingest\`)**:
   - MacroDroid di HP Android hanya memantau 4 layanan keuangan pasangan: **SeaBank** (\`com.seabank.id\`), **BRImo BRI** (\`id.co.bri.brimo\`), **ShopeePay / Shopee** (\`com.shopeepay.id\`, \`com.shopee.id\`), dan **GoPay / Gojek** (\`com.gojek.gopay\`, \`com.gojek.app\`).
   - Cloudflare Worker mengekstrak nominal (Rp/IDR), nama merchant, kategori otomatis (tabel \`categories\`), dan mencatat log ke \`webhook_logs\`.
4. **Email Receipt Webhook (\`catat@nadasaurus.my.id\` via Cloudflare Email Routing)**:
   - Gmail Filter mencocokkan berdasarkan domain pengirim resmi (\`@seabank.co.id\`, \`@bri.co.id\`, \`@shopee.com\`, dan \`@gojek.com\` / \`@gopay.co.id\`) lalu mem-forward ke Cloudflare Email Worker di domain \`nadasaurus.my.id\` (catatan: transaksi QRIS ShopeePay umumnya lebih cepat/lengkap tertangkap via notifikasi HP MacroDroid).
5. **Privacy Filter & Deduplication Engine**:
   - **Privacy Filter**: Otomatis menolak notifikasi OTP, kode verifikasi, promo diskon, atau uang masuk/gaji agar privasi tetap terjaga.
   - **Deduplication Hash**: Menggabungkan \`nominal + normalisasi_merchant + jendela_waktu_10_menit\` sehingga jika Notifikasi HP dan Email masuk bersamaan untuk transaksi QRIS SeaBank/BRImo/ShopeePay/GoPay yang sama, sistem mencegah pencatatan ganda.
6. **Laporan Bulanan & Audit Trail**: Ringkasan total pengeluaran per \`categories\`, perbandingan kontribusi Partner A vs Partner B, pencarian, filter sumber, dan ekspor CSV.

## 4. Arsitektur Infrastruktur (Cloudflare + Supabase)
- **DNS & Edge Hosting**: Subdomain \`ruang-dana.nadasaurus.my.id\` diarahkan ke **Cloudflare Pages** (React + TypeScript + Tailwind SaaS UI mobile-friendly).
- **Serverless Webhook API**: **Cloudflare Pages Functions / Workers** (\`/api/webhooks/ingest\`) memvalidasi header \`X-Webhook-Secret\`, menjalankan parser, lalu menulis ke Supabase menggunakan \`SUPABASE_SERVICE_ROLE_KEY\`.
- **Inbound Email Otomatis**: **Cloudflare Email Routing** pada \`nadasaurus.my.id\` meneruskan email dari SeaBank, BRI, ShopeePay, dan GoPay ke Email Worker tanpa biaya server tambahan.
- **Database & Realtime**: **Supabase PostgreSQL** dengan **Row-Level Security (RLS)** agar hanya 2 anggota \`couple_id\` yang dapat membaca/mengubah data pasangan mereka.

## 5. Matriks Risiko & Mitigasi
| Risiko | Dampak | Mitigasi |
| :--- | :--- | :--- |
| Notifikasi HP & email SeaBank/BRI masuk bersamaan untuk 1 pembayaran | Saldo tercatat 2x lipat | Unique constraint \`(couple_id, dedupe_hash)\` berbasis jendela 10 menit |
| Pengeluaran pribadi ikut tercatat otomatis | Mengganggu akurasi utang-piutang | Status awal \`is_verified = false\` + tombol cepat ubah ke \`Ditanggung Sendiri\` |
| Format teks notifikasi BRImo/SeaBank/ShopeePay/GoPay berubah | Nominal gagal terbaca | Regex bertingkat + pencatatan status \`parse_failed\` di \`webhook_logs\` |
| Kebocoran OTP atau saldo rekening di notifikasi | Risiko keamanan akun bank | Whitelist paket aplikasi (SeaBank, BRImo, ShopeePay, GoPay) & blocklist \`OTP\`, \`PIN\`, \`Saldo\` |
`;

export const POSTGRES_DDL_SQL = `-- Ruang Dana (ruang-dana.nadasaurus.my.id)
-- Bank & E-Wallet: SeaBank, BRI (BRImo), ShopeePay, GoPay
-- Skema Optimal Supabase PostgreSQL + Row-Level Security + Realtime

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE partner_role AS ENUM ('partner_a', 'partner_b');
CREATE TYPE split_scheme AS ENUM ('equal_50_50', 'custom_ratio', 'full_payer');
CREATE TYPE expense_source AS ENUM ('manual', 'macrodroid_notif', 'email_webhook');
CREATE TYPE webhook_status AS ENUM ('accepted', 'duplicate_ignored', 'filtered_privacy', 'parse_failed');

-- 1. Tabel Users (sinkron dengan Supabase Auth auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Workspace Pasangan & Keanggotaan
CREATE TABLE public.couples (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_name TEXT NOT NULL DEFAULT 'Ruang Dana Kita',
  currency_code CHAR(3) NOT NULL DEFAULT 'IDR',
  default_split_scheme split_scheme NOT NULL DEFAULT 'equal_50_50',
  default_ratio_partner_a SMALLINT NOT NULL DEFAULT 50 CHECK (default_ratio_partner_a BETWEEN 0 AND 100),
  invite_code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.couple_members (
  couple_id UUID NOT NULL REFERENCES public.couples(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role partner_role NOT NULL,
  webhook_ingest_key TEXT UNIQUE NOT NULL, -- Token unik MacroDroid / Email per pasangan
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (couple_id, user_id),
  UNIQUE (couple_id, role)
);

-- 3. Tabel Categories (Terstruktur & Bisa Dikustomisasi per Pasangan)
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID REFERENCES public.couples(id) ON DELETE CASCADE, -- NULL = kategori sistem bawaan
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  monthly_budget_idr BIGINT CHECK (monthly_budget_idr IS NULL OR monthly_budget_idr >= 0),
  keywords TEXT[] NOT NULL DEFAULT '{}', -- Kata kunci auto-deteksi dari notifikasi/email
  sort_order SMALLINT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (couple_id, slug)
);

-- 4. Tabel Transactions (Inti Buku Kas Real-Time)
CREATE TABLE public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES public.couples(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  paid_by_user_id UUID NOT NULL REFERENCES public.users(id),
  title TEXT NOT NULL,
  merchant TEXT NOT NULL,
  amount_idr BIGINT NOT NULL CHECK (amount_idr > 0),
  split_scheme split_scheme NOT NULL DEFAULT 'equal_50_50',
  ratio_partner_a SMALLINT NOT NULL DEFAULT 50 CHECK (ratio_partner_a BETWEEN 0 AND 100),
  source expense_source NOT NULL DEFAULT 'manual',
  source_app_or_sender TEXT, -- contoh: com.seabank.id, id.co.bri.brimo, com.shopeepay.id, com.shopee.id, com.gojek.gopay, com.gojek.app
  dedupe_hash TEXT NOT NULL,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  raw_payload_preview TEXT,
  notes TEXT,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Anti-duplikasi jika notifikasi HP + Email masuk untuk 1 pembayaran yang sama
  UNIQUE (couple_id, dedupe_hash)
);

CREATE INDEX idx_transactions_couple_occurred
  ON public.transactions (couple_id, occurred_at DESC);
CREATE INDEX idx_transactions_category
  ON public.transactions (couple_id, category_id);

-- 5. Tabel Settlements (Riwayat Pelunasan Saldo Antar Pasangan)
CREATE TABLE public.settlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES public.couples(id) ON DELETE CASCADE,
  from_user_id UUID NOT NULL REFERENCES public.users(id),
  to_user_id UUID NOT NULL REFERENCES public.users(id),
  amount_idr BIGINT NOT NULL CHECK (amount_idr > 0),
  note TEXT,
  settled_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Tabel Webhook Logs (Audit Trail Masuknya MacroDroid & Email)
CREATE TABLE public.webhook_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  couple_id UUID NOT NULL REFERENCES public.couples(id) ON DELETE CASCADE,
  triggered_by_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  source expense_source NOT NULL CHECK (source IN ('macrodroid_notif', 'email_webhook')),
  app_or_sender TEXT NOT NULL,
  raw_payload JSONB NOT NULL, -- Disanitasi jika status = filtered_privacy
  status webhook_status NOT NULL,
  dedupe_hash TEXT NOT NULL,
  parsed_amount_idr BIGINT,
  parsed_merchant TEXT,
  linked_transaction_id UUID REFERENCES public.transactions(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_webhook_logs_couple_received
  ON public.webhook_logs (couple_id, received_at DESC);

-- ============================================================================
-- SUPABASE ROW-LEVEL SECURITY (RLS) & REALTIME SUBSCRIPTION
-- ============================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.couples ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.couple_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_logs ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_couple_member(target_couple_id UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.couple_members cm
    WHERE cm.couple_id = target_couple_id AND cm.user_id = auth.uid()
  );
$$;

CREATE POLICY "Users manage own profile" ON public.users
  FOR ALL USING (auth.uid() = id);

CREATE POLICY "Members read couple workspace" ON public.couples
  FOR SELECT USING (public.is_couple_member(id));

CREATE POLICY "Members read couple categories" ON public.categories
  FOR ALL USING (couple_id IS NULL OR public.is_couple_member(couple_id));

CREATE POLICY "Members manage couple transactions" ON public.transactions
  FOR ALL USING (public.is_couple_member(couple_id));

CREATE POLICY "Members manage couple settlements" ON public.settlements
  FOR ALL USING (public.is_couple_member(couple_id));

CREATE POLICY "Members read webhook audit logs" ON public.webhook_logs
  FOR SELECT USING (public.is_couple_member(couple_id));

-- Aktifkan Supabase Realtime agar perubahan langsung sinkron ke HP pasangan
ALTER PUBLICATION supabase_realtime ADD TABLE public.transactions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.settlements;
ALTER PUBLICATION supabase_realtime ADD TABLE public.webhook_logs;`;

export const FIRESTORE_SCHEMA_JSON = `{
  "collections": {
    "users/{uid}": {
      "email": "string",
      "displayName": "string",
      "coupleId": "string"
    },
    "categories/{categoryId}": {
      "coupleId": "string | null",
      "name": "string",
      "slug": "string",
      "monthlyBudgetIdr": "number | null"
    },
    "couples/{coupleId}/transactions/{txId}": {
      "title": "string",
      "merchant": "string",
      "amount": "number (integer IDR)",
      "categoryId": "string",
      "paidByUid": "string",
      "splitType": "equal_50_50 | custom_ratio | full_payer",
      "ratioPartnerA": "number (0-100)",
      "source": "manual | macrodroid_notif | email_webhook",
      "sourceApp": "com.seabank.id | id.co.bri.brimo | com.shopeepay.id | com.shopee.id | com.gojek.gopay | com.gojek.app",
      "dedupeHash": "string",
      "isVerified": "boolean",
      "occurredAt": "timestamp"
    },
    "couples/{coupleId}/webhook_logs/{logId}": {
      "source": "macrodroid_notif | email_webhook",
      "appOrSender": "string",
      "status": "accepted | duplicate_ignored | filtered_privacy | parse_failed",
      "dedupeHash": "string",
      "parsedAmount": "number | null",
      "reason": "string",
      "receivedAt": "timestamp"
    }
  }
}`;

export const FIRESTORE_RULES_TEXT = `// Alternatif jika memilih Firebase Firestore dibanding Supabase
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isCoupleMember(coupleId) {
      return request.auth != null &&
        request.auth.uid in get(/databases/$(database)/documents/couples/$(coupleId)).data.memberUids;
    }

    match /couples/{coupleId}/transactions/{txId} {
      allow read, write: if isCoupleMember(coupleId);
    }

    match /couples/{coupleId}/webhook_logs/{logId} {
      allow read: if isCoupleMember(coupleId);
      allow write: if false; // Hanya dari Cloudflare Worker Admin
    }
  }
}`;

export const WEBHOOK_API_CONTRACT = `// POST https://ruang-dana.nadasaurus.my.id/api/webhooks/ingest
// Whitelist Paket MacroDroid:
//   - SeaBank  : com.seabank.id
//   - BRI BRImo: id.co.bri.brimo
//   - ShopeePay: com.shopee.id (atau com.shopeepay.id)
//   - GoPay    : com.gojek.app (atau com.gojek.gopay)
//
// Headers Wajib:
//   Content-Type: application/json
//   X-Webhook-Secret: <webhook_ingest_key_dari_couple_members>
//   X-Partner-Id: partner_a | partner_b

{
  "source": "macrodroid_notif",
  "app_package": "com.seabank.id",
  "notification_title": "{not_title}",
  "notification_text": "{not_text}",
  "device_timestamp": "{year}-{month_digit}-{dayofmonth}T{hour}:{minute}:{second}+07:00"
}

// --- EMAIL INBOUND (Cloudflare Email Routing: catat@nadasaurus.my.id) ---
// Domain pengirim resmi yang dicocokkan: @seabank.co.id, @bri.co.id, @shopee.com, @gojek.com, @gopay.co.id
// POST https://ruang-dana.nadasaurus.my.id/api/webhooks/email
{
  "source": "email_webhook",
  "from": "brimo@bri.co.id",
  "subject": "Notifikasi Transaksi QRIS BRImo",
  "text_body": "Transaksi QRIS BRImo sebesar Rp 145.000 di KOPI KENANGAN berhasil.",
  "received_at": "2026-12-16T12:30:00+07:00"
}

// --- RESPONS SUKSES (201 Created) ---
{
  "ok": true,
  "status": "accepted",
  "dedupe_hash": "tx_9c3f21a0",
  "transaction": {
    "id": "8e41b2c0-...",
    "amount_idr": 145000,
    "merchant": "KOPI KENANGAN",
    "category": "Makan & Minum",
    "is_verified": false
  }
}

// --- RESPONS DUPLIKAT TERDETEKSI (200 OK) ---
{
  "ok": true,
  "status": "duplicate_ignored",
  "dedupe_hash": "tx_9c3f21a0",
  "message": "Transaksi identik sudah tercatat dalam jendela 10 menit."
}`;

export const MACRODROID_CURL_EXAMPLE = `curl -X POST https://ruang-dana.nadasaurus.my.id/api/webhooks/ingest \\
  -H "Content-Type: application/json" \\
  -H "X-Webhook-Secret: sk_live_ruangdana_98a7bc12" \\
  -H "X-Partner-Id: partner_a" \\
  -d '{
    "source": "macrodroid_notif",
    "app_package": "com.seabank.id",
    "notification_title": "SeaBank",
    "notification_text": "Pembayaran QRIS sebesar Rp145.000 di KOPI KENANGAN berhasil",
    "device_timestamp": "2026-12-16T19:20:00+07:00"
  }'`;

export const CLAUDE_MASTER_PROMPT = `Kamu adalah Senior Full-Stack Engineer dan UI/UX Architect. Bangun aplikasi web full-stack **Ruang Dana** yang di-deploy ke **Cloudflare Pages + Cloudflare Workers** pada subdomain **https://ruang-dana.nadasaurus.my.id** dengan backend **Supabase (PostgreSQL, Auth, Realtime, RLS)** untuk manajemen keuangan bersama pasangan (2 user: Partner A & Partner B) secara real-time dan transparan.

### 1. Tujuan & Fitur Utama (PRD)
1. **Autentikasi & Workspace Pasangan**: Login via Supabase Auth (Google / Magic Link). User A membuat ruang kas dan membagikan kode undangan ke User B (maksimal 2 anggota per \`couple_id\`).
2. **Real-Time Shared Ledger**: Setiap transaksi baru atau perubahan split langsung muncul seketika (< 2 detik) di perangkat kedua pasangan via Supabase Realtime (\`postgres_changes\`).
3. **Kalkulator Split & Pelunasan Otomatis**:
   - Mendukung skema \`equal_50_50\`, \`custom_ratio\` (misal 60:40), dan \`full_payer\` (ditanggung sendiri / pribadi).
   - Menampilkan posisi saldo bersih secara jujur (misal: "Pasangan perlu transfer Rp 331.000 ke Kamu") + tombol **Catat Pelunasan** (\`settlements\`).
4. **Otomasi Pencatatan Zero-Click (Khusus SeaBank, BRI BRImo, ShopeePay & GoPay)**:
   - Endpoint \`POST https://ruang-dana.nadasaurus.my.id/api/webhooks/ingest\` (Cloudflare Pages Function) menerima notifikasi Android dari **MacroDroid** secara ketat hanya untuk 4 aplikasi pembayaran pasangan:
     - **SeaBank** (\`com.seabank.id\`)
     - **BRI / BRImo** (\`id.co.bri.brimo\`)
     - **ShopeePay** (\`com.shopee.id\`, \`com.shopeepay.id\`)
     - **GoPay** (\`com.gojek.app\`, \`com.gojek.gopay\`)
   - Endpoint \`POST /api/webhooks/email\` & **Cloudflare Email Worker** (\`catat@nadasaurus.my.id\`) memfilter berdasarkan domain pengirim resmi (\`@seabank.co.id\`, \`@bri.co.id\`, \`@shopee.com\`, dan \`@gojek.com\` / \`@gopay.co.id\`) — disesuaikan dengan pengirim aktual di Gmail pengguna karena alamat prefix lokal dapat berbeda per jenis notifikasi.
   - **Privacy Filter**: Wajib memblokir notifikasi/email mengandung \`OTP\`, \`kode verifikasi\`, \`PIN\`, \`promo\`, \`gaji\`, atau \`saldo masuk\` (status \`filtered_privacy\` di \`webhook_logs\`).
   - **Deduplication Engine**: Menghasilkan \`dedupe_hash\` dari \`nominal + normalisasi_merchant + bucket_10_menit\` dengan unique constraint \`(couple_id, dedupe_hash)\` agar notifikasi HP dan email untuk transaksi yang sama tidak tercatat ganda.
5. **Transparansi & Laporan**:
   - Setiap transaksi menampilkan sumber (\`Manual\`, \`MacroDroid\`, \`Email Webhook\`), nama aplikasi bank/e-wallet (SeaBank, BRI, ShopeePay, GoPay), status persetujuan pasangan (\`is_verified\`), dan preview payload asli.
   - Laporan kategori bulanan, filter sumber/kategori, pencarian, dan ekspor CSV.

### 2. Skema Database Supabase (PostgreSQL + RLS)
Buat migrasi SQL lengkap mencakup tabel:
- \`users\` (id, email, display_name, avatar_url, created_at)
- \`couples\` & \`couple_members\` (termasuk \`role\` partner_a/partner_b & \`webhook_ingest_key\`)
- \`categories\` (id, couple_id, name, slug, monthly_budget_idr, keywords[], sort_order)
- \`transactions\` (id, couple_id, category_id, paid_by_user_id, title, merchant, amount_idr, split_scheme, ratio_partner_a, source, source_app_or_sender, dedupe_hash, is_verified, raw_payload_preview, occurred_at)
- \`settlements\` (id, couple_id, from_user_id, to_user_id, amount_idr, note, settled_at)
- \`webhook_logs\` (id, couple_id, triggered_by_user_id, source, app_or_sender, raw_payload JSONB, status, dedupe_hash, parsed_amount_idr, parsed_merchant, linked_transaction_id, reason, received_at)
Aktifkan Row-Level Security (RLS) pada semua tabel menggunakan helper \`is_couple_member(couple_id)\`, dan aktifkan \`ALTER PUBLICATION supabase_realtime ADD TABLE transactions, settlements, webhook_logs\`.

### 3. Standar Desain UI (SaaS Unslop & Mobile-Friendly)
- **Estetika**: Bersih, modern, netral dingin (60% Slate-50 \`#F8FAFC\`, 30% White \`#FFFFFF\` dengan border 1px \`#E2E8F0\`, 10% Emerald-600 \`#059669\` untuk aksi utama & Indigo-600 untuk penanda Partner B).
- **Anti-Slop Rules**:
  - Dilarang memakai badge/pill kapsul untuk metadata statis (gunakan teks bersih dengan pemisah \`·\`).
  - Dilarang menumpuk kartu di dalam kartu, garis tebal kiri (\`border-l-4\`), header ala komentar kode (\`// 01\`), atau titik hijau berkedip (\`animate-pulse\`).
  - Wajib \`font-variant-numeric: tabular-nums\` + monospace (\`JetBrains Mono\`) untuk semua nominal Rupiah.
  - **Mobile-Friendly**: Responsif sempurna di layar 390px tanpa horizontal scroll, target sentuh minimal 44px, navigasi atas ringkas, dan modal formulir nyaman di ibu jari.

### 4. Konfigurasi Deployment Cloudflare + Supabase
Berikan file lengkap:
- \`wrangler.toml\` untuk Cloudflare Pages & Email Worker.
- \`functions/api/webhooks/ingest.ts\` (Cloudflare Pages Function dengan validasi \`X-Webhook-Secret\`, whitelist package SeaBank/BRImo/ShopeePay/GoPay, regex parser Rupiah Indonesia, privacy filter, dan insert ke Supabase via \`SUPABASE_SERVICE_ROLE_KEY\`).
- \`src/lib/supabase.ts\`, \`src/utils/webhookParser.ts\`, \`src/utils/financeEngine.ts\`, dan unit test \`node:test\`.
- Panduan DNS Cloudflare CNAME \`ruang-dana\` -> \`<project>.pages.dev\` (Proxy ON, SSL Full Strict) serta langkah setup MacroDroid (khusus SeaBank, BRImo, ShopeePay, GoPay) & Gmail Filter.`;
