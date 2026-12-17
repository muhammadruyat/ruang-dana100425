import { useEffect, useState } from 'react';
import {
  APP_DOMAIN,
  DEFAULT_PARTNERS,
  INITIAL_SETTLEMENTS,
  INITIAL_TRANSACTIONS,
  INITIAL_WEBHOOK_LOGS,
} from './data/blueprintData';
import type {
  PartnerId,
  PartnerProfile,
  Settlement,
  SplitType,
  Transaction,
  WebhookLog,
} from './types/finance';
import { PrototypeView } from './components/PrototypeView';
import { PrdView } from './components/PrdView';
import { DesignView } from './components/DesignView';
import { SchemaView } from './components/SchemaView';
import { PromptView } from './components/PromptView';

type AppTab = 'prototype' | 'prd' | 'design' | 'schema' | 'prompt';

const STORAGE_KEY = 'ruang_dana_blueprint_state_v3';

interface PersistedState {
  partners: Record<PartnerId, PartnerProfile>;
  transactions: Transaction[];
  settlements: Settlement[];
  webhookLogs: WebhookLog[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        partners: DEFAULT_PARTNERS,
        transactions: INITIAL_TRANSACTIONS,
        settlements: INITIAL_SETTLEMENTS,
        webhookLogs: INITIAL_WEBHOOK_LOGS,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      partners: parsed.partners ?? DEFAULT_PARTNERS,
      transactions: Array.isArray(parsed.transactions)
        ? parsed.transactions
        : INITIAL_TRANSACTIONS,
      settlements: Array.isArray(parsed.settlements)
        ? parsed.settlements
        : INITIAL_SETTLEMENTS,
      webhookLogs: Array.isArray(parsed.webhookLogs)
        ? parsed.webhookLogs
        : INITIAL_WEBHOOK_LOGS,
    };
  } catch {
    return {
      partners: DEFAULT_PARTNERS,
      transactions: INITIAL_TRANSACTIONS,
      settlements: INITIAL_SETTLEMENTS,
      webhookLogs: INITIAL_WEBHOOK_LOGS,
    };
  }
}

const NAV_ITEMS: ReadonlyArray<[AppTab, string]> = [
  ['prototype', 'Prototipe'],
  ['prd', 'PRD'],
  ['design', 'Desain'],
  ['schema', 'Schema'],
  ['prompt', 'Prompt'],
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('prototype');
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const handlePrimaryCta = () => {
    if (activeTab !== 'prototype') {
      setActiveTab('prototype');
    }
    setIsAddModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract on Desktop; Clean Two-Row Non-Clipping Mobile Header */}
      <header className="sm:sticky sm:top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('prototype');
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Ruang Dana
          </a>

          {/* Zone 2: 5 concise single-line navigation links (Desktop) */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-6"
          >
            {NAV_ITEMS.map(([tabKey, label]) => {
              const isActive = activeTab === tabKey;
              return (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    isActive
                      ? 'border-emerald-600 text-slate-900'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Catat Transaksi
            </button>
          </div>
        </div>

        {/* Mobile navigation row — fits all 5 tabs cleanly at 390px without clipping */}
        <nav
          aria-label="Navigasi Mobile"
          className="flex md:hidden items-center justify-between border-t border-slate-100 px-4 py-1.5"
        >
          {NAV_ITEMS.map(([tabKey, label]) => {
            const isActive = activeTab === tabKey;
            return (
              <button
                key={tabKey}
                type="button"
                onClick={() => setActiveTab(tabKey)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-2 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  isActive
                    ? 'border-emerald-600 text-slate-900'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1">
        {activeTab === 'prototype' && (
          <PrototypeView
            partners={state.partners}
            transactions={state.transactions}
            settlements={state.settlements}
            webhookLogs={state.webhookLogs}
            isAddModalOpen={isAddModalOpen}
            onOpenAddModal={() => setIsAddModalOpen(true)}
            onCloseAddModal={() => setIsAddModalOpen(false)}
            onAddTransaction={(tx) =>
              setState((prev) => ({
                ...prev,
                transactions: [tx, ...prev.transactions],
              }))
            }
            onToggleVerify={(id) =>
              setState((prev) => ({
                ...prev,
                transactions: prev.transactions.map((t) =>
                  t.id === id ? { ...t, isVerified: !t.isVerified } : t
                ),
              }))
            }
            onDeleteTransaction={(id) =>
              setState((prev) => ({
                ...prev,
                transactions: prev.transactions.filter((t) => t.id !== id),
              }))
            }
            onUpdateSplit={(id: string, splitType: SplitType, ratioA: number) =>
              setState((prev) => ({
                ...prev,
                transactions: prev.transactions.map((t) =>
                  t.id === id
                    ? { ...t, splitType, ratioPartnerA: ratioA }
                    : t
                ),
              }))
            }
            onRecordWebhookLog={(log) =>
              setState((prev) => ({
                ...prev,
                webhookLogs: [log, ...prev.webhookLogs],
              }))
            }
            onAddSettlement={(settlement) =>
              setState((prev) => ({
                ...prev,
                settlements: [settlement, ...prev.settlements],
              }))
            }
            onUpdatePartnerNames={(nameA, nameB) =>
              setState((prev) => ({
                ...prev,
                partners: {
                  partner_a: {
                    ...prev.partners.partner_a,
                    name: nameA,
                    initial: nameA.slice(0, 1).toUpperCase(),
                  },
                  partner_b: {
                    ...prev.partners.partner_b,
                    name: nameB,
                    initial: nameB.slice(0, 1).toUpperCase(),
                  },
                },
              }))
            }
          />
        )}

        {activeTab === 'prd' && <PrdView />}
        {activeTab === 'design' && <DesignView />}
        {activeTab === 'schema' && <SchemaView />}
        {activeTab === 'prompt' && <PromptView />}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>
            Ruang Dana ({APP_DOMAIN}) — Keuangan Pasangan Real-Time
          </span>
          <span>
            Cloudflare Pages + Supabase + MacroDroid &amp; Email Webhook
          </span>
        </div>
      </footer>
    </div>
  );
}
