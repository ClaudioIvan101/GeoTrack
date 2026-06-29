# send-alert-email

Edge Function para enviar emails automaticos de alertas con Resend.

## Secrets necesarios

No pegues estos valores en el frontend.

```bash
supabase secrets set RESEND_API_KEY="re_xxx"
supabase secrets set ALERT_EMAIL_FROM="Y-Alerta <alertas@aquarian.com>"
supabase secrets set ALERT_EMAIL_TO_OVERRIDE="tu-email@dominio.com"
supabase secrets set ALERT_EMAIL_DAILY_LIMIT="1"
supabase secrets set ALERT_EMAIL_MAX_RECIPIENTS="1"
supabase secrets set ALERT_EMAIL_WEBHOOK_SECRET="un-texto-largo-random"
supabase secrets set SERVICE_ROLE_KEY="tu-secret-key-de-supabase"
```

Para pruebas conviene mantener `ALERT_EMAIL_TO_OVERRIDE` apuntando a tu email, asi no le llega nada a clientes reales.

## Deploy

```bash
supabase functions deploy send-alert-email --no-verify-jwt
```

## Webhook en Supabase

Crear un Database Webhook:

- Tabla: `public.alertas`
- Evento: `INSERT`
- Metodo: `POST`
- URL: `https://TU_PROJECT_REF.functions.supabase.co/send-alert-email`
- Header: `x-alert-email-secret: un-texto-largo-random`

La funcion usa `alert_email_logs` para no reenviar la misma alerta al mismo destinatario y para respetar `ALERT_EMAIL_DAILY_LIMIT`.
