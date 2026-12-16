import { createHash, randomUUID } from 'node:crypto';

function reply(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function rateLimit(req) {
  const { UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN } = process.env;
  if (!UPSTASH_REDIS_REST_URL || !UPSTASH_REDIS_REST_TOKEN) throw new Error('Rate limiter is not configured.');
  const ip = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  const hash = createHash('sha256').update(ip).digest('hex');
  const key = 'meterwise:reports:' + new Date().toISOString().slice(0, 10) + ':' + hash;
  const response = await fetch(UPSTASH_REDIS_REST_URL + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + UPSTASH_REDIS_REST_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify([['INCR', key], ['EXPIRE', key, 172800]])
  });
  if (!response.ok) throw new Error('Rate limiter unavailable.');
  const result = await response.json();
  return Number(result?.[0]?.result || 0);
}
function bodyWithinLimit(req, maxBytes) {
  const declared = Number(req.headers?.['content-length'] || 0);
  if (Number.isFinite(declared) && declared > maxBytes) return false;
  try { return Buffer.byteLength(typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? {}), 'utf8') <= maxBytes; }
  catch { return false; }
}

function config() {
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) throw new Error('Report storage is not configured.');
  return { base: SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/meterwise_reports', key: SUPABASE_SERVICE_ROLE_KEY };
}

function sanitizeWorkloads(value) {
  return value.map(w => ({
    provider: w.provider,
    modelId: w.modelId,
    requests: w.requests,
    inputTokens: w.inputTokens,
    outputTokens: w.outputTokens,
    task: w.task,
    quality: w.quality,
    repeated: w.repeated,
    batch: w.batch,
    cacheHitRate: w.cacheHitRate ?? 0,
    routableShare: w.routableShare ?? 0
  }));
}

function validWorkloads(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > 10) return false;
  const tasks = ['chat','classification','summarisation','code','rag','agentic'];
  const qualities = ['frontier','good','cheapest'];
  return value.every(w => w && typeof w === 'object' &&
    typeof w.provider === 'string' && w.provider.length <= 80 &&
    typeof w.modelId === 'string' && w.modelId.length <= 120 &&
    Number.isFinite(w.requests) && w.requests >= 0 && w.requests <= 1e9 &&
    Number.isFinite(w.inputTokens) && w.inputTokens >= 0 && w.inputTokens <= 2e6 &&
    Number.isFinite(w.outputTokens) && w.outputTokens >= 0 && w.outputTokens <= 2e6 &&
    tasks.includes(w.task) && qualities.includes(w.quality) &&
    Number.isFinite(w.repeated) && w.repeated >= 0 && w.repeated <= 1 &&
    Number.isFinite(w.batch) && w.batch >= 0 && w.batch <= 1 &&
    (w.cacheHitRate === undefined || (Number.isFinite(w.cacheHitRate) && w.cacheHitRate >= 0 && w.cacheHitRate <= 1)) &&
    (w.routableShare === undefined || (Number.isFinite(w.routableShare) && w.routableShare >= 0 && w.routableShare <= 1)));
}

export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'GET') return reply(res, 405, { error: 'Method not allowed.' });
  if (req.method === 'POST' && !bodyWithinLimit(req, 16_000)) return reply(res, 413, { error: 'Report payload is too large.' });
  let db;
  try { db = config(); } catch { return reply(res, 503, { error: 'Report sharing is not configured.' }); }
  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? (() => { try { return JSON.parse(req.body); } catch { return null; } })() : req.body;
    if (!body || !validWorkloads(body.workloads)) return reply(res, 400, { error: 'Invalid report payload.' });
    try {
      const count = await rateLimit(req);
      if (count > 20) return reply(res, 429, { error: 'Daily report creation limit reached.' });
    } catch { return reply(res, 503, { error: 'Report sharing is temporarily unavailable.' }); }
    const id = randomUUID();
    const row = { id, workloads: sanitizeWorkloads(body.workloads), created_at: new Date().toISOString() };
    try {
      const saved = await fetch(db.base, { method: 'POST', headers: { apikey: db.key, Authorization: 'Bearer ' + db.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) });
      if (!saved.ok) return reply(res, 502, { error: 'Could not save this report.' });
      return reply(res, 201, { id });
    } catch { return reply(res, 502, { error: 'Could not save this report.' }); }
  }
  if (req.method === 'GET') {
    const id = String(req.query?.id || '');
    if (!/^[0-9a-f-]{36}$/i.test(id)) return reply(res, 400, { error: 'Invalid report ID.' });
    try {
      const url = db.base + '?select=id,workloads,created_at&id=eq.' + encodeURIComponent(id) + '&limit=1';
      const found = await fetch(url, { headers: { apikey: db.key, Authorization: 'Bearer ' + db.key } });
      if (!found.ok) return reply(res, 502, { error: 'Could not load this report.' });
      const rows = await found.json();
      if (!rows.length) return reply(res, 404, { error: 'Report not found.' });
      return reply(res, 200, { id: rows[0].id, workloads: rows[0].workloads, createdAt: rows[0].created_at });
    } catch { return reply(res, 502, { error: 'Could not load this report.' }); }
  }
  return reply(res, 405, { error: 'Method not allowed.' });
}