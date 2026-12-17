import { useState } from 'react';
import { supabase } from '../lib/supabase';

export function Login() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const redirectTo = window.location.origin;

  return (
    <main className="mx-auto max-w-sm px-4 py-16">
      <h1 className="text-2xl font-semibold">Ruang Dana</h1>
      <p className="mt-1 mb-8 text-slate-600">Kas berdua, tercatat jelas.</p>
      <button className="btn-line w-full" onClick={() => supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })}>
        Masuk dengan Google
      </button>
      <form
        className="mt-6 grid gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } });
          setMessage(error ? error.message : 'Tautan masuk sudah dikirim ke email.');
        }}
      >
        <input className="field" type="email" required placeholder="nama@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="btn-main">Kirim tautan masuk</button>
      </form>
      <p className="mt-3 text-sm text-slate-600">{message}</p>
    </main>
  );
}

export function Onboarding({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  async function call(fn: string, args: object) {
    const result = await supabase.rpc(fn, args);
    if (result.error) return setError(result.error.code === '23505' ? 'Ruang itu sudah berisi dua orang.' : result.error.message);
    onDone();
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-12">
      <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); call('create_couple', { p_name: name }); }}>
        <h2 className="font-semibold">Buat ruang baru</h2>
        <input className="field" required placeholder="Kas Rani & Bagas" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn-main">Buat ruang</button>
      </form>
      <form className="mt-10 grid gap-3 border-t border-slate-200 pt-8" onSubmit={(e) => { e.preventDefault(); call('join_couple', { p_code: code }); }}>
        <h2 className="font-semibold">Gabung pakai kode pasangan</h2>
        <input className="field money uppercase" required maxLength={10} placeholder="Kode 10 karakter" value={code} onChange={(e) => setCode(e.target.value)} />
        <button className="btn-line">Gabung</button>
      </form>
      <p className="mt-3 text-sm text-red-700">{error}</p>
      <button className="btn mt-6 px-0 text-slate-600" onClick={() => supabase.auth.signOut()}>Keluar</button>
    </main>
  );
}
