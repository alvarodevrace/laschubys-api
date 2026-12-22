import { env } from '../config/env';

export const N8N_WEBHOOK_SECRET_HEADER = 'X-Webhook-Secret';

export function buildN8nHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (env.n8nWebhookSecret) {
    headers[N8N_WEBHOOK_SECRET_HEADER] = env.n8nWebhookSecret;
  }
  return headers;
}
