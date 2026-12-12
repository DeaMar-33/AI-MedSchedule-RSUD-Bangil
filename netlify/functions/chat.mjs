/**
 * Netlify Serverless Function (Stateless, tanpa DB)
 * Membaca OPENROUTER_API_KEY dari Environment Variables Netlify (.env)
 * dengan daftar model gratis cepat agar tidak timeout.
 */

const FAST_FREE_MODELS = [
  'google/gemma-4-26b-a4b-it:free',
  'nvidia/nemotron-3.5-lightning:free',
  'openrouter/free',
];

async function callOpenRouter(apiKey, model, messages, timeoutMs = 8500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'X-Title': 'MedSchedule AI - RSUD Bangil',
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.3,
        max_tokens: 700,
      }),
    });
  } finally {
    clearTimeout(timer);
  }
}

export default async (request) => {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const headerKey = (request.headers.get('x-openrouter-key') || '').trim();
  const envKey = (process.env.OPENROUTER_API_KEY || '').trim();
  const apiKey = headerKey || envKey;

  if (!apiKey) {
    return Response.json(
      { error: 'OPENROUTER_API_KEY belum diatur di Environment Variables Netlify maupun Pengaturan.' },
      { status: 503 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Body JSON tidak valid.' }, { status: 400 });
  }

  const messages = Array.isArray(body?.messages) ? body.messages : [];
  if (messages.length === 0) {
    return Response.json({ error: 'Pesan tidak boleh kosong.' }, { status: 400 });
  }

  const requested = (body?.model || process.env.OPENROUTER_MODEL || '').trim();
  const candidates = requested &&
    requested !== 'openrouter/free' &&
    requested !== 'deepseek/deepseek-chat-v3-0324:free' &&
    requested !== 'google/gemini-2.0-flash-exp:free'
    ? [requested, ...FAST_FREE_MODELS]
    : FAST_FREE_MODELS;

  let lastError = 'OpenRouter tidak merespons.';

  for (const model of [...new Set(candidates)]) {
    try {
      const upstream = await callOpenRouter(apiKey, model, messages, 8500);
      if (!upstream.ok) {
        const errText = await upstream.text().catch(() => '');
        lastError = `OpenRouter HTTP ${upstream.status} (${model}): ${errText.slice(0, 120)}`;
        continue;
      }

      const data = await upstream.json();
      const output = String(data?.choices?.[0]?.message?.content ?? '').trim();
      if (output) {
        return Response.json({ output, model });
      }
      lastError = `Model ${model} mengembalikan respons kosong.`;
    } catch (err) {
      lastError = err?.name === 'AbortError'
        ? `Model ${model} timeout (>8.5s).`
        : `Gagal menghubungi OpenRouter (${model}).`;
    }
  }

  return Response.json({ error: lastError }, { status: 502 });
};
