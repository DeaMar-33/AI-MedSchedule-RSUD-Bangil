/**
 * Netlify Serverless Function (Stateless, tanpa DB)
 * Membaca OPENROUTER_API_KEY dari Environment Variables Netlify (.env)
 * sehingga API Key tidak pernah terekspos ke browser atau repository GitHub.
 */

export default async (request) => {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const apiKey = (process.env.OPENROUTER_API_KEY || '').trim();
  if (!apiKey) {
    return Response.json(
      { error: 'OPENROUTER_API_KEY belum diatur di Environment Variables Netlify.' },
      { status: 503 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Body JSON tidak valid.' }, { status: 400 });
  }

  const model = (body?.model || process.env.OPENROUTER_MODEL || 'deepseek/deepseek-chat-v3-0324:free').trim();
  const messages = Array.isArray(body?.messages) ? body.messages : [];

  if (messages.length === 0) {
    return Response.json({ error: 'Pesan tidak boleh kosong.' }, { status: 400 });
  }

  try {
    const upstream = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'X-Title': 'MedSchedule AI - RSUD Bangil',
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.3,
      }),
    });

    if (!upstream.ok) {
      const errText = await upstream.text().catch(() => '');
      return Response.json(
        { error: `OpenRouter API error (HTTP ${upstream.status}): ${errText.slice(0, 140)}` },
        { status: upstream.status }
      );
    }

    const data = await upstream.json();
    const output = String(data?.choices?.[0]?.message?.content ?? '').trim();
    if (!output) {
      return Response.json({ error: 'OpenRouter mengembalikan respons kosong.' }, { status: 502 });
    }

    return Response.json({ output });
  } catch {
    return Response.json({ error: 'Gagal menghubungi OpenRouter API dari server Netlify.' }, { status: 502 });
  }
};
