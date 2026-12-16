import { createHash } from 'node:crypto';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_SPEND = ['under-50','50-250','250-1000','1000-5000','5000-20000','over-20000','unknown'];
const ALLOWED_ROLES = ['founder','engineering','product','finance','other'];

function reply(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function increment(key) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Rate limiter is not configured.');
  const response = await fetch(url + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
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

export default async function handler(req, res) {
  if (req.method !== 'POST') return reply(res, 405, { error: 'Method not allowed.' });
  if (!bodyWithinLimit(req, 4_000)) return reply(res, 413, { error: 'Lead payload is too large.' });
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, RESEND_FROM_EMAIL } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !RESEND_API_KEY || !RESEND_FROM_EMAIL) {
    return reply(res, 503, { error: 'Lead capture is not configured. No data was saved.' });
  }
  const body = typeof req.body === 'string' ? (() => { try { return JSON.parse(req.body); } catch { return null; } })() : req.body;
  if (!body || typeof body !== 'object') return reply(res, 400, { error: 'Invalid request.' });
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const company = typeof body.company === 'string' ? body.company.trim().slice(0, 120) : null;
  const role = ALLOWED_ROLES.includes(body.role) ? body.role : 'other';
  const spendBand = ALLOWED_SPEND.includes(body.spendBand) ? body.spendBand : 'unknown';
  let reportUrl = null;
  if (body.reportUrl !== undefined && body.reportUrl !== null && body.reportUrl !== '') {
    try {
      const parsed = new URL(body.reportUrl);
      const allowedHosts = ['meterwise-llm-cost-optimizer.vercel.app', 'localhost'];
      const reportId = parsed.searchParams.get('report');
      if (!allowedHosts.includes(parsed.hostname) || (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && parsed.hostname === 'localhost')) || !reportId || !/^[0-9a-f-]{36}$/i.test(reportId)) return reply(res, 400, { error: 'Invalid report link.' });
      reportUrl = parsed.origin + '/api/share?report=' + encodeURIComponent(reportId);
    } catch { return reply(res, 400, { error: 'Invalid report link.' }); }
  }
  if (body.role !== undefined && !ALLOWED_ROLES.includes(body.role)) return reply(res, 400, { error: 'Select a valid role.' });
  if (body.spendBand !== undefined && !ALLOWED_SPEND.includes(body.spendBand)) return reply(res, 400, { error: 'Select a valid spend range.' });
  if (!EMAIL.test(email) || email.length > 254) return reply(res, 400, { error: 'Enter a valid email address.' });
  const ip = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  try {
    const ipHash = createHash('sha256').update(ip).digest('hex');
    const count = await increment('meterwise:lead:' + new Date().toISOString().slice(0, 10) + ':' + ipHash);
    if (count > 5) return reply(res, 429, { error: 'Daily lead submission limit reached.' });
  } catch { return reply(res, 503, { error: 'Lead capture temporarily unavailable.' }); }
  const record = { email, company, role, spend_band: spendBand, report_url: reportUrl, source: 'meterwise', created_at: new Date().toISOString() };
  try {
    const saved = await fetch(SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/meterwise_leads', {
      method: 'POST',
      headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: 'Bearer ' + SUPABASE_SERVICE_ROLE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(record)
    });
    if (!saved.ok) return reply(res, 502, { error: 'Could not save the report request.' });
    const mailed = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: RESEND_FROM_EMAIL,
        to: [email],
        subject: 'Your Meterwise report request',
        text: 'Thanks for trying Meterwise. Your report link: ' + (reportUrl || 'Return to Meterwise to review your estimate.') + '\n\nThis is an automated confirmation.'
      })
    });
    if (!mailed.ok) return reply(res, 202, { saved: true, emailSent: false, message: 'Your request was saved, but the confirmation email could not be sent.' });
    return reply(res, 200, { saved: true, emailSent: true });
  } catch { return reply(res, 502, { error: 'Could not complete your request.' }); }
}