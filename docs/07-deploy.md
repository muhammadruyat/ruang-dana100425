# Tahap 7: Deploy

## 1. Supabase
- Jalankan `supabase/migrations/0001_init.sql` pada database kosong.
- Auth > URL Configuration: Site URL `https://ruang-dana.nadasaurus.my.id`.
- Auth > Providers > Google: isi Client ID/Secret.

## 2. Cloudflare Pages
- Workers & Pages > Create > Pages > Connect to Git > repo ini.
- Build `npm run build`, output `dist`.
- Variabel: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (tipe Secret).
- Custom domains > `ruang-dana.nadasaurus.my.id`. CNAME `ruang-dana` > `<project>.pages.dev`, proxy ON, SSL Full (strict).

## 3. Email Worker
Cek dulu MX domain: Email Routing menggantikan penerima email yang ada.

    npm run deploy:email
    npx wrangler secret put SUPABASE_URL -c workers/wrangler.toml
    npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY -c workers/wrangler.toml
    npx wrangler secret put ADMIN_EMAIL -c workers/wrangler.toml

- Email Routing: aktifkan, verifikasi `ADMIN_EMAIL` sebagai destination, nyalakan subaddressing.
- Rule `catat@nadasaurus.my.id` > Send to Worker `ruang-dana-email`.

## 4. MacroDroid (satu macro per aplikasi)
- Trigger: Notification Received > pilih SeaBank / BRImo / ShopeePay / Shopee / GoPay / Gojek.
- Action: HTTP Request POST `https://ruang-dana.nadasaurus.my.id/api/webhooks/ingest?app=<package>`
- Header: `X-Webhook-Secret: <kunci>`. Content type `text/plain`.
- Body: magic text judul notifikasi, enter, magic text isi notifikasi.

| Aplikasi | package |
|---|---|
| SeaBank | `id.co.bankbkemobile.digitalbank` |
| BRImo | `id.co.bri.brimo` |
| ShopeePay / Shopee | `com.shopeepay.id` / `com.shopee.id` |
| GoPay / Gojek | `com.gojek.gopay` / `com.gojek.app` |

## 5. Gmail
- Tambah alamat forwarding `catat+<kunci>@nadasaurus.my.id`.
- Filter `from:(seabank.co.id OR bri.co.id OR shopee.co.id OR shopee.com OR gojek.com OR gopay.co.id)` > Forward.

## Proyek Supabase aktif
`ruangdana` (Singapura), kedua migrasi sudah dijalankan.
- `VITE_SUPABASE_URL` dan `SUPABASE_URL`: `https://qxikwppmskvxgkcayxil.supabase.co`
- `VITE_SUPABASE_ANON_KEY`: `sb_publishable_CAYAIwIMsLb-jLxokiho4Q_6e5MWJdj` (kunci publik)
- `SUPABASE_SERVICE_ROLE_KEY`: ambil dari Dashboard > Settings > API Keys. Jangan di-commit.
