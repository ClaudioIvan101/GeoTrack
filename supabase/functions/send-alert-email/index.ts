import { createClient } from 'npm:@supabase/supabase-js@2';

type AlertRecord = {
  id: string | number;
  tenant_id?: string | null;
  estancia_id?: string | number | null;
  animal_caravana?: string | null;
  dispositivo_codigo?: string | null;
  potrero_nombre?: string | null;
  tipo?: string | null;
  severidad?: string | null;
  estado?: string | null;
  titulo?: string | null;
  mensaje?: string | null;
  created_at?: string | null;
  metadata?: Record<string, unknown> | null;
};

type WebhookPayload = {
  type?: string;
  table?: string;
  record?: AlertRecord;
  old_record?: AlertRecord;
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-alert-email-secret',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function env(name: string, fallback = '') {
  return Deno.env.get(name) ?? fallback;
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function normalizeEmails(value: string, max: number) {
  return value
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    .filter((email, index, all) => all.indexOf(email) === index)
    .slice(0, max);
}

function alertFromPayload(payload: WebhookPayload | AlertRecord): AlertRecord | null {
  if ('record' in payload && payload.record) return payload.record;
  if ('id' in payload && (typeof payload.id === 'string' || typeof payload.id === 'number')) return payload as AlertRecord;
  return null;
}

function subjectFor(alerta: AlertRecord) {
  const severidad = (alerta.severidad ?? 'critica').toUpperCase();
  return `[Y-Alerta] ${severidad}: ${alerta.titulo ?? 'Nueva alerta'}`;
}

function textFor(alerta: AlertRecord, estanciaName: string) {
  return [
    alerta.titulo ?? 'Nueva alerta',
    '',
    alerta.mensaje ?? 'Se genero una alerta en Y-Alerta.',
    '',
    `Estancia: ${estanciaName}`,
    `Animal: ${alerta.animal_caravana ?? 'No informado'}`,
    `Dispositivo: ${alerta.dispositivo_codigo ?? 'No informado'}`,
    `Potrero: ${alerta.potrero_nombre ?? 'No informado'}`,
    `Tipo: ${alerta.tipo ?? 'No informado'}`,
    `Severidad: ${alerta.severidad ?? 'No informado'}`,
    `Fecha: ${alerta.created_at ?? new Date().toISOString()}`,
    '',
    'Este correo fue generado automaticamente por Y-Alerta.',
  ].join('\n');
}

function htmlFor(alerta: AlertRecord, estanciaName: string) {
  const rows = [
    ['Estancia', estanciaName],
    ['Animal', alerta.animal_caravana ?? 'No informado'],
    ['Dispositivo', alerta.dispositivo_codigo ?? 'No informado'],
    ['Potrero', alerta.potrero_nombre ?? 'No informado'],
    ['Tipo', alerta.tipo ?? 'No informado'],
    ['Severidad', alerta.severidad ?? 'No informado'],
    ['Fecha', alerta.created_at ?? new Date().toISOString()],
  ];

  return `
    <div style="font-family:Arial,sans-serif;color:#101612;line-height:1.45">
      <h1 style="font-size:20px;margin:0 0 12px">${escapeHtml(alerta.titulo ?? 'Nueva alerta')}</h1>
      <p style="margin:0 0 16px">${escapeHtml(alerta.mensaje ?? 'Se genero una alerta en Y-Alerta.')}</p>
      <table style="border-collapse:collapse;width:100%;max-width:520px">
        ${rows.map(([label, value]) => `
          <tr>
            <td style="padding:6px 12px 6px 0;font-weight:700">${escapeHtml(label)}</td>
            <td style="padding:6px 0">${escapeHtml(value)}</td>
          </tr>
        `).join('')}
      </table>
      <p style="margin-top:18px;color:#526055;font-size:12px">Este correo fue generado automaticamente por Y-Alerta.</p>
    </div>
  `;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const webhookSecret = env('ALERT_EMAIL_WEBHOOK_SECRET');
  if (webhookSecret && req.headers.get('x-alert-email-secret') !== webhookSecret) {
    return json({ error: 'Unauthorized webhook' }, 401);
  }

  const resendApiKey = env('RESEND_API_KEY');
  const from = env('ALERT_EMAIL_FROM');
  const supabaseUrl = env('SUPABASE_URL');
  const supabaseServiceRoleKey = env('SERVICE_ROLE_KEY') || env('SUPABASE_SERVICE_ROLE_KEY');
  const dailyLimit = Math.max(0, Number.parseInt(env('ALERT_EMAIL_DAILY_LIMIT', '1'), 10) || 0);
  const maxRecipients = Math.max(1, Number.parseInt(env('ALERT_EMAIL_MAX_RECIPIENTS', '1'), 10) || 1);

  if (!resendApiKey) return json({ error: 'Missing RESEND_API_KEY' }, 500);
  if (!from) return json({ error: 'Missing ALERT_EMAIL_FROM' }, 500);
  if (!supabaseUrl || !supabaseServiceRoleKey) return json({ error: 'Missing Supabase service credentials' }, 500);

  const payload = await req.json() as WebhookPayload | AlertRecord;
  const alerta = alertFromPayload(payload);
  if (!alerta?.id) return json({ error: 'Missing alert record' }, 400);
  const alertId = String(alerta.id);
  if (alerta.estado && alerta.estado !== 'abierta') {
    return json({ ok: true, skipped: 'alert_not_open' });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: { persistSession: false },
  });

  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);

  const { count: sentToday } = await supabase
    .from('alert_email_logs')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'sent')
    .gte('sent_at', since.toISOString());

  if ((sentToday ?? 0) >= dailyLimit) {
    await supabase.from('alert_email_logs').upsert({
      tenant_id: alerta.tenant_id,
      alert_id: alertId,
      recipient_email: 'daily-limit',
      status: 'skipped_daily_limit',
      error: `Daily limit reached: ${dailyLimit}`,
    }, { onConflict: 'alert_id,recipient_email' });

    return json({ ok: true, skipped: 'daily_limit', limit: dailyLimit });
  }

  const overrideRecipients = normalizeEmails(env('ALERT_EMAIL_TO_OVERRIDE'), maxRecipients);
  let recipients = overrideRecipients;

  if (recipients.length === 0 && alerta.tenant_id && alerta.estancia_id) {
    const { data: assignments, error: assignmentsError } = await supabase
      .from('estancia_accounts')
      .select('account_id, role')
      .eq('tenant_id', alerta.tenant_id)
      .eq('estancia_id', String(alerta.estancia_id));

    if (assignmentsError) return json({ error: assignmentsError.message }, 500);

    const accountIds = (assignments ?? [])
      .filter((assignment) => ['dueno', 'superadmin', 'admin'].includes(assignment.role ?? ''))
      .map((assignment) => assignment.account_id)
      .filter(Boolean);

    if (accountIds.length > 0) {
      const { data: accounts, error: accountsError } = await supabase
        .from('accounts')
        .select('email, estado, role')
        .eq('tenant_id', alerta.tenant_id)
        .in('id', accountIds);

      if (accountsError) return json({ error: accountsError.message }, 500);

      recipients = (accounts ?? [])
      .filter((account) => account?.estado === 'activo')
      .filter((account) => ['dueno', 'superadmin'].includes(account?.role ?? ''))
      .map((account) => account.email as string)
      .filter(Boolean);

      recipients = normalizeEmails(recipients.join(','), maxRecipients);
    }
  }

  if (recipients.length === 0) {
    await supabase.from('alert_email_logs').upsert({
      tenant_id: alerta.tenant_id,
      alert_id: alertId,
      recipient_email: 'no-recipient',
      status: 'skipped_no_recipient',
      error: 'No active recipient was found.',
    }, { onConflict: 'alert_id,recipient_email' });

    return json({ ok: true, skipped: 'no_recipient' });
  }

  const recipient = recipients[0];
  const { data: previousLog } = await supabase
    .from('alert_email_logs')
    .select('id,status,provider_message_id')
    .eq('alert_id', alertId)
    .eq('recipient_email', recipient)
    .maybeSingle();

  if (previousLog?.status === 'sent') {
    return json({ ok: true, skipped: 'already_sent', provider_message_id: previousLog.provider_message_id });
  }

  const { data: estancia } = alerta.estancia_id
    ? await supabase.from('estancias').select('nombre').eq('id', alerta.estancia_id).maybeSingle()
    : { data: null };

  const estanciaName = estancia?.nombre ?? 'Estancia sin nombre';

  await supabase.from('alert_email_logs').upsert({
    tenant_id: alerta.tenant_id,
    alert_id: alertId,
    recipient_email: recipient,
    status: 'pending',
  }, { onConflict: 'alert_id,recipient_email' });

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `y-alerta-${alertId}-${recipient}`,
    },
    body: JSON.stringify({
      from,
      to: [recipient],
      subject: subjectFor(alerta),
      html: htmlFor(alerta, estanciaName),
      text: textFor(alerta, estanciaName),
      tags: [
        { name: 'source', value: 'y_alerta' },
        { name: 'alert_id', value: alertId },
      ],
    }),
  });

  const resendBody = await response.json().catch(() => null);

  if (!response.ok) {
    await supabase.from('alert_email_logs').upsert({
      tenant_id: alerta.tenant_id,
      alert_id: alertId,
      recipient_email: recipient,
      status: 'failed',
      error: JSON.stringify(resendBody),
    }, { onConflict: 'alert_id,recipient_email' });

    return json({ error: 'Resend failed', details: resendBody }, 502);
  }

  await supabase.from('alert_email_logs').upsert({
    tenant_id: alerta.tenant_id,
    alert_id: alertId,
    recipient_email: recipient,
    status: 'sent',
    provider_message_id: resendBody?.id ?? null,
    error: null,
    sent_at: new Date().toISOString(),
  }, { onConflict: 'alert_id,recipient_email' });

  return json({ ok: true, recipient, provider_message_id: resendBody?.id ?? null });
});
