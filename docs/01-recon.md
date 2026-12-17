# Ruang Dana · Tahap 1: Recon

Sumber: PRD, prompt, prototipe (zip). Tes financeEngine: 7/7 lolos.

## Kondisi prototipe
- Ada: UI React + Vite + Tailwind 4, financeEngine, webhookParser, draf SQL, ekspor CSV, simulator webhook.
- Belum ada: auth, undangan, koneksi Supabase, realtime, Pages Functions, Email Worker, wrangler.toml. Data hanya di localStorage.
- Tab PRD/Desain/Schema/Prompt adalah blueprint, tidak ikut ke produksi.

## Layar produksi
| ID | Layar | Isi |
|---|---|---|
| S01 | Masuk | Google / magic link |
| S02 | Ruang | buat ruang / masukkan kode undangan |
| S03 | Buku kas | saldo bersih, daftar, cari, filter, verifikasi, ubah split |
| S04 | Form transaksi | tambah / ubah / hapus |
| S05 | Pelunasan | catat + riwayat |
| S06 | Laporan | bulanan per kategori, kontribusi, CSV |
| S07 | Log webhook | status, alasan, payload tersanitasi |
| S08 | Pengaturan | profil, kunci ingest, kategori, panduan MacroDroid/Gmail |

## Alur
1. A masuk > buat ruang > bagikan kode > B masuk > gabung.
2. Notifikasi > ingest > whitelist > privasi > parse > dedupe > insert > realtime.
3. Email > Email Worker > cek domain pengirim > pipeline yang sama.
4. Saldo > catat pelunasan > saldo nol.

## Celah yang harus ditutup
Parser
- Filter privasi belum memblokir `PIN`, `promo` tunggal, `gaji` tunggal.
- Belum ada whitelist package / domain pengirim.
- Keyword `air`, `xl`, `kai`, `tol` tanpa batas kata (`pakai` cocok `kai`).
- Nominal diambil dari `Rp` pertama; bisa terambil saldo.

Dedupe
- Nama merchant notifikasi vs email bisa beda > tercatat ganda.
- Lewat batas bucket (09:59 vs 10:01) > tercatat ganda.
- Dua pembelian sama dalam 10 menit > yang kedua hilang.

Schema / RLS
- `categories`: policy `FOR ALL` + `couple_id IS NULL` membuat siapa pun bisa ubah/hapus kategori bawaan.
- `couple_members` tanpa policy: anggota tak bisa dibaca client.
- `users`: profil pasangan tak bisa dibaca.
- Buat/gabung ruang belum ada (perlu RPC).
- `paid_by_user_id`, `from/to_user_id` tidak dicek sebagai anggota ruang.
- `webhook_ingest_key` harus hanya terbaca pemiliknya.

Lain
- CSV belum menangkal formula injection.
- Verifikasi forwarding Gmail mengirim kode ke `catat@`: Worker jangan membuang email itu.
- Cek MX `nadasaurus.my.id` sebelum mengaktifkan Email Routing.

## Matriks fitur
| Fitur | Prioritas | Status |
|---|---|---|
| Auth + ruang pasangan | must | belum |
| Ledger realtime | must | belum |
| Split + pelunasan | must | logika ada |
| Ingest MacroDroid | must | parser saja |
| Privasi + dedupe | must | sebagian |
| Email Worker | should | belum |
| Laporan + CSV | should | UI ada |
| Log webhook | should | UI ada |
| Anggaran kategori | could | kolom saja |

## Keputusan terbuka
- `full_payer`: di kode = pembayar menanggung sendiri. PRD juga menyebut "ditalangi penuh" (pasangan utang 100%). Usul: tambah skema `talangan`.

## Urutan tahap
2 Architect (SQL + API) > 3 Design > 4 Build > 5 Backend > 6 Test > 7 Deploy
