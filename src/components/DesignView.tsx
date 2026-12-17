import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Cloud,
  Copy,
  Mail,
  Shield,
  Smartphone,
  Webhook,
} from 'lucide-react';
import { APP_DOMAIN, MACRODROID_CURL_EXAMPLE } from '../data/blueprintData';

const MACRODROID_JSON_BODY = `{
  "source": "macrodroid_notif",
  "app_package": "{not_app_package}",
  "notification_title": "{not_title}",
  "notification_text": "{not_text}",
  "device_timestamp": "{year}-{month_digit}-{dayofmonth}T{hour}:{minute}:{second}+07:00"
}`;

export function DesignView() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard ignored
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-emerald-700">
          Arsitektur Cloudflare + Supabase &amp; UI Design System · {APP_DOMAIN}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
          Desain Aplikasi, Deploy Cloudflare &amp; Setup MacroDroid
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600 leading-relaxed">
          Panduan arsitektur real-time menggunakan Cloudflare Pages, Edge
          Workers, Cloudflare Email Routing, dan Supabase PostgreSQL + Realtime
          pada subdomain {APP_DOMAIN}.
        </p>
      </div>

      {/* Section 1: Arsitektur End-to-End */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          01. Arsitektur Cloudflare + Supabase Real-Time
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Semua request notifikasi HP dan email masuk melalui jaringan edge
          Cloudflare di <code>{APP_DOMAIN}</code> sebelum disinkronkan via
          Supabase Realtime.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-11 items-stretch">
          <div className="lg:col-span-3 space-y-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                <Smartphone className="h-4 w-4 text-emerald-600" />
                <span>HP Android (MacroDroid)</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Menangkap notifikasi SeaBank, BRI (BRImo), ShopeePay, dan GoPay
                lalu POST ke <code>{APP_DOMAIN}/api/webhooks/ingest</code>.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                <Mail className="h-4 w-4 text-indigo-600" />
                <span>Cloudflare Email Routing</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Gmail Filter meneruskan email struk ke{' '}
                <code>catat@nadasaurus.my.id</code> langsung ke Email Worker.
              </p>
            </div>
          </div>

          <div className="hidden lg:flex lg:col-span-1 items-center justify-center text-slate-400">
            <ArrowRight className="h-5 w-5" />
          </div>

          <div className="lg:col-span-3 flex flex-col justify-center rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
              <Webhook className="h-4 w-4 text-emerald-600" />
              <span>Cloudflare Pages Function</span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600">
              <li>1. Verifikasi X-Webhook-Secret</li>
              <li>2. Privacy Filter (blokir OTP/Gaji)</li>
              <li>3. Ekstrak Nominal &amp; Kategori</li>
              <li>4. Dedupe Hash (window 10 menit)</li>
            </ul>
          </div>

          <div className="hidden lg:flex lg:col-span-1 items-center justify-center text-slate-400">
            <ArrowRight className="h-5 w-5" />
          </div>

          <div className="lg:col-span-3 flex flex-col justify-center rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
              <Shield className="h-4 w-4 text-emerald-600" />
              <span>Supabase PostgreSQL + RLS</span>
            </div>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Insert ke tabel <code>transactions</code> &amp;{' '}
              <code>webhook_logs</code>, lalu Supabase Realtime mengirim update
              seketika ke browser kedua pasangan.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Checklist Deploy Cloudflare + Supabase */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <Cloud className="h-5 w-5 text-emerald-600" />
          <h2 className="text-lg font-bold text-slate-900">
            02. Konfigurasi Deploy Cloudflare ({APP_DOMAIN}) &amp; Supabase
          </h2>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3 text-xs text-slate-700 leading-relaxed">
          <div className="border-t border-slate-100 pt-3">
            <h3 className="text-sm font-semibold text-slate-900">
              1. DNS &amp; Cloudflare Pages
            </h3>
            <p className="mt-1.5">
              Hubungkan repo ke Cloudflare Pages (Build command:{' '}
              <code>npm run build</code>, Output: <code>dist</code>). Pada menu{' '}
              <strong>Custom Domains</strong> tambahkan{' '}
              <code>{APP_DOMAIN}</code> dengan DNS CNAME Proxied dan mode SSL{' '}
              <strong>Full (Strict)</strong>.
            </p>
          </div>
          <div className="border-t border-slate-100 pt-3">
            <h3 className="text-sm font-semibold text-slate-900">
              2. Environment Variables (Secrets)
            </h3>
            <p className="mt-1.5">
              Set <code>VITE_SUPABASE_URL</code> dan{' '}
              <code>VITE_SUPABASE_ANON_KEY</code> untuk client, serta{' '}
              <code>SUPABASE_SERVICE_ROLE_KEY</code> di Cloudflare Pages
              Functions Secrets untuk endpoint webhook server-side.
            </p>
          </div>
          <div className="border-t border-slate-100 pt-3">
            <h3 className="text-sm font-semibold text-slate-900">
              3. Cloudflare Email Routing
            </h3>
            <p className="mt-1.5">
              Aktifkan Email Routing pada zona <code>nadasaurus.my.id</code>,
              buat alamat <code>catat@nadasaurus.my.id</code>, lalu hubungkan ke
              Email Worker untuk meneruskan struk Gmail langsung ke database.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: UI Design System */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          03. Sistem Desain SaaS Unslop &amp; Mobile-Friendly
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-8 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Palet Warna 60-30-10 Terstruktur
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Netral dingin mendominasi agar nominal angka dan status selisih
              langsung terbaca tanpa gangguan visual atau badge kapsul.
            </p>
            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-3">
                  <span className="h-6 w-6 rounded border border-slate-200 bg-slate-50 inline-block" />
                  <span className="font-medium text-slate-900">
                    60% Kanvas Netral (Slate 50)
                  </span>
                </div>
                <span className="font-mono text-slate-500">#F8FAFC</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-3">
                  <span className="h-6 w-6 rounded border border-slate-300 bg-white inline-block" />
                  <span className="font-medium text-slate-900">
                    30% Permukaan Kartu (White + Border)
                  </span>
                </div>
                <span className="font-mono text-slate-500">#FFFFFF</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-3">
                  <span className="h-6 w-6 rounded bg-emerald-600 inline-block" />
                  <span className="font-medium text-slate-900">
                    10% Aksi Utama &amp; Surplus (Emerald 600)
                  </span>
                </div>
                <span className="font-mono text-slate-500">#059669</span>
              </div>
              <div className="flex items-center justify-between pb-1">
                <div className="flex items-center gap-3">
                  <span className="h-6 w-6 rounded bg-indigo-600 inline-block" />
                  <span className="font-medium text-slate-900">
                    Penanda Partner B (Indigo 600)
                  </span>
                </div>
                <span className="font-mono text-slate-500">#4F46E5</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Hirarki Tipografi &amp; Disiplin Angka
            </h3>
            <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
              <div>
                <p className="text-xs text-slate-500">
                  Display Headings · Plus Jakarta Sans (600–700)
                </p>
                <p className="font-display text-xl font-bold text-slate-900">
                  Ringkasan Pengeluaran Bersama
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">
                  Body &amp; Deskripsi · DM Sans (400–500)
                </p>
                <p className="text-sm text-slate-700">
                  Semua transaksi QRIS terverifikasi otomatis dan dibagi 50:50.
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">
                  Nominal &amp; Hash · JetBrains Mono (tabular-nums)
                </p>
                <p className="font-mono text-lg font-semibold tabular-nums text-slate-900">
                  Rp 1.530.000 · tx_8f12a401
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Panduan MacroDroid & Email */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            04. Resep Setup MacroDroid (Android)
          </h2>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            Pasang MacroDroid di HP kamu dan HP pasangan, lalu arahkan HTTP
            Request POST ke <code>https://{APP_DOMAIN}/api/webhooks/ingest</code>
            :
          </p>
          <ol className="mt-4 space-y-2.5 text-xs text-slate-700 leading-relaxed">
            <li>
              <strong className="text-slate-900">1. Trigger:</strong>{' '}
              <em>Notification &rarr; Notification Received</em>. Pilih hanya 4
              aplikasi pembayaran pasangan (Package ID Play Store valid):{' '}
              <code>SeaBank</code> (<code>com.seabank.id</code>),{' '}
              <code>BRImo</code> (<code>id.co.bri.brimo</code>),{' '}
              <code>ShopeePay / Shopee</code> (<code>com.shopeepay.id</code> /{' '}
              <code>com.shopee.id</code>), dan <code>GoPay / Gojek</code> (
              <code>com.gojek.gopay</code> / <code>com.gojek.app</code>).
            </li>
            <li>
              <strong className="text-slate-900">2. Constraint:</strong>{' '}
              <em>Notification Text matches</em> kata kunci <code>Rp</code> atau{' '}
              <code>IDR</code> atau <code>berhasil</code> agar notifikasi promo
              tidak dikirim.
            </li>
            <li>
              <strong className="text-slate-900">3. Action:</strong>{' '}
              <em>Web Interactions &rarr; HTTP Request</em> (Method:{' '}
              <code>POST</code>), URL{' '}
              <code>https://{APP_DOMAIN}/api/webhooks/ingest</code>, header{' '}
              <code>X-Webhook-Secret</code> dan <code>X-Partner-Id</code>.
            </li>
          </ol>

          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-950 text-slate-100 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2">
              <span className="font-mono text-xs text-slate-300">
                Body JSON MacroDroid
              </span>
              <button
                type="button"
                onClick={() => handleCopy('macro_body', MACRODROID_JSON_BODY)}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                {copiedKey === 'macro_body' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedKey === 'macro_body' ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>
            <pre className="overflow-x-auto p-4 text-xs font-mono leading-relaxed text-slate-200">
              <code>{MACRODROID_JSON_BODY}</code>
            </pre>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              05. Resep Setup Email Webhook &amp; Uji cURL
            </h2>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Untuk bukti transaksi via email dari SeaBank, BRI (BRImo),
              ShopeePay, maupun GoPay/Gojek:
            </p>
            <ol className="mt-4 space-y-2.5 text-xs text-slate-700 leading-relaxed">
              <li>
                <strong className="text-slate-900">
                  Opsi A (Cloudflare Email Routing — Direkomendasikan):
                </strong>{' '}
                Buat Gmail Filter auto-forward untuk pengirim bank/e-commerce ke{' '}
                <code>catat@nadasaurus.my.id</code>. Cloudflare Email Worker
                langsung membaca subjek &amp; isi email dan mengirim ke Supabase.
              </li>
              <li>
                <strong className="text-slate-900">
                  Opsi B (Google Apps Script):
                </strong>{' '}
                Trigger setiap 1 menit pada label Gmail <code>AutoCatat</code>{' '}
                untuk POST JSON ke{' '}
                <code>https://{APP_DOMAIN}/api/webhooks/email</code>.
              </li>
            </ol>
          </div>

          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-950 text-slate-100 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2">
              <span className="font-mono text-xs text-slate-300">
                Uji Endpoint Webhook (cURL)
              </span>
              <button
                type="button"
                onClick={() => handleCopy('curl', MACRODROID_CURL_EXAMPLE)}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                {copiedKey === 'curl' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedKey === 'curl' ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>
            <pre className="overflow-x-auto p-4 text-xs font-mono leading-relaxed text-slate-200">
              <code>{MACRODROID_CURL_EXAMPLE}</code>
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
