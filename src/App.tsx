import type { Session } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { Login, Onboarding } from './components/Entry';
import Home from './components/Home';
import { supabase } from './lib/supabase';

export type Couple = { id: string; workspace_name: string; invite_code: string };
export type Member = { user_id: string; role: 'partner_a' | 'partner_b'; users: { display_name: string } };

export default function App() {
  const [session, setSession] = useState<Session | null>();
  const [space, setSpace] = useState<{ couple: Couple; members: Member[] } | null>();
  const [error, setError] = useState('');
  const userId = session?.user.id;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  async function loadSpace() {
    const couple = await supabase.from('couples').select('*').maybeSingle();
    if (couple.error) return setError(couple.error.message);
    if (!couple.data) return setSpace(null);
    const members = await supabase.from('couple_members').select('user_id, role, users(display_name)');
    if (members.error) return setError(members.error.message);
    setSpace({ couple: couple.data, members: members.data as unknown as Member[] });
  }

  useEffect(() => {
    setSpace(undefined);
    if (userId) loadSpace();
  }, [userId]);

  if (error) return <p className="p-6 text-red-700">{error}</p>;
  if (session === undefined) return <p className="p-6 text-slate-500">Memuat…</p>;
  if (!session) return <Login />;
  if (space === undefined) return <p className="p-6 text-slate-500">Memuat…</p>;
  if (space === null) return <Onboarding onDone={loadSpace} />;
  return <Home userId={session.user.id} couple={space.couple} members={space.members} onReload={loadSpace} />;
}
