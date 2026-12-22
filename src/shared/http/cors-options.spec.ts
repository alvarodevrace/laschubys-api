import { Controller, Get, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { createCorsOptionsDelegate } from './cors-options';

@Controller('ping')
class PingController {
  @Get()
  ping() {
    return { ok: true };
  }
}

describe('CORS options delegate', () => {
  const allowed = 'https://app.laschubys.test';
  let app: INestApplication;

  beforeEach(async () => {
    const module = await Test.createTestingModule({ controllers: [PingController] }).compile();
    app = module.createNestApplication();
    app.enableCors(createCorsOptionsDelegate([allowed]));
    await app.init();
  });

  afterEach(async () => await app.close());

  it('reflects origin and credentials for an allowed origin', async () => {
    const res = await request(app.getHttpServer()).get('/ping').set('Origin', allowed).expect(200);
    expect(res.headers['access-control-allow-origin']).toBe(allowed);
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });

  it('sends neither allow-origin nor allow-credentials for a foreign origin', async () => {
    const res = await request(app.getHttpServer())
      .get('/ping')
      .set('Origin', 'https://evil.example')
      .expect(200);
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
    expect(res.headers['access-control-allow-credentials']).toBeUndefined();
  });

  it('serves requests without an Origin header', async () => {
    const res = await request(app.getHttpServer()).get('/ping').expect(200);
    expect(res.body).toEqual({ ok: true });
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
    expect(res.headers['access-control-allow-credentials']).toBeUndefined();
  });

  it('answers preflight from an allowed origin with 204 and CORS headers', async () => {
    const res = await request(app.getHttpServer())
      .options('/ping')
      .set('Origin', allowed)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'Content-Type,X-CSRF-Token')
      .expect(204);
    expect(res.headers['access-control-allow-origin']).toBe(allowed);
    expect(res.headers['access-control-allow-credentials']).toBe('true');
    expect(res.headers['access-control-allow-methods']).toBe('GET,POST,PUT,DELETE,OPTIONS');
    expect(res.headers['access-control-allow-headers']).toBe(
      'Content-Type,Authorization,X-CSRF-Token',
    );
  });
});
