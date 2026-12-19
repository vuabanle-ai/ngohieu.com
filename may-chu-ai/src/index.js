// Máy chủ AI cho nhân viên AI trong Văn phòng ảo (choduan.com/van-phong-ao).
// Trang gửi { prompt } -> máy chủ hỏi Google Gemini -> trả { text }.
// Có ảnh hoặc PDF scan: trang gửi ?raw=1 với thân là yêu cầu Gemini dựng sẵn (contents kèm inlineData);
// máy chủ chuyển nguyên, không phân tích để khỏi vượt giới hạn CPU của gói miễn phí.
const RAW_MAX = 15 * 1024 * 1024;
const ALLOW = ['https://choduan.com', 'https://www.choduan.com', 'https://ngohieu.com', 'https://www.ngohieu.com'];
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
    if (req.method === 'GET') return json({ ok: true, may_chu: 'ai-van-phong', doc_anh: true, da_co_khoa_gemini: !!env.GEMINI_API_KEY }, 200, cors);
    if (req.method !== 'POST' || !ALLOW.includes(origin)) return json({ error: 'Không được phép' }, 403, cors);
    if (!env.GEMINI_API_KEY) return json({ error: 'Chưa dán khoá Gemini vào Cloudflare (GEMINI_API_KEY)' }, 500, cors);

    const q = new URL(req.url).searchParams, raw = q.get('raw') === '1';
    let body, rawBody;
    if (raw) {
      rawBody = await req.arrayBuffer();
      if (!rawBody.byteLength) return json({ error: 'Thiếu nội dung' }, 400, cors);
      if (rawBody.byteLength > RAW_MAX) return json({ error: 'Ảnh gửi kèm quá lớn' }, 413, cors);
    } else try { body = await req.json(); } catch { return json({ error: 'Dữ liệu gửi lên không đúng' }, 400, cors); }
    const prompt = String((body && body.prompt) || '').slice(0, 60000);
    if (!raw && !prompt) return json({ error: 'Thiếu nội dung' }, 400, cors);

    // fast: trả lời tin nhắn – bỏ bước "suy nghĩ" của Gemini cho nhanh. stream: gửi chữ về dần dần.
    const fast = !!(body && body.fast), stream = raw ? q.get('stream') === '1' : !!(body && body.stream);
    let lastErr = 'AI chưa trả lời được', lastStatus = 502;
    for (const model of MODELS) {
      for (const think of fast ? [true, false] : [false]) {
        const payload = { contents: [{ role: 'user', parts: [{ text: prompt }] }] };
        if (think) payload.generationConfig = { thinkingConfig: { thinkingBudget: 0 } };
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:` + (stream ? 'streamGenerateContent?alt=sse' : 'generateContent');
        let r;
        try {
          r = await fetch(url, {
            signal: AbortSignal.timeout(raw ? 90000 : 50000),
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
            body: raw ? rawBody : JSON.stringify(payload),
          });
        } catch (e) { lastErr = 'Google AI không phản hồi (' + (e && e.name || 'lỗi mạng') + ')'; break; }
        if (r.ok && stream) {
          // Chuyển luồng SSE của Gemini thành chữ thuần, trang đọc dần.
          const dec = new TextDecoder(), enc = new TextEncoder();
          let buf = '';
          const ts = new TransformStream({
            transform(chunk, ctl) {
              buf += dec.decode(chunk, { stream: true });
              let i;
              while ((i = buf.indexOf('\n')) >= 0) {
                const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
                if (!line.startsWith('data:')) continue;
                try {
                  const d = JSON.parse(line.slice(5));
                  const parts = (d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || [];
                  const t = parts.filter(p => !p.thought).map(p => p.text || '').join('');
                  if (t) ctl.enqueue(enc.encode(t));
                } catch {}
              }
            },
          });
          r.body.pipeTo(ts.writable).catch(() => {});
          return new Response(ts.readable, { headers: { ...cors, 'Content-Type': 'text/plain; charset=utf-8', 'X-Model': model, 'Cache-Control': 'no-store' } });
        }
        const d = await r.json().catch(() => ({}));
        if (r.ok) {
          const parts = (d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || [];
          const text = parts.filter(p => !p.thought).map(p => p.text || '').join('').trim();
          if (text) return json({ text, model }, 200, cors);
          lastErr = 'AI không trả nội dung';
          break;
        }
        lastErr = (d.error && d.error.message) || ('Lỗi ' + r.status);
        lastStatus = r.status === 429 ? 429 : 502;
        if (r.status === 400 && think) continue; // model không nhận tắt suy nghĩ: gửi lại bình thường
        if (r.status === 401 || r.status === 403) return json({ error: lastErr, code: 'ai_error' }, 502, cors);
        break;
      }
    }
    return json({ error: lastErr, code: lastStatus === 429 ? 'rate_limited' : 'ai_error' }, lastStatus, cors);
  },
};
