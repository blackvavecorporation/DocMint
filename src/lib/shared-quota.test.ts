import { afterEach, expect, it, vi } from 'vitest';
import { checkRateLimit } from './rate-limit';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it('applies the shared quota without transmitting the raw account identifier', async () => {
  vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://quota.example.invalid');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'test-only');
  const fetcher = vi.fn().mockResolvedValueOnce(Response.json({result:1}))
    .mockResolvedValueOnce(Response.json({result:2})).mockRejectedValueOnce(new Error('offline'));
  vi.stubGlobal('fetch',fetcher);
  const run = () => checkRateLimit('login:example@example.invalid',1,60000);
  expect(await run()).toBe(true);
  expect(await run()).toBe(false);
  expect(await run()).toBe(false);
  const command = JSON.parse(fetcher.mock.calls[0][1].body);
  expect(command[3]).toMatch(/^docmint:limit:[a-f0-9]{64}$/);
  expect(command[4]).toBe(60000);
});

it('fails closed for partial configuration', async () => {
  vi.stubEnv('UPSTASH_REDIS_REST_URL','https://quota.example.invalid');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN','');
  expect(await checkRateLimit('test',1,500)).toBe(false);
});
