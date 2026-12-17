import { useState } from 'react';
import { Check, Copy, Database, ShieldCheck, Webhook } from 'lucide-react';
import {
  APP_DOMAIN,
  FIRESTORE_RULES_TEXT,
  FIRESTORE_SCHEMA_JSON,
  POSTGRES_DDL_SQL,
  WEBHOOK_API_CONTRACT,
} from '../data/blueprintData';

type SchemaTab = 'postgres' | 'firestore' | 'webhook_api';

export function SchemaView() {
  const [activeTab, setActiveTab] = useState<SchemaTab>('postgres');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard blocked in sandboxed context
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-emerald-700">
            Arsitektur Data Supabase &amp; Kontrak API · {APP_DOMAIN}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
            Database &amp; Webhook API Schema
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 leading-relaxed">
            Skema optimal Supabase PostgreSQL mencakup tabel{' '}
            <code>users</code>, <code>categories</code>,{' '}
            <code>transactions</code>, dan <code>webhook_logs</code> lengkap
            dengan Row-Level Security (RLS) dan publikasi Supabase Realtime.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Pilihan Skema Database"
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 shrink-0 overflow-x-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'postgres'}
            onClick={() => setActiveTab('postgres')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'postgres'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            <span>Supabase SQL</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'webhook_api'}
            onClick={() => setActiveTab('webhook_api')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'webhook_api'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Webhook className="h-3.5 w-3.5" />
            <span>Webhook API</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'firestore'}
            onClick={() => setActiveTab('firestore')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'firestore'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Alternatif NoSQL</span>
          </button>
        </div>
      </div>

      {activeTab === 'postgres' && (
        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">
                Identitas &amp; Ruang
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
                users &amp; couple_members
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Sinkron dengan <code>auth.users</code> Supabase serta menyimpan{' '}
                <code>webhook_ingest_key</code> per HP pasangan.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">
                Klasifikasi &amp; Anggaran
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
                categories
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Kategori sistem &amp; kustom pasangan dengan array{' '}
                <code>keywords[]</code> untuk auto-tagging notifikasi.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">
                Buku Kas Real-Time
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
                transactions &amp; settlements
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Nominal integer IDR, skema split, dan constraint unik{' '}
                <code>(couple_id, dedupe_hash)</code> anti-dobel.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">
                Audit Otomasi
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
                webhook_logs
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Mencatat setiap request MacroDroid/Email, payload JSONB, status
                ekstraksi, dan link transaksi terkait.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-950 text-slate-100 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
              <span className="font-mono text-xs text-slate-300">
                supabase_migration_ruang_dana.sql (PostgreSQL + RLS + Realtime)
              </span>
              <button
                type="button"
                onClick={() => copyText('sql', POSTGRES_DDL_SQL)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {copiedId === 'sql' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedId === 'sql' ? 'Tersalin' : 'Salin SQL'}</span>
              </button>
            </div>
            <pre className="overflow-x-auto p-5 text-xs leading-relaxed font-mono text-slate-200">
              <code>{POSTGRES_DDL_SQL}</code>
            </pre>
          </div>
        </div>
      )}

      {activeTab === 'firestore' && (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-950 text-slate-100 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
              <span className="font-mono text-xs text-slate-300">
                Alternatif Firestore Document Structure
              </span>
              <button
                type="button"
                onClick={() => copyText('fs_json', FIRESTORE_SCHEMA_JSON)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {copiedId === 'fs_json' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedId === 'fs_json' ? 'Tersalin' : 'Salin JSON'}</span>
              </button>
            </div>
            <pre className="overflow-x-auto p-5 text-xs leading-relaxed font-mono text-slate-200">
              <code>{FIRESTORE_SCHEMA_JSON}</code>
            </pre>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-950 text-slate-100 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
              <span className="font-mono text-xs text-slate-300">
                Alternatif firestore.rules
              </span>
              <button
                type="button"
                onClick={() => copyText('fs_rules', FIRESTORE_RULES_TEXT)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {copiedId === 'fs_rules' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>
                  {copiedId === 'fs_rules' ? 'Tersalin' : 'Salin Rules'}
                </span>
              </button>
            </div>
            <pre className="overflow-x-auto p-5 text-xs leading-relaxed font-mono text-slate-200">
              <code>{FIRESTORE_RULES_TEXT}</code>
            </pre>
          </div>
        </div>
      )}

      {activeTab === 'webhook_api' && (
        <div className="mt-8 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-900">
              Endpoint Cloudflare Edge Ingestion ({APP_DOMAIN})
            </h2>
            <p className="mt-1 text-sm text-slate-600 leading-relaxed">
              Cloudflare Pages Function memvalidasi header rahasia pasangan,
              menyaring kata kunci sensitif (OTP/gaji), membentuk{' '}
              <code>dedupe_hash</code> dalam jendela 10 menit, dan menyimpan ke
              Supabase <code>transactions</code> + <code>webhook_logs</code>.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-slate-100 pt-4 text-xs">
              <div>
                <p className="font-mono font-semibold text-emerald-700">
                  201 Created
                </p>
                <p className="mt-1 text-slate-600">
                  Transaksi valid berhasil diekstrak dan disimpan ke ledger.
                </p>
              </div>
              <div>
                <p className="font-mono font-semibold text-amber-700">
                  200 OK (duplicate_ignored)
                </p>
                <p className="mt-1 text-slate-600">
                  Hash sama sudah tercatat (misal notifikasi HP &amp; email
                  datang untuk 1 pembayaran).
                </p>
              </div>
              <div>
                <p className="font-mono font-semibold text-slate-700">
                  200 OK (filtered_privacy)
                </p>
                <p className="mt-1 text-slate-600">
                  Terdeteksi OTP, kode verifikasi, atau dana masuk — aman tidak
                  dicatat ke ledger.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-950 text-slate-100 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
              <span className="font-mono text-xs text-slate-300">
                Webhook Request &amp; Response Contract (JSON)
              </span>
              <button
                type="button"
                onClick={() => copyText('wh_api', WEBHOOK_API_CONTRACT)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {copiedId === 'wh_api' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>
                  {copiedId === 'wh_api' ? 'Tersalin' : 'Salin Kontrak'}
                </span>
              </button>
            </div>
            <pre className="overflow-x-auto p-5 text-xs leading-relaxed font-mono text-slate-200">
              <code>{WEBHOOK_API_CONTRACT}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
