import { APPS } from '../../../src/utils/webhookParser';
import { type Env, ingest } from '../../_lib/pipeline';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const key = request.headers.get('X-Webhook-Secret');
  if (!key) return Response.json({ status: 'unauthorized' }, { status: 401 });

  // Badan teks polos (baris 1 judul) agar tanda kutip di notifikasi tidak merusak JSON MacroDroid.
  const app = new URL(request.url).searchParams.get('app') ?? '';
  const [title, ...rest] = (await request.text()).split('\n');
  // Notifikasi aplikasi lain tidak boleh tersimpan sama sekali.
  if (!Object.hasOwn(APPS, app)) return Response.json({ status: 'app_not_allowed' }, { status: 403 });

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
