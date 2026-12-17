import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Mail,
  PenLine,
  Search,
  Send,
  Smartphone,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type {
  ExpenseCategory,
  ExpenseSource,
  PartnerId,
  PartnerProfile,
  Settlement,
  SplitType,
  Transaction,
  WebhookIngestInput,
  WebhookLog,
} from '../types/finance';
import {
  buildTransactionsCsv,
  calculateCoupleBalance,
  computeSplitShares,
  formatIDR,
} from '../utils/financeEngine';
import { parseNotificationOrEmail } from '../utils/webhookParser';
import { WEBHOOK_PRESETS } from '../data/blueprintData';

const CATEGORIES: ExpenseCategory[] = [
  'Makan & Minum',
  'Belanja Bulanan',
  'Transportasi',
  'Hiburan & Kencan',
  'Tagihan & Utilitas',
  'Lainnya',
];

const SOURCE_LABELS: Record<ExpenseSource, string> = {
  manual: 'Input Manual',
  macrodroid_notif: 'MacroDroid',
  email_webhook: 'Email Webhook',
};

const SPLIT_LABELS: Record<SplitType, string> = {
  equal_50_50: 'Bagi 50:50',
  custom_ratio: 'Rasio Kustom',
  full_payer: 'Ditanggung Sendiri',
};

interface PrototypeViewProps {
  partners: Record<PartnerId, PartnerProfile>;
  transactions: Transaction[];
  settlements: Settlement[];
  webhookLogs: WebhookLog[];
  isAddModalOpen: boolean;
  onOpenAddModal: () => void;
  onCloseAddModal: () => void;
  onAddTransaction: (tx: Transaction) => void;
  onToggleVerify: (id: string) => void;
  onDeleteTransaction: (id: string) => void;
  onUpdateSplit: (id: string, splitType: SplitType, ratioA: number) => void;
  onRecordWebhookLog: (log: WebhookLog) => void;
  onAddSettlement: (settlement: Settlement) => void;
  onUpdatePartnerNames: (nameA: string, nameB: string) => void;
}

