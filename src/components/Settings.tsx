import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Settings({ userId, name, inviteCode, onReload }: { userId: string; name: string; inviteCode: string; onReload: () => void }) {
  const [displayName, setDisplayName] = useState(name);
  const [key, setKey] = useState('');
  const [message, setMessage] = useState('');

  return (
    <div className="grid gap-4">
      <form
        className="panel grid gap-3 p-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const { error } = await supabase.from('users').update({ display_name: displayName.trim() }).eq('id', userId);
          setMessage(error ? error.message : 'Nama tersimpan.');
          onReload();
        }}
      >
        <label className="text-sm">Nama tampilan<input className="field" required value={displayName} onChange={(e) => setDisplayName(e.target.value)} /></label>
        <button className="btn-line">Simpan nama</button>
        <p className="text-sm text-slate-600">{message}</p>
      </form>
      <section className="panel grid gap-3 p-4 text-sm">
        <p>Kode undangan: <b className="money">{inviteCode}</b></p>
        <button
          className="btn-line"
          onClick={async () => {
            if (!confirm('Kunci lama (jika ada) akan mati. Lanjutkan?')) return;
            const { data, error } = await supabase.rpc('create_ingest_key');
            if (error) return setMessage(error.message);
            setKey(data);
          }}
        >
          Buat kunci otomasi
        </button>
        {key && (
          <div className="break-all">
            <p className="text-slate-600">Simpan sekarang, hanya tampil sekali.</p>
            <p className="mt-2">Header MacroDroid <code>X-Webhook-Secret</code>:</p>
            <p className="money">{key}</p>
            <p className="mt-2">Alamat tujuan forward Gmail:</p>
            <p className="money">catat+{key}@nadasaurus.my.id</p>
          </div>
        )}
      </section>
      <button className="btn-line" onClick={() => supabase.auth.signOut()}>Keluar</button>
    </div>
  );
}
