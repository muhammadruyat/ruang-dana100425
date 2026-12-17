# Tahap 2: Architect

## Stack
React + Vite + Tailwind 4 · Cloudflare Pages + Pages Functions · Email Worker · Supabase (Auth, Postgres, Realtime)

## Data
SQL: `supabase/migrations/0001_init.sql` (diuji di Postgres 16 dengan stub `auth`; belum dijalankan di Supabase).

## Akses dari client (supabase-js + RLS)
| Alur | Akses |
|---|---|
| Buat / gabung ruang | rpc `create_couple`, `join_couple` |
| Kunci ingest | rpc `create_ingest_key` (tampil sekali, disimpan hash) |
| Buku kas | `transactions` select/insert/update/delete |
| Pelunasan | `settlements` select/insert |
| Kategori | `categories` (bawaan read-only) |
| Log | `webhook_logs` select |
| Realtime | `transactions`, `settlements`, `webhook_logs` |

## Endpoint server
| Route | Auth | Body |
|---|---|---|
| `POST /api/webhooks/ingest` | `X-Webhook-Secret`: kunci per user | `?app=<package>`, teks polos (baris 1 judul) |
| Email Worker `catat@` | alamat pengirim + kunci per user (rancang di tahap 5) | MIME |

Pipeline: hash kunci > cari user > whitelist > filter privasi > parse > rpc `ingest_transaction` > tulis `webhook_logs`.

Env server: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`. Env client: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.

## Beda dari PRD
- Kunci webhook per user, bukan secret bersama: pembayar langsung diketahui.
- `dedupe_hash` = hash event mentah (app + teks + menit), untuk kiriman ulang. Duplikat notifikasi vs email dicocokkan dari pembayar + nominal + 10 menit.
- Skema `talangan`: pasangan menanggung 100%.

## Urutan build
1. Vertical slice: login > ruang > tambah transaksi > realtime di HP kedua.
2. Split + pelunasan.
3. Ingest MacroDroid + log.
4. Laporan, CSV, pengaturan.
5. Email Worker.
