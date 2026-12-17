# Tahap 5: Backend

- `functions/api/webhooks/ingest.ts`: MacroDroid.
- `workers/email.ts`: email `catat+<kunci>@nadasaurus.my.id`.
- `functions/_lib/pipeline.ts`: kunci > parse > `ingest_transaction` > log.

Keamanan
- [x] RLS semua tabel; kunci disimpan sebagai hash
- [x] Whitelist package dan domain pengirim
- [x] Pesan terfilter tidak disimpan isinya
- [ ] Rate limit endpoint (atur di Cloudflare WAF)
- [ ] Header `From` email bisa dipalsukan; pengaman utamanya kunci di alamat
