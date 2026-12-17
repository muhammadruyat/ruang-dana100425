import { useEffect, useState } from 'react';
import type { Couple, Member } from '../App';
import { fetchAll, supabase } from '../lib/supabase';
import { monthOf, netForA, rupiah, type Settlement, toCsv, type Tx } from '../utils/financeEngine';
import Settings from './Settings';
import TxForm from './TxForm';

export type Category = { id: string; name: string };
type Log = { id: string; app_or_sender: string; status: string; reason: string; received_at: string; raw_payload: { body?: string } };

const SOURCE = { manual: 'Manual', macrodroid_notif: 'MacroDroid', email_webhook: 'Email' };
const SCHEME = { equal_50_50: '50:50', custom_ratio: 'Rasio', full_payer: 'Pribadi', talangan: 'Talangan' };
const TABS = ['Kas', 'Laporan', 'Log', 'Atur'] as const;
const when = (iso: string) => new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

export default function Home({ userId, couple, members, onReload }: { userId: string; couple: Couple; members: Member[]; onReload: () => void }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Kas');
  const [txs, setTxs] = useState<Tx[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Tx | 'new' | null>(null);
  const [month, setMonth] = useState(monthOf(new Date().toISOString()));
  const [query, setQuery] = useState('');
  const [source, setSource] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');

  const userA = members.find((m) => m.role === 'partner_a')!.user_id;
  const nameOf = (id: string) => members.find((m) => m.user_id === id)?.users.display_name ?? '?';
  const categoryName = (id: string | null) => categories.find((c) => c.id === id)?.name ?? 'Lainnya';
  const partner = members.find((m) => m.user_id !== userId);

  async function load() {
    try {
      const [t, s, l, c] = await Promise.all([
        fetchAll<Tx>('transactions', 'occurred_at'),
        fetchAll<Settlement>('settlements', 'settled_at'),
        supabase.from('webhook_logs').select('*').order('received_at', { ascending: false }).limit(50),
        supabase.from('categories').select('id, name').order('sort_order'),
      ]);
      setTxs(t);
      setSettlements(s);
      setLogs((l.data ?? []) as Log[]);
      setCategories(c.data ?? []);
      setError('');
    } catch {
      setError('Gagal memuat data. Periksa koneksi.');
    }
  }

  useEffect(() => {
    load();
    const channel = supabase.channel(`couple-${couple.id}`);
    for (const table of ['transactions', 'settlements', 'webhook_logs']) {
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => load());
    }
    // Muat ulang saat tersambung lagi agar perubahan selama offline tidak terlewat.
    channel.subscribe((status) => { if (status === 'SUBSCRIBED') load(); });
    return () => { supabase.removeChannel(channel); };
  }, [couple.id]);

  async function save(request: PromiseLike<{ error: { message: string } | null }>) {
    const result = await request;
    if (result.error) return setError(result.error.message);
    load();
  }

  const net = netForA(txs, settlements, userA);
  const mine = userId === userA ? net : -net;
  const monthly = txs.filter((t) => monthOf(t.occurred_at) === month);
  const shown = monthly.filter(
    (t) =>
      `${t.title} ${t.merchant}`.toLowerCase().includes(query.toLowerCase()) &&
      (!source || t.source === source) &&
      (!category || categoryName(t.category_id) === category),
  );
  const total = shown.reduce((sum, t) => sum + t.amount_idr, 0);

  function settle() {
    const amount = Math.abs(mine);
    if (!partner || !confirm(`Catat pelunasan ${rupiah(amount)}?`)) return;
    const [from, to] = mine > 0 ? [partner.user_id, userId] : [userId, partner.user_id];
    save(supabase.from('settlements').insert({ couple_id: couple.id, from_user_id: from, to_user_id: to, amount_idr: amount }));
  }

  function exportCsv() {
    const csv = toCsv([
      ['Tanggal', 'Judul', 'Merchant', 'Kategori', 'Nominal', 'Dibayar', 'Split', 'Sumber'],
      ...shown.map((t) => [when(t.occurred_at), t.title, t.merchant, categoryName(t.category_id), t.amount_idr, nameOf(t.paid_by_user_id), SCHEME[t.split_scheme], SOURCE[t.source]]),
    ]);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv' }));
    link.download = `ruang-dana-${month}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pb-16">
      <header className="flex items-center justify-between py-3">
        <h1 className="font-semibold">{couple.workspace_name}</h1>
        <button className="btn-main" onClick={() => setEditing('new')}>Catat</button>
      </header>
      <nav className="mb-4 grid grid-cols-4 border-b border-slate-200">
        {TABS.map((t) => (
          <button key={t} className={`min-h-11 border-b-2 text-sm ${tab === t ? 'border-emerald-600 font-medium' : 'border-transparent text-slate-600'}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </nav>
      {error && <p className="mb-3 text-sm text-red-700">{error}</p>}

      {(tab === 'Kas' || tab === 'Laporan') && (
        <input className="field mb-3" type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
      )}

      {tab === 'Kas' && (
        <>
          <section className="panel p-4">
            {!partner ? (
              <p className="text-sm">Bagikan kode <b className="money">{couple.invite_code}</b> ke pasangan.</p>
            ) : (
              <>
                <p className="text-sm text-slate-600">
                  {mine === 0 ? 'Impas' : mine > 0 ? `${partner.users.display_name} perlu transfer ke Kamu` : `Kamu perlu transfer ke ${partner.users.display_name}`}
                </p>
                <p className="money mt-1 text-3xl font-semibold">{rupiah(Math.abs(mine))}</p>
                {mine !== 0 && <button className="btn-line mt-3" onClick={settle}>Catat Pelunasan</button>}
              </>
            )}
          </section>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <input className="field col-span-2" placeholder="Cari judul atau merchant" value={query} onChange={(e) => setQuery(e.target.value)} />
            <select className="field" value={source} onChange={(e) => setSource(e.target.value)}>
              <option value="">Semua sumber</option>
              {Object.entries(SOURCE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select className="field" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Semua kategori</option>
              {categories.map((c) => <option key={c.id}>{c.name}</option>)}
            </select>
          </div>
          <ul className="panel mt-3 divide-y divide-slate-200">
            {shown.length === 0 && <li className="p-4 text-sm text-slate-500">Belum ada transaksi.</li>}
            {shown.map((t) => (
              <li key={t.id} className="p-3">
                <button className="flex w-full justify-between gap-3 text-left" onClick={() => setEditing(t)}>
                  <span className="min-w-0 truncate font-medium">{t.title}</span>
                  <span className="money shrink-0">{rupiah(t.amount_idr)}</span>
                </button>
                <p className={`text-xs ${t.paid_by_user_id === userA ? 'text-slate-600' : 'text-indigo-600'}`}>
                  {nameOf(t.paid_by_user_id)} · {categoryName(t.category_id)} · {SCHEME[t.split_scheme]} · {SOURCE[t.source]} · {when(t.occurred_at)}
                </p>
                <div className="flex items-center justify-between">
                  <button className="min-h-11 text-xs text-emerald-700" onClick={() => save(supabase.from('transactions').update({ is_verified: !t.is_verified }).eq('id', t.id))}>
                    {t.is_verified ? 'Disetujui' : 'Setujui'}
                  </button>
                  {t.raw_payload_preview && (
                    <details className="min-w-0 text-xs text-slate-500">
                      <summary className="min-h-11 content-center text-right">Pesan asli</summary>
                      <p className="break-words">{t.source_app_or_sender}: {t.raw_payload_preview}</p>
                    </details>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {settlements.length > 0 && (
            <section className="mt-6 text-sm">
              <h2 className="mb-2 font-semibold">Riwayat pelunasan</h2>
              {settlements.map((s) => (
                <p key={s.id} className="flex justify-between border-b border-slate-200 py-2">
                  <span>{nameOf(s.from_user_id)} ke {nameOf(s.to_user_id)} · {when(s.settled_at)}</span>
                  <span className="money">{rupiah(s.amount_idr)}</span>
                </p>
              ))}
            </section>
          )}
        </>
      )}

      {tab === 'Laporan' && (
        <section className="panel p-4">
          <p className="text-sm text-slate-600">Total bulan ini</p>
          <p className="money text-2xl font-semibold">{rupiah(total)}</p>
          <h2 className="mt-5 mb-1 text-sm font-semibold">Dibayar oleh</h2>
          {members.map((m) => (
            <p key={m.user_id} className="flex justify-between py-1 text-sm">
              <span>{m.users.display_name}</span>
              <span className="money">{rupiah(shown.filter((t) => t.paid_by_user_id === m.user_id).reduce((s, t) => s + t.amount_idr, 0))}</span>
            </p>
          ))}
          <h2 className="mt-5 mb-1 text-sm font-semibold">Per kategori</h2>
          {categories.map((c) => {
            const sum = shown.filter((t) => categoryName(t.category_id) === c.name).reduce((s, t) => s + t.amount_idr, 0);
            if (!sum) return null;
            return (
              <div key={c.id} className="py-1 text-sm">
                <p className="flex justify-between"><span>{c.name}</span><span className="money">{rupiah(sum)}</span></p>
                <div className="h-1 bg-emerald-600" style={{ width: `${(sum / total) * 100}%` }} />
              </div>
            );
          })}
          <button className="btn-line mt-5" onClick={exportCsv}>Ekspor CSV</button>
        </section>
      )}

      {tab === 'Log' && (
        <ul className="panel divide-y divide-slate-200">
          {logs.length === 0 && <li className="p-4 text-sm text-slate-500">Belum ada notifikasi masuk.</li>}
          {logs.map((l) => (
            <li key={l.id} className="p-3 text-sm break-words">
              <p className="font-medium">{l.status} · {l.reason}</p>
              <p className="text-xs text-slate-500">{l.app_or_sender} · {when(l.received_at)}</p>
              {l.raw_payload.body && <p className="mt-1 text-xs text-slate-600">{l.raw_payload.body.slice(0, 200)}</p>}
            </li>
          ))}
        </ul>
      )}

      {tab === 'Atur' && <Settings userId={userId} name={nameOf(userId)} inviteCode={couple.invite_code} onReload={onReload} />}

      {editing && (
        <TxForm
          tx={editing === 'new' ? null : editing}
          coupleId={couple.id}
          userId={userId}
          members={members}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }}
        />
      )}
    </div>
  );
}
