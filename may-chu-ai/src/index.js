// Máy chủ AI cho nhân viên AI trong Văn phòng ảo (ngohieu.com/van-phong-ao).
// Trang gửi { prompt } -> máy chủ hỏi Google Gemini -> trả { text }.
const ALLOW = ['https://ngohieu.com', 'https://www.ngohieu.com'];
const MODELS = ['gemini-flash-latest', 'gemini-flash-lite-latest'];

function json(obj, status, cors) {
  return new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } });
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ALLOW.includes(origin) ? origin : ALLOW[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method === 'GET') return json({ ok: true, may_chu: 'ai-van-phong', da_co_khoa_gemini: !!env.GEMINI_API_KEY }, 200, cors);
    if (req.method !== 'POST' || !ALLOW.includes(origin)) return json({ error: 'Không được phép' }, 403, cors);
    if (!env.GEMINI_API_KEY) return json({ error: 'Chưa dán khoá Gemini vào Cloudflare (GEMINI_API_KEY)' }, 500, cors);

    let body;
    try { body = await req.json(); } catch { return json({ error: 'Dữ liệu gửi lên không đúng' }, 400, cors); }
    const prompt = String((body && body.prompt) || '').slice(0, 60000);
    if (!prompt) return json({ error: 'Thiếu nội dung' }, 400, cors);

    let lastErr = 'AI chưa trả lời được', lastStatus = 502;
    for (const model of MODELS) {
      let r;
      try {
        r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        signal: AbortSignal.timeout(50000),
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }] }),
        });
      } catch (e) { lastErr = 'Google AI không phản hồi (' + (e && e.name || 'lỗi mạng') + ')'; continue; }
      const d = await r.json().catch(() => ({}));
      if (r.ok) {
        const parts = (d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || [];
        const text = parts.map(p => p.text || '').join('').trim();
        if (text) return json({ text, model }, 200, cors);
        lastErr = 'AI không trả nội dung';
        continue;
      }
      lastErr = (d.error && d.error.message) || ('Lỗi ' + r.status);
      lastStatus = r.status === 429 ? 429 : 502;
      if (r.status === 400 || r.status === 401 || r.status === 403) break; // khoá sai: thử model khác cũng vô ích
    }
    return json({ error: lastErr, code: lastStatus === 429 ? 'rate_limited' : 'ai_error' }, lastStatus, cors);
  },
};
