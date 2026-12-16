import { randomUUID } from 'node:crypto';

function reply(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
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
    batch: w.batch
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
    Number.isFinite(w.batch) && w.batch >= 0 && w.batch <= 1);
}

export default async function handler(req, res) {
  let db;
  try { db = config(); } catch { return reply(res, 503, { error: 'Report sharing is not configured.' }); }
  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? (() => { try { return JSON.parse(req.body); } catch { return null; } })() : req.body;
    if (!body || !validWorkloads(body.workloads)) return reply(res, 400, { error: 'Invalid report payload.' });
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