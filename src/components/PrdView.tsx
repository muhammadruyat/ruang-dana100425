import { useState } from 'react';
import { Check, Copy, Download, FileText } from 'lucide-react';
import { APP_DOMAIN, FULL_PRD_MARKDOWN } from '../data/blueprintData';

const PRD_SECTIONS = [
  { id: 'ringkasan', label: '01. Ringkasan & Masalah' },
  { id: 'persona', label: '02. Persona Pasangan' },
  { id: 'fitur', label: '03. Ruang Lingkup Fitur' },
  { id: 'otomatisasi', label: '04. Alur Auto-Record' },
  { id: 'infra', label: '05. Cloudflare & Supabase' },
  { id: 'risiko', label: '06. Risiko & Mitigasi' },
];

export function PrdView() {
  const [copied, setCopied] = useState(false);

  const handleCopyPrd = async () => {
    try {
      await navigator.clipboard.writeText(FULL_PRD_MARKDOWN);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard denied
    }
  };

  const handleDownloadPrd = () => {
    const blob = new Blob([FULL_PRD_MARKDOWN], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'PRD-Ruang-Dana.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-emerald-700">
            Dokumen Kebutuhan Produk · {APP_DOMAIN}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
            Product Requirements Document (PRD)
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 leading-relaxed">
            Spesifikasi lengkap aplikasi pencatatan pengeluaran bersama
            real-time dan transparan untuk Ruang Dana ({APP_DOMAIN}), dengan
            infrastruktur Cloudflare + Supabase, otomasi MacroDroid, dan Email
            Webhook.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCopyPrd}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <Copy className="h-4 w-4 text-slate-500" />
            )}
            <span>{copied ? 'Tersalin' : 'Salin Markdown'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPrd}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Unduh PRD.md</span>
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-24">
          <p className="text-xs font-semibold text-slate-500 mb-3">
            Daftar Isi Dokumen
          </p>
          <nav className="flex flex-col gap-1 border-t border-slate-200 pt-3">
            {PRD_SECTIONS.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                {sec.label}
              </a>
            ))}
          </nav>

          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
              <FileText className="h-4 w-4 text-emerald-600" />
              <span>Ringkasan Target MVP</span>
            </div>
            <dl className="mt-3 space-y-2 text-xs text-slate-600">
              <div className="flex justify-between gap-2">
                <dt>Subdomain</dt>
                <dd className="font-mono font-medium text-slate-900 truncate">
                  {APP_DOMAIN}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>Pengguna</dt>
                <dd className="font-medium text-slate-900">2 Partner</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>Latensi Sync</dt>
                <dd className="font-mono tabular-nums font-medium text-slate-900">
                  &lt; 2 detik
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>Stack</dt>
                <dd className="font-medium text-slate-900">
                  Cloudflare + Supabase
                </dd>
              </div>
            </dl>
          </div>
        </aside>

        <div className="lg:col-span-9 space-y-10">
          <section
            id="ringkasan"
            className="rounded-xl border border-slate-200 bg-white p-6"
          >
            <h2 className="text-lg font-bold text-slate-900">
              01. Ringkasan Eksekutif &amp; Masalah yang Diselesaikan
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Ruang Dana dibangun untuk dua pasangan yang ingin mengelola kas
              kencan, makan, belanja bulanan, maupun tagihan bersama tanpa
              drama lupa catat atau hitung-hitungan manual di akhir bulan.
            </p>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-slate-100 pt-5">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Masalah 1: Lupa Catat
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Pembayaran QRIS atau ojek online kecil sering terlupa bila
                  harus membuka aplikasi pencatat setiap kali selesai bayar.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Masalah 2: Asimetri Data
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Bukti mutasi bank tersebar di dua ponsel berbeda sehingga
                  rekonsiliasi bulanan memakan waktu.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Masalah 3: Privasi Terbatas
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Pasangan tetap butuh ruang privat untuk transaksi pribadi, OTP,
                  dan pemasukan gaji tanpa tercampur ke buku bersama.
                </p>
              </div>
            </div>
          </section>

          <section
            id="persona"
            className="rounded-xl border border-slate-200 bg-white p-6"
          >
            <h2 className="text-lg font-bold text-slate-900">
              02. Target Pengguna &amp; Persona
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-medium text-slate-500">
                  Persona Utama · Partner A &amp; Partner B
                </p>
                <h3 className="mt-1 text-base font-semibold text-slate-900">
                  Pasangan Aktif Cashless (QRIS &amp; E-Wallet)
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-600 list-disc pl-4">
                  <li>
                    Bertransaksi harian via QRIS <strong>SeaBank</strong>,{' '}
                    <strong>BRI (BRImo)</strong>, <strong>ShopeePay</strong>,
                    atau <strong>GoPay</strong>.
                  </li>
                  <li>
                    Ingin tahu posisi saldo bersih (<em>siapa berhutang ke
                    siapa</em>) kapan saja secara real-time.
                  </li>
                  <li>
                    Menggunakan Android (mendukung MacroDroid) dan menerima email
                    mutasi/struk digital dari kanal tersebut.
                  </li>
                </ul>
              </div>
              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-medium text-slate-500">
                  Prinsip Transparansi · Audit Trail
                </p>
                <h3 className="mt-1 text-base font-semibold text-slate-900">
                  Hak Akses Simetris &amp; Jejak Sumber
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-600 list-disc pl-4">
                  <li>
                    Kedua pasangan melihat daftar transaksi dan laporan bulanan
                    yang identik seketika melalui Supabase Realtime.
                  </li>
                  <li>
                    Setiap entri menampilkan sumber asli: Manual, Notifikasi
                    MacroDroid, atau Email Webhook beserta log di{' '}
                    <code>webhook_logs</code>.
                  </li>
                  <li>
                    Transaksi otomatis masuk berstatus perlu verifikasi agar
                    bisa dikonfirmasi atau ditandai sebagai pengeluaran pribadi.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <section
            id="fitur"
            className="rounded-xl border border-slate-200 bg-white p-6"
          >
            <h2 className="text-lg font-bold text-slate-900">
              03. Ruang Lingkup Fitur &amp; Prioritas
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2.5 pr-4">Prioritas</th>
                    <th className="py-2.5 pr-4">Modul Fitur</th>
                    <th className="py-2.5">Kriteria Penerimaan (Acceptance)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-emerald-700">
                      P0
                    </td>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      Shared Real-Time Ledger
                    </td>
                    <td className="py-3 text-xs leading-relaxed">
                      Transaksi baru atau perubahan split tersinkronisasi lewat
                      Supabase Realtime ke HP pasangan dalam waktu &lt; 2 detik.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-emerald-700">
                      P0
                    </td>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      Flexible Split &amp; Settlement
                    </td>
                    <td className="py-3 text-xs leading-relaxed">
                      Mendukung pembagian 50:50, rasio persentase kustom (misal
                      60:40), dan ditanggung penuh oleh pembayar. Saldo bersih
                      terhitung otomatis hingga nol selisih Rupiah.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-emerald-700">
                      P0
                    </td>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      MacroDroid Notification Webhook
                    </td>
                    <td className="py-3 text-xs leading-relaxed">
                      Cloudflare Function di{' '}
                      <code>https://{APP_DOMAIN}/api/webhooks/ingest</code>{' '}
                      memantau notifikasi SeaBank, BRImo, ShopeePay, dan GoPay,
                      lalu mengekstrak nominal, merchant, serta kategori.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-emerald-700">
                      P0
                    </td>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      Cloudflare Email Routing &amp; Webhook
                    </td>
                    <td className="py-3 text-xs leading-relaxed">
                      Menerima forward email SeaBank, BRI, ShopeePay, dan GoPay
                      ke <code>catat@nadasaurus.my.id</code> serta mencegah
                      duplikasi via hash 10 menit.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-slate-600">
                      P1
                    </td>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      Laporan Kategori &amp; Ekspor CSV
                    </td>
                    <td className="py-3 text-xs leading-relaxed">
                      Menampilkan proporsi pengeluaran per tabel{' '}
                      <code>categories</code>, perbandingan bayar Partner A vs
                      B, serta ekspor CSV siap olah.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section
            id="otomatisasi"
            className="rounded-xl border border-slate-200 bg-white p-6"
          >
            <h2 className="text-lg font-bold text-slate-900">
              04. Alur Kerja Auto-Record (MacroDroid &amp; Email)
            </h2>
            <ol className="mt-4 space-y-3 text-sm text-slate-700">
              <li className="flex gap-3">
                <span className="font-mono text-xs font-semibold text-emerald-700 pt-0.5">
                  01.
                </span>
                <span>
                  <strong className="text-slate-900">Pemicu di Perangkat:</strong>{' '}
                  Saat kamu atau pasangan membayar QRIS/debit, aplikasi bank
                  memunculkan notifikasi Android (ditangkap MacroDroid) atau
                  mengirim email bukti transaksi (diteruskan Gmail Filter ke{' '}
                  <code>catat@nadasaurus.my.id</code>).
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs font-semibold text-emerald-700 pt-0.5">
                  02.
                </span>
                <span>
                  <strong className="text-slate-900">Edge Worker Cloudflare:</strong>{' '}
                  Cloudflare Pages Function di{' '}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                    https://{APP_DOMAIN}/api/webhooks/ingest
                  </code>{' '}
                  memverifikasi header{' '}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                    X-Webhook-Secret
                  </code>{' '}
                  dengan token di tabel <code>couple_members</code>.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs font-semibold text-emerald-700 pt-0.5">
                  03.
                </span>
                <span>
                  <strong className="text-slate-900">Filter Privasi &amp; Ekstraksi:</strong>{' '}
                  Parser menolak pesan mengandung OTP, PIN, promo, atau dana
                  masuk. Jika valid, sistem mengambil nominal Rupiah, nama
                  merchant, dan mencocokkan kategori dari tabel{' '}
                  <code>categories</code>.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs font-semibold text-emerald-700 pt-0.5">
                  04.
                </span>
                <span>
                  <strong className="text-slate-900">Deduplikasi &amp; Supabase Realtime:</strong>{' '}
                  Unique key <code>(couple_id, dedupe_hash)</code> memastikan
                  notifikasi HP dan email untuk transaksi yang sama tidak
                  terhitung dua kali. Setiap event dicatat ke{' '}
                  <code>webhook_logs</code> dan disiarkan seketika ke layar
                  kedua pasangan.
                </span>
              </li>
            </ol>
          </section>

          <section
            id="infra"
            className="rounded-xl border border-slate-200 bg-white p-6"
          >
            <h2 className="text-lg font-bold text-slate-900">
              05. Arsitektur Deploy Cloudflare &amp; Supabase
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm text-slate-600">
              <div className="border-t border-slate-100 pt-3">
                <h3 className="font-semibold text-slate-900">
                  Cloudflare Pages, Workers &amp; Email Routing
                </h3>
                <p className="mt-1 text-xs leading-relaxed">
                  Subdomain <code>{APP_DOMAIN}</code> di-hosting di Cloudflare
                  Pages (SSL Full Strict). Endpoint webhook berjalan sebagai
                  Cloudflare Pages Functions di edge tanpa cold start, sementara
                  Cloudflare Email Routing menangani alamat masuk{' '}
                  <code>catat@nadasaurus.my.id</code> secara gratis.
                </p>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <h3 className="font-semibold text-slate-900">
                  Supabase PostgreSQL, Auth &amp; Realtime
                </h3>
                <p className="mt-1 text-xs leading-relaxed">
                  Semua tabel (<code>users</code>, <code>categories</code>,{' '}
                  <code>transactions</code>, <code>webhook_logs</code>)
                  dilindungi Row-Level Security (RLS) berbasis{' '}
                  <code>couple_id</code> dan dipublikasikan ke Supabase
                  Realtime agar UI langsung terbarui di kedua HP.
                </p>
              </div>
            </div>
          </section>

          <section
            id="risiko"
            className="rounded-xl border border-slate-200 bg-white p-6"
          >
            <h2 className="text-lg font-bold text-slate-900">
              06. Matriks Risiko &amp; Strategi Mitigasi
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-2.5 pr-4">Skenario Risiko</th>
                    <th className="py-2.5 pr-4">Dampak</th>
                    <th className="py-2.5">Mitigasi Teknis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  <tr>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      Notifikasi HP &amp; Email masuk bersamaan
                    </td>
                    <td className="py-3 pr-4 text-amber-700 font-medium">
                      Tinggi (Double Count)
                    </td>
                    <td className="py-3 leading-relaxed">
                      Unique constraint pada kolom{' '}
                      <code>(couple_id, dedupe_hash)</code> dengan jendela waktu
                      10 menit.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      Transaksi pribadi ikut masuk
                    </td>
                    <td className="py-3 pr-4 text-amber-700 font-medium">
                      Sedang
                    </td>
                    <td className="py-3 leading-relaxed">
                      Status awal <code>is_verified = false</code> dan aksi cepat
                      ubah ke <code>Ditanggung Sendiri</code> atau hapus.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      Perubahan format teks m-Banking
                    </td>
                    <td className="py-3 pr-4 text-slate-700 font-medium">
                      Sedang
                    </td>
                    <td className="py-3 leading-relaxed">
                      Regex bertingkat + pencatatan log <code>parse_failed</code>{' '}
                      di <code>webhook_logs</code> untuk review manual.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
