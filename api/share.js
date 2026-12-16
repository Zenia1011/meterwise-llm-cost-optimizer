function reply(res, status, body, type='text/html; charset=utf-8') {
  res.statusCode = status;
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
  res.end(body);
}
const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
export default async function handler(req, res) {
  if (req.method !== 'GET') return reply(res, 405, 'Method not allowed.');
  const id = String(req.query?.report || '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return reply(res, 400, 'Invalid report link.');
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return reply(res, 503, 'Report sharing is not configured.');
  try {
    const url = SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/meterwise_reports?select=id,workloads&id=eq.' + encodeURIComponent(id) + '&limit=1';
    const response = await fetch(url, { headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: 'Bearer ' + SUPABASE_SERVICE_ROLE_KEY } });
    if (!response.ok) return reply(res, 502, 'Could not load report preview.');
    const rows = await response.json();
    if (!rows.length) return reply(res, 404, 'Report not found.');
    const workloads = Array.isArray(rows[0].workloads) ? rows[0].workloads : [];
    const requests = workloads.reduce((sum, item) => sum + (Number(item.requests) || 0), 0);
    const models = [...new Set(workloads.map(item => String(item.modelId || '').slice(0, 48)).filter(Boolean))].slice(0, 3);
    const description = `${workloads.length} workload${workloads.length === 1 ? '' : 's'} · ${requests.toLocaleString('en-US')} monthly requests · ${models.join(', ')}. Open the sanitized Meterwise report for cost and savings details.`;
    const origin = 'https://meterwise-llm-cost-optimizer.vercel.app';
    const title = 'Your Meterwise LLM cost report';
    const image = origin + '/api/og?report=' + encodeURIComponent(id);
    const target = origin + '/?report=' + encodeURIComponent(id);
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}"><meta property="og:type" content="website"><meta property="og:site_name" content="Meterwise"><meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(title)}"><meta name="twitter:description" content="${escapeHtml(description)}"><meta name="twitter:image" content="${image}"><meta http-equiv="refresh" content="0;url=${target}"></head><body><p>Opening your <a href="${target}">Meterwise report</a>…</p><script>location.replace(${JSON.stringify(target)})</script></body></html>`;
    return reply(res, 200, html);
  } catch { return reply(res, 502, 'Could not load report preview.'); }
}
