import { env } from '../config/env';
import { N8N_WEBHOOK_SECRET_HEADER, buildN8nHeaders } from './n8n-headers';

describe('buildN8nHeaders', () => {
  const original = env.n8nWebhookSecret;

  afterEach(() => {
    env.n8nWebhookSecret = original;
  });

  it('includes the shared secret header when the secret is set', () => {
    env.n8nWebhookSecret = 'test-secret';

    expect(buildN8nHeaders()).toEqual({
      'Content-Type': 'application/json',
      [N8N_WEBHOOK_SECRET_HEADER]: 'test-secret',
    });
  });

  it('omits the shared secret header when the secret is empty', () => {
    env.n8nWebhookSecret = '';

    expect(buildN8nHeaders()).toEqual({ 'Content-Type': 'application/json' });
  });
});
