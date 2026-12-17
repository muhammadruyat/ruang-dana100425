import PostalMime from 'postal-mime';
import { type Env, ingest } from '../functions/_lib/pipeline';
import { isAllowedSender } from '../src/utils/webhookParser';

export default {
  async email(message: ForwardableEmailMessage, env: Env & { ADMIN_EMAIL: string }) {
    const mail = await PostalMime.parse(message.raw);
    const sender = mail.from?.address ?? '';

    // Gmail meminta konfirmasi sebelum mau meneruskan ke alamat baru.
    if (sender === 'forwarding-noreply@google.com') return message.forward(env.ADMIN_EMAIL);

    const key = message.to.match(/\+([0-9a-f]{32})@/i)?.[1];
    if (!key || !isAllowedSender(sender)) return message.setReject('Tidak diterima');

    const body = mail.text ?? (mail.html ?? '').replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ');
    const date = new Date(mail.date ?? Date.now());
    const result = await ingest(env, {
      key: key.toLowerCase(),
      source: 'email_webhook',
      app: sender,
      title: mail.subject ?? '',
      body: body.replace(/[ \t]+/g, ' ').slice(0, 2000),
      occurredAt: (Number.isNaN(date.getTime()) ? new Date() : date).toISOString(),
    });
    if (result.code === 401) message.setReject('Tidak diterima');
  },
};
