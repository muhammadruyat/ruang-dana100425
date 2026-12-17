import { createClient } from '@supabase/supabase-js';
import { parsePayment } from '../../src/utils/webhookParser';

export type Env = { SUPABASE_URL: string; SUPABASE_SERVICE_ROLE_KEY: string };

type Incoming = {
  key: string;
  source: 'macrodroid_notif' | 'email_webhook';
  app: string;
  title: string;
  body: string;
  occurredAt: string;
};

const sha256 = async (s: string) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

export async function ingest(env: Env, input: Incoming) {
  const db = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

  const owner = await db.from('ingest_keys').select('user_id').eq('key_hash', await sha256(input.key)).maybeSingle();
  if (owner.error) throw owner.error;
  if (!owner.data) return { code: 401, status: 'unauthorized' };
  const userId = owner.data.user_id as string;

  const member = await db.from('couple_members').select('couple_id').eq('user_id', userId).single();
  if (member.error) throw member.error;

  const parsed = parsePayment(input.title, input.body);
  const log = {
    couple_id: member.data.couple_id,
    triggered_by_user_id: userId,
    source: input.source,
    app_or_sender: input.app,
    reason: parsed.reason,
  };

  if (parsed.status !== 'accepted') {
    const raw = parsed.status === 'filtered_privacy' ? {} : { title: input.title, body: input.body };
    const saved = await db.from('webhook_logs').insert({ ...log, status: parsed.status, raw_payload: raw });
    if (saved.error) throw saved.error;
    return { code: 200, status: parsed.status };
  }

  const hash = await sha256(`${input.app}|${input.title}|${input.body}|${input.occurredAt.slice(0, 16)}`);
  const result = await db
    .rpc('ingest_transaction', {
      p_user: userId,
      p_source: input.source,
      p_app: input.app,
      p_amount: parsed.amount,
      p_merchant: parsed.merchant,
      p_category_slug: parsed.category,
      p_hash: hash,
      p_preview: `${input.title}: ${input.body}`.slice(0, 300),
      p_occurred: input.occurredAt,
    })
    .single<{ status: string; transaction_id: string }>();
  if (result.error) throw result.error;

  const saved = await db.from('webhook_logs').insert({
    ...log,
    status: result.data.status,
    reason: result.data.status === 'accepted' ? 'Tercatat.' : 'Duplikat, sudah tercatat.',
    raw_payload: { title: input.title, body: input.body },
    dedupe_hash: hash,
    parsed_amount_idr: parsed.amount,
    parsed_merchant: parsed.merchant,
    linked_transaction_id: result.data.transaction_id,
  });
  if (saved.error) throw saved.error;
  return { code: 200, status: result.data.status };
}
