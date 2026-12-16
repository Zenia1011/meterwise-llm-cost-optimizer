function reply(res, status, body, type='image/svg+xml; charset=utf-8') {
  res.statusCode = status;
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
  res.end(body);
}
const esc = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch]));
export default async function handler(req, res) {
  if (req.method !== 'GET') return reply(res, 405, 'Method not allowed.', 'text/plain; charset=utf-8');
  const id = String(req.query?.report || '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return reply(res, 400, 'Invalid report link.', 'text/plain; charset=utf-8');
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return reply(res, 503, 'Report image unavailable.', 'text/plain; charset=utf-8');
  try {
    const url = SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/meterwise_reports?select=workloads&id=eq.' + encodeURIComponent(id) + '&limit=1';
    const response = await fetch(url, { headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: 'Bearer ' + SUPABASE_SERVICE_ROLE_KEY } });
    if (!response.ok) return reply(res, 502, 'Report image unavailable.', 'text/plain; charset=utf-8');
    const rows = await response.json();
    if (!rows.length) return reply(res, 404, 'Report not found.', 'text/plain; charset=utf-8');
    const workloads = Array.isArray(rows[0].workloads) ? rows[0].workloads : [];
    const requests = workloads.reduce((sum, item) => sum + (Number(item.requests) || 0), 0);
    const providers = [...new Set(workloads.map(item => String(item.provider || '').slice(0, 24)).filter(Boolean))].slice(0, 4).join(' · ');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#101a2c"/><stop offset="1" stop-color="#1d3450"/></linearGradient></defs><rect width="1200" height="630" fill="url(#bg)"/><circle cx="1050" cy="70" r="260" fill="#2b8068" opacity=".2"/><text x="84" y="112" font-family="Arial,sans-serif" font-size="38" font-weight="700" fill="#83d7b5">meterwise</text><text x="84" y="250" font-family="Arial,sans-serif" font-size="66" font-weight="700" fill="#fff">Your LLM cost report</text><text x="84" y="340" font-family="Arial,sans-serif" font-size="32" fill="#d2dce5">${workloads.length} workload${workloads.length===1?'':'s'} · ${requests.toLocaleString('en-US')} monthly requests</text><text x="84" y="405" font-family="Arial,sans-serif" font-size="26" fill="#b8c9d8">${esc(providers || 'Multi-provider cost analysis')}</text><rect x="84" y="485" width="350" height="64" rx="32" fill="#83d7b5"/><text x="259" y="526" text-anchor="middle" font-family="Arial,sans-serif" font-size="24" font-weight="700" fill="#10283a">View sanitized report</text></svg>`;
    return reply(res, 200, svg);
  } catch { return reply(res, 502, 'Report image unavailable.', 'text/plain; charset=utf-8'); }
}
