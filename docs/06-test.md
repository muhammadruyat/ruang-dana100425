# Tahap 6: Test

`npm test` (finance, parser, penolakan endpoint) dan `npm run build`.
SQL diuji di Postgres 16 lokal. UI dicek di 390px dengan data tiruan.

Uji manual setelah online
1. Dua akun: buat ruang, gabung, orang ketiga ditolak.
2. Tambah transaksi di HP A, muncul di HP B < 2 detik.
3. Bayar QRIS: tercatat sekali walau email menyusul.
4. Kirim OTP uji: hanya muncul sebagai `filtered_privacy` tanpa isi.
5. Kalimat notifikasi asli tiap aplikasi yang `parse_failed`: tambahkan ke `tests/parser.test.ts`.