export function PrototypeView({
  partners,
  transactions,
  settlements,
  webhookLogs,
  isAddModalOpen,
  onOpenAddModal,
  onCloseAddModal,
  onAddTransaction,
  onToggleVerify,
  onDeleteTransaction,
  onUpdateSplit,
  onRecordWebhookLog,
  onAddSettlement,
  onUpdatePartnerNames,
}: PrototypeViewProps) {
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | ExpenseSource>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ExpenseCategory>(
    'all'
  );
  const [expandedTxId, setExpandedTxId] = useState<string | null>(null);

  // Manual expense form state
  const [titleInput, setTitleInput] = useState('');
  const [merchantInput, setMerchantInput] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [categoryInput, setCategoryInput] =
    useState<ExpenseCategory>('Makan & Minum');
  const [paidByInput, setPaidByInput] = useState<PartnerId>('partner_a');
  const [splitTypeInput, setSplitTypeInput] =
    useState<SplitType>('equal_50_50');
  const [ratioAInput, setRatioAInput] = useState(50);
  const [notesInput, setNotesInput] = useState('');
  const [formError, setFormError] = useState('');

  // Webhook simulator state
  const [simSource, setSimSource] =
    useState<Exclude<ExpenseSource, 'manual'>>('macrodroid_notif');
  const [simPaidBy, setSimPaidBy] = useState<PartnerId>('partner_a');
  const [simApp, setSimApp] = useState(WEBHOOK_PRESETS[0].payload.appPackageOrSender);
  const [simTitle, setSimTitle] = useState(WEBHOOK_PRESETS[0].payload.title);
  const [simBody, setSimBody] = useState(WEBHOOK_PRESETS[0].payload.body);
  const [simFeedback, setSimFeedback] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);

  // Partner edit & settlement modal state
  const [isSettleOpen, setIsSettleOpen] = useState(false);
  const [isPartnerEditOpen, setIsPartnerEditOpen] = useState(false);
  const [editNameA, setEditNameA] = useState(partners.partner_a.name);
  const [editNameB, setEditNameB] = useState(partners.partner_b.name);
  const [settleNote, setSettleNote] = useState('Transfer SeaBank / BRI Pelunasan');

  const summary = useMemo(
    () => calculateCoupleBalance(transactions, settlements),
    [transactions, settlements]
  );

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (sourceFilter !== 'all' && tx.source !== sourceFilter) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter)
        return false;
      if (!q) return true;
      return (
        tx.title.toLowerCase().includes(q) ||
        tx.merchant.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q)
      );
    });
  }, [transactions, searchQuery, sourceFilter, categoryFilter]);

  const handleApplyPreset = (presetId: string) => {
    const preset = WEBHOOK_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSimSource(preset.payload.source);
    setSimPaidBy(preset.payload.paidBy);
    setSimApp(preset.payload.appPackageOrSender);
    setSimTitle(preset.payload.title);
    setSimBody(preset.payload.body);
    setSimFeedback(null);
  };

  const handleSimulateWebhook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simBody.trim()) {
      setSimFeedback({
        type: 'error',
        text: 'Isi pesan notifikasi atau email tidak boleh kosong.',
      });
      return;
    }

    const input: WebhookIngestInput = {
      source: simSource,
      paidBy: simPaidBy,
      appPackageOrSender: simApp.trim() || 'unknown.app',
      title: simTitle.trim(),
      body: simBody.trim(),
      receivedAtIso: new Date().toISOString(),
    };

    const parsed = parseNotificationOrEmail(input);

    if (parsed.status === 'filtered_privacy') {
      onRecordWebhookLog({
        id: `wh_${Date.now()}`,
        source: simSource,
        appOrSender: input.appPackageOrSender,
        rawText: input.body,
        status: 'filtered_privacy',
        dedupeHash: parsed.dedupeHash,
        receivedAt: parsed.occurredAt,
        reason: parsed.reason,
      });
      setSimFeedback({
        type: 'warning',
        text: parsed.reason,
      });
      return;
    }

    if (parsed.status === 'parse_failed' || parsed.amount === null) {
      onRecordWebhookLog({
        id: `wh_${Date.now()}`,
        source: simSource,
        appOrSender: input.appPackageOrSender,
        rawText: input.body,
        status: 'parse_failed',
        dedupeHash: parsed.dedupeHash,
        receivedAt: parsed.occurredAt,
        reason: parsed.reason,
      });
      setSimFeedback({
        type: 'error',
        text: parsed.reason,
      });
      return;
    }

    const isDuplicate = transactions.some(
      (tx) => tx.dedupeHash === parsed.dedupeHash
    );
    if (isDuplicate) {
      onRecordWebhookLog({
        id: `wh_${Date.now()}`,
        source: simSource,
        appOrSender: input.appPackageOrSender,
        rawText: input.body,
        status: 'duplicate_ignored',
        parsedAmount: parsed.amount,
        parsedMerchant: parsed.merchant ?? undefined,
        dedupeHash: parsed.dedupeHash,
        receivedAt: parsed.occurredAt,
        reason: `Duplikat terdeteksi (${parsed.dedupeHash}) dalam jendela 10 menit — diabaikan.`,
      });
      setSimFeedback({
        type: 'warning',
        text: `Duplikat terdeteksi (${parsed.dedupeHash}). Transaksi ${formatIDR(
          parsed.amount
        )} di ${parsed.merchant} sudah tercatat.`,
      });
      return;
    }

    const newTx: Transaction = {
      id: `tx_${Date.now()}`,
      coupleId: 'couple_ruang_dana_01',
      title: `${parsed.merchant} (${SOURCE_LABELS[simSource]})`,
      merchant: parsed.merchant || 'Merchant QRIS',
      amount: parsed.amount,
      category: parsed.category,
      paidBy: simPaidBy,
      splitType: 'equal_50_50',
      ratioPartnerA: 50,
      source: simSource,
      sourceApp: input.appPackageOrSender,
      dedupeHash: parsed.dedupeHash,
      isVerified: false,
      rawPayloadPreview: `${input.title ? `${input.title}: ` : ''}${input.body}`,
      occurredAt: parsed.occurredAt,
    };

    onAddTransaction(newTx);
    onRecordWebhookLog({
      id: `wh_${Date.now()}`,
      source: simSource,
      appOrSender: input.appPackageOrSender,
      rawText: input.body,
      status: 'accepted',
      parsedAmount: parsed.amount,
      parsedMerchant: parsed.merchant ?? undefined,
      dedupeHash: parsed.dedupeHash,
      receivedAt: parsed.occurredAt,
      reason: parsed.reason,
    });
    setSimFeedback({
      type: 'success',
      text: `Tercatat otomatis: ${formatIDR(parsed.amount)} di ${
        parsed.merchant
      } (${parsed.category}).`,
    });
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number.parseInt(
      amountInput.replace(/[^0-9]/g, ''),
      10
    );
    if (!titleInput.trim()) {
      setFormError('Judul pengeluaran wajib diisi.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError('Masukkan nominal Rupiah yang valid (> 0).');
      return;
    }

    const nowIso = new Date().toISOString();
    const merchant = merchantInput.trim() || titleInput.trim();
    const newTx: Transaction = {
      id: `tx_${Date.now()}`,
      coupleId: 'couple_ruang_dana_01',
      title: titleInput.trim(),
      merchant,
      amount: numericAmount,
      category: categoryInput,
      paidBy: paidByInput,
      splitType: splitTypeInput,
      ratioPartnerA:
        splitTypeInput === 'equal_50_50'
          ? 50
          : splitTypeInput === 'full_payer'
            ? paidByInput === 'partner_a'
              ? 100
              : 0
            : ratioAInput,
      source: 'manual',
      dedupeHash: `manual_${Date.now()}`,
      isVerified: true,
      notes: notesInput.trim() || undefined,
      occurredAt: nowIso,
    };

    onAddTransaction(newTx);
    setTitleInput('');
    setMerchantInput('');
    setAmountInput('');
    setNotesInput('');
    setFormError('');
    onCloseAddModal();
  };

  const handleExportCsv = () => {
    const csv = buildTransactionsCsv(filteredTransactions, {
      partner_a: partners.partner_a.name,
      partner_b: partners.partner_b.name,
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'laporan-ruang-dana.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSettleBalance = (e: React.FormEvent) => {
    e.preventDefault();
    if (summary.netBalanceForA === 0) return;
    const absAmount = Math.abs(summary.netBalanceForA);
    const fromPartner: PartnerId =
      summary.netBalanceForA > 0 ? 'partner_b' : 'partner_a';
    const toPartner: PartnerId =
      summary.netBalanceForA > 0 ? 'partner_a' : 'partner_b';

    onAddSettlement({
      id: `settle_${Date.now()}`,
      fromPartner,
      toPartner,
      amount: absAmount,
      note: settleNote.trim() || 'Pelunasan saldo bersama',
      settledAt: new Date().toISOString(),
    });
    setIsSettleOpen(false);
  };

  const formatShortDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  const netAbs = Math.abs(summary.netBalanceForA);
  const netMessage =
    summary.netBalanceForA === 0
      ? 'Saldo imbang (Lunas)'
      : summary.netBalanceForA > 0
        ? `${partners.partner_b.name} perlu transfer ke ${partners.partner_a.name}`
        : `${partners.partner_a.name} perlu transfer ke ${partners.partner_b.name}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header Context */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Prototipe Interaktif · ruang-dana.nadasaurus.my.id ·{' '}
            {partners.partner_a.name} &amp; {partners.partner_b.name}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Laporan &amp; Pencatatan Real-Time Pasangan
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setEditNameA(partners.partner_a.name);
              setEditNameB(partners.partner_b.name);
              setIsPartnerEditOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Users className="h-3.5 w-3.5 text-slate-500" />
            <span>Ubah Nama Pasangan</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      {/* 4-column KPI Strip */}
      <section
        aria-label="Ringkasan Saldo Bersama"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Total Pengeluaran Bersama
          </p>
          <p
            data-testid="total-shared-expense"
            className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900"
          >
            {formatIDR(summary.totalSharedExpense)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {transactions.length} transaksi tercatat
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Kontribusi Pembayaran
          </p>
          <div className="mt-2 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600">{partners.partner_a.name}</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {formatIDR(summary.paidByA)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600">{partners.partner_b.name}</span>
              <span className="font-mono font-semibold tabular-nums text-indigo-700">
                {formatIDR(summary.paidByB)}
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-500">
              Posisi Saldo Bersih
            </p>
            {summary.netBalanceForA !== 0 && (
              <button
                type="button"
                onClick={() => setIsSettleOpen(true)}
                className="text-xs font-medium text-emerald-700 hover:text-emerald-800 underline underline-offset-2 cursor-pointer"
              >
                Lunasi
              </button>
            )}
          </div>
          <p
            data-testid="net-balance"
            className="mt-2 font-mono text-2xl font-semibold tabular-nums text-emerald-700"
          >
            {formatIDR(netAbs)}
          </p>
          <p className="mt-1.5 text-xs text-slate-600 truncate" title={netMessage}>
            {netMessage}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">
            Otomasi Webhook vs Manual
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {summary.totalAutoRecordedCount}{' '}
            <span className="text-sm font-normal text-slate-500">
              / {transactions.length}
            </span>
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {summary.totalAutoRecordedCount} otomatis · {summary.totalManualCount}{' '}
            manual
          </p>
        </div>
      </section>

      {/* Main 2-column Workspace */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left: Real-Time Ledger */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-5 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Buku Kas Transparan
              </h2>
              <div
                role="tablist"
                aria-label="Filter Sumber Transaksi"
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
              >
                {(
                  [
                    ['all', 'Semua'],
                    ['macrodroid_notif', 'MacroDroid'],
                    ['email_webhook', 'Email'],
                    ['manual', 'Manual'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={sourceFilter === key}
                    onClick={() => setSourceFilter(key)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      sourceFilter === key
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="relative">
                <label htmlFor="ledger-search" className="sr-only">
                  Cari transaksi atau merchant
                </label>
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  id="ledger-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari merchant atau catatan..."
                  className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="category-filter" className="sr-only">
                  Filter Kategori
                </label>
                <select
                  id="category-filter"
                  value={categoryFilter}
                  onChange={(e) =>
                    setCategoryFilter(
                      e.target.value as 'all' | ExpenseCategory
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-emerald-600 focus:outline-none"
                >
                  <option value="all">Semua Kategori</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-slate-900">
                Belum ada transaksi yang sesuai filter
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Catat pengeluaran baru atau uji simulator webhook di panel
                sebelah kanan.
              </p>
              <button
                type="button"
                onClick={onOpenAddModal}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700 cursor-pointer"
              >
                <PenLine className="h-3.5 w-3.5" />
                <span>Catat Pengeluaran Pertama</span>
              </button>
            </div>
          ) : (
            <ul
              data-testid="transaction-list"
              className="divide-y divide-slate-100"
            >
              {filteredTransactions.map((tx) => {
                const { shareA, shareB } = computeSplitShares(
                  tx.amount,
                  tx.splitType,
                  tx.paidBy,
                  tx.ratioPartnerA
                );
                const isExpanded = expandedTxId === tx.id;

                return (
                  <li key={tx.id} className="p-4 sm:px-5 hover:bg-slate-50/70">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedTxId(isExpanded ? null : tx.id)
                            }
                            className="text-left text-sm font-semibold text-slate-900 hover:text-emerald-700 truncate cursor-pointer"
                          >
                            {tx.title}
                          </button>
                        </div>

                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                          <span className="font-medium text-slate-700">
                            {partners[tx.paidBy].name}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{SOURCE_LABELS[tx.source]}</span>
                          <span aria-hidden="true">·</span>
                          <span>{tx.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {formatShortDate(tx.occurredAt)}
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-mono text-sm font-semibold tabular-nums text-slate-900">
                          {formatIDR(tx.amount)}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                          {tx.splitType === 'equal_50_50'
                            ? `50:50 (${formatIDR(shareA)})`
                            : tx.splitType === 'full_payer'
                              ? 'Ditanggung Sendiri'
                              : `${tx.ratioPartnerA}:${100 - tx.ratioPartnerA}`}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100/80 text-xs">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onToggleVerify(tx.id)}
                          aria-label={`Verifikasi ${tx.title}`}
                          className={`inline-flex items-center gap-1 font-medium cursor-pointer ${
                            tx.isVerified
                              ? 'text-emerald-700'
                              : 'text-amber-700 hover:text-amber-800'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>
                            {tx.isVerified
                              ? 'Disetujui Pasangan'
                              : 'Perlu Konfirmasi'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedTxId(isExpanded ? null : tx.id)
                          }
                          className="text-slate-500 hover:text-slate-900 cursor-pointer"
                        >
                          {isExpanded ? 'Tutup Detail' : 'Detail Audit'}
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <label
                          htmlFor={`split-${tx.id}`}
                          className="sr-only"
                        >
                          Ubah split untuk {tx.title}
                        </label>
                        <select
                          id={`split-${tx.id}`}
                          value={tx.splitType}
                          onChange={(e) => {
                            const next = e.target.value as SplitType;
                            onUpdateSplit(
                              tx.id,
                              next,
                              next === 'equal_50_50'
                                ? 50
                                : next === 'full_payer'
                                  ? tx.paidBy === 'partner_a'
                                    ? 100
                                    : 0
                                  : 60
                            );
                          }}
                          className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 focus:border-emerald-600 focus:outline-none"
                        >
                          <option value="equal_50_50">50:50</option>
                          <option value="custom_ratio">60:40</option>
                          <option value="full_payer">Pribadi</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => onDeleteTransaction(tx.id)}
                          aria-label={`Hapus ${tx.title}`}
                          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600 space-y-1.5">
                        <div className="flex flex-wrap justify-between gap-2">
                          <span>
                            Merchant:{' '}
                            <strong className="text-slate-900">
                              {tx.merchant}
                            </strong>
                          </span>
                          <span className="font-mono text-slate-500">
                            {tx.dedupeHash}
                          </span>
                        </div>
                        <p>
                          Porsi {partners.partner_a.name}:{' '}
                          <span className="font-mono font-medium text-slate-900 tabular-nums">
                            {formatIDR(shareA)}
                          </span>{' '}
                          · Porsi {partners.partner_b.name}:{' '}
                          <span className="font-mono font-medium text-slate-900 tabular-nums">
                            {formatIDR(shareB)}
                          </span>
                        </p>
                        {tx.sourceApp && (
                          <p>
                            Pengirim / Paket App:{' '}
                            <code className="text-slate-800">{tx.sourceApp}</code>
                          </p>
                        )}
                        {tx.rawPayloadPreview && (
                          <p className="font-mono text-slate-700 bg-white border border-slate-200 rounded p-2">
                            {tx.rawPayloadPreview}
                          </p>
                        )}
                        {tx.notes && <p>Catatan: {tx.notes}</p>}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Right: Webhook Simulator + Category Breakdown */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Simulator Auto-Record Webhook
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Uji parser notifikasi MacroDroid &amp; Email secara langsung.
                </p>
              </div>
              {simSource === 'macrodroid_notif' ? (
                <Smartphone className="h-5 w-5 text-emerald-600 shrink-0" />
              ) : (
                <Mail className="h-5 w-5 text-indigo-600 shrink-0" />
              )}
            </div>

            {/* Template presets */}
            <div className="mt-4">
              <p className="text-xs font-medium text-slate-700 mb-2">
                Pilih Contoh Payload:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {WEBHOOK_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyPreset(preset.id)}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSimulateWebhook} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="sim-source"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Kanal Sumber
                  </label>
                  <select
                    id="sim-source"
                    value={simSource}
                    onChange={(e) =>
                      setSimSource(
                        e.target.value as Exclude<ExpenseSource, 'manual'>
                      )
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
                  >
                    <option value="macrodroid_notif">
                      MacroDroid (Notif HP)
                    </option>
                    <option value="email_webhook">Email Webhook</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="sim-payer"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Pemilik HP / Email
                  </label>
                  <select
                    id="sim-payer"
                    value={simPaidBy}
                    onChange={(e) => setSimPaidBy(e.target.value as PartnerId)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
                  >
                    <option value="partner_a">{partners.partner_a.name}</option>
                    <option value="partner_b">{partners.partner_b.name}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="sim-app"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Paket App / Pengirim
                  </label>
                  <input
                    id="sim-app"
                    type="text"
                    value={simApp}
                    onChange={(e) => setSimApp(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-mono text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sim-title"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Judul Notif / Subjek
                  </label>
                  <input
                    id="sim-title"
                    type="text"
                    value={simTitle}
                    onChange={(e) => setSimTitle(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="sim-body"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Teks Notifikasi / Isi Email
                </label>
                <textarea
                  id="sim-body"
                  rows={3}
                  value={simBody}
                  onChange={(e) => setSimBody(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-mono text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>

              {simFeedback && (
                <div
                  role="status"
                  className={`rounded-lg border px-3 py-2 text-xs ${
                    simFeedback.type === 'success'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : simFeedback.type === 'warning'
                        ? 'border-amber-200 bg-amber-50 text-amber-900'
                        : 'border-rose-200 bg-rose-50 text-rose-900'
                  }`}
                >
                  {simFeedback.text}
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Kirim Webhook Simulasi</span>
              </button>
            </form>

            {/* Recent Webhook Audit Log */}
            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold text-slate-700">
                Riwayat Event Webhook ({webhookLogs.length})
              </p>
              <ul className="mt-2 space-y-2 max-h-44 overflow-y-auto pr-1">
                {webhookLogs.slice(0, 5).map((log) => (
                  <li
                    key={log.id}
                    className="border-b border-slate-100 pb-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-medium text-slate-800 truncate">
                        {log.appOrSender}
                      </span>
                      <span
                        className={`font-medium shrink-0 ${
                          log.status === 'accepted'
                            ? 'text-emerald-700'
                            : log.status === 'duplicate_ignored' ||
                                log.status === 'filtered_privacy'
                              ? 'text-amber-700'
                              : 'text-rose-700'
                        }`}
                      >
                        {log.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-slate-500 truncate">
                      {log.reason}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Category Report */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-bold text-slate-900">
              Distribusi Kategori Pengeluaran
            </h2>
            <div className="mt-4 space-y-3">
              {summary.categoryTotals.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Belum ada data kategori.
                </p>
              ) : (
                summary.categoryTotals.map((item) => (
                  <div key={item.category}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">
                        {item.category}
                      </span>
                      <span className="font-mono tabular-nums text-slate-900">
                        {formatIDR(item.amount)} ({item.percentage}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-600"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Add Manual Expense Modal */}
      {isAddModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-add-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2
                id="modal-add-title"
                className="text-base font-bold text-slate-900"
              >
                Catat Pengeluaran Baru
              </h2>
              <button
                type="button"
                aria-label="Tutup modal catatan"
                onClick={onCloseAddModal}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleManualSubmit} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="tx-title"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Nama Pengeluaran
                </label>
                <input
                  id="tx-title"
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder="Contoh: Makan Malam Sushi"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="tx-amount"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Nominal (Rp)
                  </label>
                  <input
                    id="tx-amount"
                    type="number"
                    min={1}
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    placeholder="240000"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="tx-merchant"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Merchant / Toko
                  </label>
                  <input
                    id="tx-merchant"
                    type="text"
                    value={merchantInput}
                    onChange={(e) => setMerchantInput(e.target.value)}
                    placeholder="Sushi Tei"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="tx-category"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Kategori
                  </label>
                  <select
                    id="tx-category"
                    value={categoryInput}
                    onChange={(e) =>
                      setCategoryInput(e.target.value as ExpenseCategory)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="tx-payer"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Dibayar Oleh
                  </label>
                  <select
                    id="tx-payer"
                    value={paidByInput}
                    onChange={(e) =>
                      setPaidByInput(e.target.value as PartnerId)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  >
                    <option value="partner_a">{partners.partner_a.name}</option>
                    <option value="partner_b">{partners.partner_b.name}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="tx-split"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Skema Split
                  </label>
                  <select
                    id="tx-split"
                    value={splitTypeInput}
                    onChange={(e) =>
                      setSplitTypeInput(e.target.value as SplitType)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  >
                    {Object.entries(SPLIT_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                {splitTypeInput === 'custom_ratio' && (
                  <div>
                    <label
                      htmlFor="tx-ratio"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Porsi {partners.partner_a.name} (%)
                    </label>
                    <input
                      id="tx-ratio"
                      type="number"
                      min={0}
                      max={100}
                      value={ratioAInput}
                      onChange={(e) =>
                        setRatioAInput(Number(e.target.value) || 0)
                      }
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="tx-notes"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Catatan (Opsional)
                </label>
                <input
                  id="tx-notes"
                  type="text"
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Contoh: Tambah extra ocha"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-rose-600">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onCloseAddModal}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Simpan Pengeluaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Settle Balance Modal */}
      {isSettleOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-settle-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
        >
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h2
              id="modal-settle-title"
              className="text-base font-bold text-slate-900"
            >
              Catat Pelunasan Saldo
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {netMessage} sebesar{' '}
              <strong className="font-mono text-slate-900">
                {formatIDR(netAbs)}
              </strong>
              .
            </p>
            <form onSubmit={handleSettleBalance} className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="settle-note"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Bukti / Catatan Transfer
                </label>
                <input
                  id="settle-note"
                  type="text"
                  value={settleNote}
                  onChange={(e) => setSettleNote(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSettleOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Konfirmasi Lunas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Partner Edit Modal */}
      {isPartnerEditOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-partner-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
        >
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h2
              id="modal-partner-title"
              className="text-base font-bold text-slate-900"
            >
              Ubah Nama Pasangan
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (editNameA.trim() && editNameB.trim()) {
                  onUpdatePartnerNames(editNameA.trim(), editNameB.trim());
                  setIsPartnerEditOpen(false);
                }
              }}
              className="mt-4 space-y-3"
            >
              <div>
                <label
                  htmlFor="partner-a-name"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Nama Partner A
                </label>
                <input
                  id="partner-a-name"
                  type="text"
                  value={editNameA}
                  onChange={(e) => setEditNameA(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="partner-b-name"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Nama Partner B
                </label>
                <input
                  id="partner-b-name"
                  type="text"
                  value={editNameB}
                  onChange={(e) => setEditNameB(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPartnerEditOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700 cursor-pointer"
                >
                  Simpan Nama
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
