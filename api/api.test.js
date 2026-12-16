import { describe, it, expect, vi, afterEach } from 'vitest';
import reportsHandler from './reports.js';
import intakeHandler from './intake.js';
import leadsHandler from './leads.js';
import shareHandler from './share.js';
import ogHandler from './og.js';

function responseMock() {
  return { statusCode: 200, headers: {}, body: null, setHeader(k, v) { this.headers[k] = v; }, end(v) { try { this.body = JSON.parse(v); } catch { this.body = v; } } };
}

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe('serverless API validation and persistence', () => {
  it('rejects non-POST intake requests without calling the model', async () => {
    const res = responseMock();
    await intakeHandler({ method: 'GET', headers: {} }, res);
    expect(res.statusCode).toBe(405);
    expect(res.body.error).toMatch(/Method not allowed/);
  });

  it('uses manual fallback when AI intake is not configured', async () => {
    const res = responseMock();
    await intakeHandler({ method: 'POST', headers: {}, body: { text: 'A support bot handles 10k requests.' } }, res);
    expect(res.statusCode).toBe(503);
    expect(res.body.error).toMatch(/manual workload form/);
  });

  it('rejects empty and oversized intake descriptions', async () => {
    vi.stubEnv('OPENAI_API_KEY', 'test-key');
    const empty = responseMock();
    await intakeHandler({ method: 'POST', headers: {}, body: { text: '   ' } }, empty);
    expect(empty.statusCode).toBe(400);
    const oversized = responseMock();
    await intakeHandler({ method: 'POST', headers: {}, body: { text: 'x'.repeat(4001) } }, oversized);
    expect(oversized.statusCode).toBe(413);
  });

  it('rejects oversized report payloads before storage access', async () => {
    const res = responseMock();
    await reportsHandler({ method: 'POST', headers: { 'content-length': '20000' }, body: { workloads: [] } }, res);
    expect(res.statusCode).toBe(413);
  });

  it('rejects oversized lead payloads before storage access', async () => {
    const res = responseMock();
    await leadsHandler({ method: 'POST', headers: { 'content-length': '5000' }, body: {} }, res);
    expect(res.statusCode).toBe(413);
  });

  it('rejects non-HTTP localhost report links', async () => {
    vi.stubEnv('SUPABASE_URL', 'https://db.example');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-key');
    vi.stubEnv('RESEND_API_KEY', 'test-key');
    vi.stubEnv('RESEND_FROM_EMAIL', 'Meterwise <reports@example.com>');
    const res = responseMock();
    await leadsHandler({ method: 'POST', headers: {}, body: { email: 'person@example.com', reportUrl: 'ftp://localhost/?report=123e4567-e89b-12d3-a456-426614174000' } }, res);
    expect(res.statusCode).toBe(400);
  });
  it('rejects invalid report payloads before touching storage', async () => {
    vi.stubEnv('SUPABASE_URL', 'https://db.example');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-key');
    const res = responseMock();
    await reportsHandler({ method: 'POST', body: { workloads: [] }, headers: {} }, res);
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/Invalid report payload/);
  });

  it('stores only approved workload fields and returns a report ID', async () => {
    vi.stubEnv('SUPABASE_URL', 'https://db.example');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-key');
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://redis.example');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'redis-token');
    const calls = [];
    vi.stubGlobal('fetch', vi.fn(async (url, options = {}) => {
      calls.push({ url, options });
      if (String(url).endsWith('/pipeline')) return { ok: true, json: async () => [{ result: 1 }] };
      return { ok: true, status: 201, json: async () => [] };
    }));
    const res = responseMock();
    await reportsHandler({ method: 'POST', headers: { 'x-forwarded-for': '203.0.113.10' }, body: { workloads: [{ provider: 'OpenAI', modelId: 'gpt-4o-mini', requests: 10, inputTokens: 20, outputTokens: 5, task: 'chat', quality: 'good', repeated: 0, batch: 0, email: 'private@example.com' }] } }, res);
    expect(res.statusCode).toBe(201);
    expect(res.body.id).toMatch(/^[0-9a-f-]{36}$/i);
    const saved = JSON.parse(calls[1].options.body);
    expect(saved.workloads[0]).not.toHaveProperty('email');
    expect(saved.workloads[0]).toEqual({ provider: 'OpenAI', modelId: 'gpt-4o-mini', requests: 10, inputTokens: 20, outputTokens: 5, task: 'chat', quality: 'good', repeated: 0, batch: 0, cacheHitRate: 0, routableShare: 0 });
  });

  it('rejects a lead request when external storage and email are not configured', async () => {
    const res = responseMock();
    await leadsHandler({ method: 'POST', body: { email: 'person@example.com' }, headers: {} }, res);
    expect(res.statusCode).toBe(503);
    expect(res.body.error).toMatch(/not configured/);
  });

  it('rejects external report URLs in lead submissions', async () => {
    vi.stubEnv('SUPABASE_URL', 'https://db.example');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-key');
    vi.stubEnv('RESEND_API_KEY', 'test-key');
    vi.stubEnv('RESEND_FROM_EMAIL', 'Meterwise <reports@example.com>');
    const res = responseMock();
    await leadsHandler({ method: 'POST', headers: {}, body: { email: 'person@example.com', reportUrl: 'https://attacker.example/?report=123e4567-e89b-12d3-a456-426614174000' } }, res);
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/Invalid report link/);
  });
  it('loads a share report by UUID and returns workload-only data', async () => {
    vi.stubEnv('SUPABASE_URL', 'https://db.example');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-key');
    const id = '123e4567-e89b-12d3-a456-426614174000';
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => [{ id, created_at: '2026-12-16T00:00:00.000Z', workloads: [{ provider: 'OpenAI', modelId: 'gpt-4o-mini', requests: 12, inputTokens: 20, outputTokens: 5, task: 'chat', quality: 'good', repeated: 0, batch: 0 }] }] })));
    const res = responseMock();
    await reportsHandler({ method: 'GET', query: { id }, headers: {} }, res);
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(id);
    expect(res.body.workloads).toHaveLength(1);
    expect(res.body).not.toHaveProperty('email');
    expect(res.headers['Cache-Control']).toBe('no-store');
  });

  it('renders dynamic Open Graph metadata for a sanitized report and redirects browsers', async () => {
    vi.stubEnv('SUPABASE_URL', 'https://db.example');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-key');
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => [{ workloads: [{ provider: 'OpenAI', modelId: 'gpt-5.6-terra', requests: 1200 }, { provider: 'DeepSeek', modelId: 'deepseek-flash', requests: 800 }] }] })));
    const res = responseMock();
    await shareHandler({ method: 'GET', query: { report: '123e4567-e89b-12d3-a456-426614174000' } }, res);
    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('og:title');
    expect(res.body).toContain('2 workloads');
    expect(res.body).toContain('2,000 monthly requests');
    expect(res.body).toContain('/api/og?report=');
    expect(res.body).toContain('location.replace');
  });

  it('renders a report-specific SVG Open Graph image', async () => {
    vi.stubEnv('SUPABASE_URL', 'https://db.example');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-key');
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => [{ workloads: [{ provider: 'DeepSeek', requests: 500 }] }] })));
    const res = responseMock();
    await ogHandler({ method: 'GET', query: { report: '123e4567-e89b-12d3-a456-426614174000' } }, res);
    expect(res.statusCode).toBe(200);
    expect(res.headers['Content-Type']).toContain('image/svg+xml');
    expect(res.body).toContain('500 monthly requests');
  });
  it('rejects malformed report IDs before querying the database', async () => {
    vi.stubEnv('SUPABASE_URL', 'https://db.example');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-key');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const res = responseMock();
    await reportsHandler({ method: 'GET', query: { id: 'not-a-uuid' }, headers: {} }, res);
    expect(res.statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});