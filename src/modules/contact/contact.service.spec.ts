import { ContactService } from './contact.service';
import { env } from '../../shared/config/env';
import { N8N_WEBHOOK_SECRET_HEADER } from '../../shared/n8n/n8n-headers';
import type { SupabaseService } from '../supabase/supabase.service';

describe('ContactService n8n notification', () => {
  const originalUrl = env.n8nWebhookUrl;
  const originalSecret = env.n8nWebhookSecret;
  let fetchMock: jest.Mock;
  let service: ContactService;

  const dto = { name: 'Ana', email: 'ana@example.com', message: 'hola' };

  beforeEach(() => {
    const supabase = {
      admin: {
        from: () => ({
          insert: () => ({
            select: () => ({
              single: () => Promise.resolve({ data: { id: 'contact-1' }, error: null }),
            }),
          }),
        }),
      },
    } as unknown as SupabaseService;
    service = new ContactService(supabase);

    env.n8nWebhookUrl = 'https://n8n.example.com/webhook/contact';
    fetchMock = jest.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  afterEach(() => {
    env.n8nWebhookUrl = originalUrl;
    env.n8nWebhookSecret = originalSecret;
    jest.restoreAllMocks();
  });

  async function headersSent(): Promise<Record<string, string>> {
    await service.create(dto);
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    return fetchMock.mock.calls[0][1].headers;
  }

  it('sends the shared secret header when the secret is set', async () => {
    env.n8nWebhookSecret = 'test-secret';

    const headers = await headersSent();

    expect(headers[N8N_WEBHOOK_SECRET_HEADER]).toBe('test-secret');
    expect(headers['Content-Type']).toBe('application/json');
  });

  it('omits the shared secret header when the secret is empty', async () => {
    env.n8nWebhookSecret = '';

    const headers = await headersSent();

    expect(headers).not.toHaveProperty(N8N_WEBHOOK_SECRET_HEADER);
    expect(headers['Content-Type']).toBe('application/json');
  });
});
