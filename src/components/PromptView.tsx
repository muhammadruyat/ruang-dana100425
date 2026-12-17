import { useState } from 'react';
import { Check, Copy, Download, Terminal } from 'lucide-react';
import { APP_DOMAIN, CLAUDE_MASTER_PROMPT } from '../data/blueprintData';

export function PromptView() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CLAUDE_MASTER_PROMPT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownload = () => {
    const blob = new Blob([CLAUDE_MASTER_PROMPT], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'prompt-claude-ruang-dana.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-emerald-700">
            Siap Tempel di Claude.ai · {APP_DOMAIN}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
            Prompt Lengkap untuk Claude.ai
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 leading-relaxed">
            Prompt terstruktur berisi PRD, skema database Supabase (users,
            categories, transactions, webhook_logs), endpoint Cloudflare Workers
            &amp; Email Routing di {APP_DOMAIN}, serta aturan desain SaaS
            unslop mobile-friendly.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <Copy className="h-4 w-4 text-slate-500" />
            )}
            <span>{copied ? 'Prompt Tersalin' : 'Salin Prompt Lengkap'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Unduh .TXT</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Target Domain</p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
            {APP_DOMAIN}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Cloudflare Pages + Pages Functions + Email Routing Worker.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Backend &amp; DB</p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
            Supabase PostgreSQL + RLS
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Mencakup users, categories, transactions, settlements, dan
            webhook_logs.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Standar UI</p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
            SaaS Unslop Mobile-First
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Zero-pill metadata, tabular Rupiah, layout bersih 390px–1440px.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-950 text-slate-100 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3">
          <div className="flex items-center gap-2 text-xs text-slate-300 font-mono">
            <Terminal className="h-4 w-4 text-emerald-400" />
            <span>claude-master-prompt-ruang-dana.md</span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? 'Tersalin' : 'Salin'}</span>
          </button>
        </div>
        <pre className="overflow-x-auto whitespace-pre-wrap p-5 text-xs leading-relaxed font-mono text-slate-200">
          <code>{CLAUDE_MASTER_PROMPT}</code>
        </pre>
      </div>
    </div>
  );
}
