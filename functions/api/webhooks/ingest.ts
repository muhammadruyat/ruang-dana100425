import { appFromText, appPackage } from '../../../src/utils/webhookParser';
import { type Env, ingest } from '../../_lib/pipeline';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const key = request.headers.get('X-Webhook-Secret');
  if (!key) return Response.json({ status: 'unauthorized' }, { status: 401 });

  // Badan teks polos (baris 1 judul) agar tanda kutip di notifikasi tidak merusak JSON MacroDroid.
  const sent = new URL(request.url).searchParams.get('app') ?? request.headers.get('X-App') ?? '';
  const [title, ...rest] = (await request.text()).split('\n');
  // Notifikasi aplikasi lain tidak boleh tersimpan sama sekali.
  // Magic text yang gagal terisi (kosong atau masih "{...}") tidak bisa diverifikasi; pembatasan
  // aplikasinya lalu bergantung pada trigger makro. Nama yang terisi tapi asing tetap ditolak.
  const unresolved = !sent.trim() || /^[{\[].*[}\]]$/.test(sent.trim());
  const app = unresolved ? (appFromText(`${title}\n${rest.join('\n')}`) ?? 'tidak-diketahui') : appPackage(sent);
  if (!app) return Response.json({ status: 'app_not_allowed', received: sent.slice(0, 60) }, { status: 403 });

  const result = await ingest(env, {
    key,
    source: 'macrodroid_notif',
    app,
    title: title.slice(0, 200),
    body: rest.join('\n').slice(0, 1000),
    occurredAt: new Date().toISOString(),
  });
  return Response.json({ status: result.status }, { status: result.code });
};
