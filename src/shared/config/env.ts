function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

const nodeEnv = process.env['NODE_ENV'] ?? 'development';

export const env = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  port: Number(process.env['PORT'] ?? 3000),
  allowedOrigins: (process.env['ALLOWED_ORIGINS'] ?? 'http://localhost:4321')
    .split(',')
    .map((o) => o.trim())
    .map((o) => o.replace(/\/+$/, ''))
    .filter(Boolean),
  supabaseUrl: required('SUPABASE_URL'),
  supabaseServiceRoleKey: required('SUPABASE_SERVICE_ROLE_KEY'),
  supabaseAnonKey: required('SUPABASE_ANON_KEY'),
  sentryDsn: process.env['SENTRY_DSN'] ?? '',
  n8nWebhookUrl: process.env['N8N_WEBHOOK_URL'] ?? '',
  n8nWebhookSecret: process.env['N8N_WEBHOOK_SECRET'] ?? '',
  adminEmail: process.env['ADMIN_EMAIL'] ?? 'adminchuby@laschubys.com',
  // Admin auth (required): values live in Dokploy env + Bitwarden
  // (`bitwarden:global/admin-auth-secrets`). Never hardcode fallbacks here —
  // this repo is public.
  adminPasswordHash: required('ADMIN_PASSWORD_HASH'),
  adminAuthSecret: required('ADMIN_AUTH_SECRET'),
  adminUserId: process.env['ADMIN_USER_ID'] ?? '00000000-0000-0000-0000-000000000001',
};
