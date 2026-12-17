import { useState } from 'react';
import type { Member } from '../App';
import { supabase } from '../lib/supabase';
import type { Scheme, Tx } from '../utils/financeEngine';
import type { Category } from './Home';

type Props = {
  tx: Tx | null;
  coupleId: string;
  userId: string;
  members: Member[];
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
};

export default function TxForm({ tx, coupleId, userId, members, categories, onClose, onSaved }: Props) {
  const [title, setTitle] = useState(tx?.title ?? '');
  const [amount, setAmount] = useState(tx ? String(tx.amount_idr) : '');
  const [categoryId, setCategoryId] = useState(tx?.category_id ?? '');
  const [paidBy, setPaidBy] = useState(tx?.paid_by_user_id ?? userId);
  const [scheme, setScheme] = useState<Scheme>(tx?.split_scheme ?? 'equal_50_50');
  const [ratio, setRatio] = useState(tx?.ratio_partner_a ?? 50);
  const [error, setError] = useState('');

  const nameA = members.find((m) => m.role === 'partner_a')?.users.display_name;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const value = Number(amount);
    if (!value) return setError('Nominal harus lebih dari 0.');
    const row = {
      title: title.trim(),
      amount_idr: value,
      category_id: categoryId || null,
      paid_by_user_id: paidBy,
      split_scheme: scheme,
      ratio_partner_a: ratio,
    };
    const result = tx
      ? await supabase.from('transactions').update(row).eq('id', tx.id)
      : await supabase.from('transactions').insert({ ...row, couple_id: coupleId, merchant: row.title, is_verified: true });
    if (result.error) return setError(result.error.message);
    onSaved();
  }

  async function remove() {
    if (!tx || !confirm('Hapus transaksi ini?')) return;
    const result = await supabase.from('transactions').delete().eq('id', tx.id);
    if (result.error) return setError(result.error.message);
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-10 flex items-end justify-center bg-slate-900/40 sm:items-center">
      <form onSubmit={submit} className="grid max-h-[90dvh] w-full max-w-md gap-3 overflow-y-auto rounded-t-lg bg-white p-4 sm:rounded-lg">
        <h2 className="font-semibold">{tx ? 'Ubah transaksi' : 'Catat transaksi'}</h2>
        <input className="field money" inputMode="numeric" placeholder="Nominal (Rp)" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} />
        <input className="field" required placeholder="Makan siang Warung Bu Sri" value={title} onChange={(e) => setTitle(e.target.value)} />
        <select className="field" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">Pilih kategori</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <label className="text-sm text-slate-600">
          Dibayar oleh
          <select className="field" value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
            {members.map((m) => <option key={m.user_id} value={m.user_id}>{m.users.display_name}</option>)}
          </select>
        </label>
        <label className="text-sm text-slate-600">
          Pembagian
          <select className="field" value={scheme} onChange={(e) => setScheme(e.target.value as Scheme)}>
            <option value="equal_50_50">Bagi rata 50:50</option>
            <option value="custom_ratio">Rasio sendiri</option>
            <option value="full_payer">Pribadi (ditanggung pembayar)</option>
            <option value="talangan">Talangan (diganti pasangan 100%)</option>
          </select>
        </label>
        {scheme === 'custom_ratio' && (
          <label className="text-sm text-slate-600">
            {nameA} {ratio}% · pasangan {100 - ratio}%
            <input className="h-11 w-full accent-emerald-600" type="range" min={0} max={100} step={5} value={ratio} onChange={(e) => setRatio(Number(e.target.value))} />
          </label>
        )}
        <p className="text-sm text-red-700">{error}</p>
        <div className="flex gap-2">
          <button className="btn-main flex-1">Simpan</button>
          <button type="button" className="btn-line" onClick={onClose}>Batal</button>
          {tx && <button type="button" className="btn text-red-700" onClick={remove}>Hapus</button>}
        </div>
      </form>
    </div>
  );
}
