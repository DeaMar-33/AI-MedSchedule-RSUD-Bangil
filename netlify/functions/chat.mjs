/**
 * Netlify Serverless Function (Stateless, tanpa DB)
 * Dilengkapi autentikasi token, whitelist model gratis, validasi payload,
 * scope guard server-side, dan rate limit per IP.
 */
import crypto from 'node:crypto';
import { buildSchedulePrompt } from '../../assets/js/config.js';

export const FAST_FREE_MODELS = [
  'google/gemma-4-26b-a4b-it:free',
  'nvidia/nemotron-3.5-lightning:free',
  'openrouter/free',
];

export const ALLOWED_FREE_MODELS = new Set(FAST_FREE_MODELS);

const SERVER_SCOPE_TERMS = [
  'rsud', 'bangil', 'dokter', 'jadwal', 'praktik', 'praktek', 'poli', 'poliklinik',
  'klinik', 'shift', 'cuti', 'alokasi', 'jam kerja', 'layanan', 'antrean', 'pendaftaran',
  'psikiatri', 'obgyn', 'anak', 'jantung', 'bedah', 'onkologi', 'urologi', 'orthopedi',
  'mata', 'tht', 'kulit', 'kelamin', 'gigi', 'konservasi', 'penyakit mulut', 'orthodontik',
  'bedah mulut', 'psikologi', 'gizi', 'gcu', 'umum', 'vaksin', 'komplementer', 'vct',
  'ipd', 'paru', 'asma', 'saraf', 'spesialis', 'dr', 'drg', 'wib', 'senin', 'selasa',
  'rabu', 'kamis', 'jumat',
  'halo', 'hai', 'hello', 'hi', 'selamat pagi', 'selamat siang', 'selamat sore',
  'selamat malam', 'pagi', 'siang', 'sore', 'malam', 'assalamualaikum',
  'terima kasih', 'makasih', 'thanks',
];

const rateLimitStore = new Map();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

export function normalizeServerText(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isWithinMedicalScopeServer(text) {
  const normalized = normalizeServerText(text);
  if (!normalized) return false;
  return SERVER_SCOPE_TERMS.some((term) =>
    ` ${normalized} `.includes(` ${normalizeServerText(term)} `)
  );
}

export function verifyAuthToken(request, env = process.env) {
  const expected = (env.ADMIN_ACCESS_TOKEN || '').trim();
  if (!expected) {
    return {
      ok: false,
      status: 503,
      error: 'Server belum dikonfigurasi (ADMIN_ACCESS_TOKEN).',
    };
  }

  const authHeader = (request.headers.get('authorization') || '').trim();
  const bearerToken = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const customToken = (request.headers.get('x-admin-token') || '').trim();
  const token = bearerToken || customToken;

  if (!token || token.length < 16) {
    return {
      ok: false,
      status: 401,
      error: 'Unauthorized: token login tidak ditemukan atau tidak valid.',
    };
  }

  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return {
      ok: false,
      status: 401,
      error: 'Unauthorized: token akses server tidak sesuai.',
    };
  }

  return { ok: true, token };
}

export function getClientIp(request) {
  const nfIp = (request.headers.get('x-nf-client-connection-ip') || '').trim();
  if (nfIp) return nfIp;

  const forwarded = (request.headers.get('x-forwarded-for') || '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  if (forwarded.length > 0) {
    return forwarded[forwarded.length - 1];
  }

  return 'unknown';
}

export function isAllowedModel(modelName) {
  if (!modelName) return true;
  return ALLOWED_FREE_MODELS.has(String(modelName).trim());
}

export function validateChatPayload(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Body JSON tidak valid.' };
  }

  const requestedModel = String(body.model || '').trim();
  if (requestedModel && !isAllowedModel(requestedModel)) {
    return {
      ok: false,
      error: `Model '${requestedModel}' tidak diizinkan. Gunakan hanya model gratis pada whitelist.`,
    };
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (messages.length === 0) {
    return { ok: false, error: 'Pesan tidak boleh kosong.' };
  }
  if (messages.length > 20) {
    return { ok: false, error: 'Jumlah pesan melebihi batas maksimal (20 pesan).' };
  }

  const allowedRoles = new Set(['user', 'assistant']);
  for (const msg of messages) {
    if (!msg || typeof msg !== 'object' || !allowedRoles.has(msg.role)) {
      return { ok: false, error: 'Format role pesan tidak valid. Hanya user dan assistant yang diizinkan.' };
    }
    const content = String(msg.content ?? '').trim();
    if (!content) {
      return { ok: false, error: 'Konten pesan tidak boleh kosong.' };
    }
    const maxLen = 2000;
    if (content.length > maxLen) {
      return { ok: false, error: `Pesan ${msg.role} melebihi batas ${maxLen} karakter.` };
    }
  }

  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
  if (!lastUserMsg) {
    return { ok: false, error: 'Pesan pengguna (user) wajib ada.' };
  }
  if (String(lastUserMsg.content).trim().length > 1000) {
    return { ok: false, error: 'Pertanyaan pengguna maksimal 1000 karakter.' };
  }

  return { ok: true, requestedModel, messages, lastUserText: String(lastUserMsg.content).trim() };
}

export function checkRateLimit(clientIp, now = Date.now()) {
  const key = String(clientIp || 'unknown');
  const existing = rateLimitStore.get(key) || [];
  const recent = existing.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitStore.set(key, recent);
    return { ok: false, retryAfterSec: Math.ceil(RATE_LIMIT_WINDOW_MS / 1000) };
  }

  recent.push(now);
  rateLimitStore.set(key, recent);
  return { ok: true, remaining: RATE_LIMIT_MAX_REQUESTS - recent.length };
}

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

  const auth = verifyAuthToken(request);
  if (!auth.ok) {
    return Response.json({ error: auth.error }, { status: auth.status || 401 });
  }

  const clientIp = getClientIp(request);
  const rate = checkRateLimit(clientIp);
  if (!rate.ok) {
    return Response.json(
      { error: 'Terlalu banyak permintaan. Coba lagi dalam 1 menit.' },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec) } }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Body JSON tidak valid.' }, { status: 400 });
  }

  const validation = validateChatPayload(body);
  if (!validation.ok) {
    return Response.json({ error: validation.error }, { status: 400 });
  }

  if (!isWithinMedicalScopeServer(validation.lastUserText)) {
    return Response.json({
      output:
        'Maaf, pertanyaan tersebut berada di luar cakupan layanan **MedSchedule AI — RSUD Bangil**. Saat ini saya membantu informasi **jadwal praktik dokter poliklinik** dan **pengajuan perubahan jadwal/shift** di RSUD Bangil (Hotline: **0822-3260-4700**).',
      model: 'scope-guard',
      provider: 'scope-guard',
    });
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

  const serverMessages = [
    { role: 'system', content: buildSchedulePrompt() },
    ...validation.messages,
  ];

  const envModel = (process.env.OPENROUTER_MODEL || '').trim();
  const preferred = validation.requestedModel || (isAllowedModel(envModel) ? envModel : '');
  const candidates = preferred ? [preferred, ...FAST_FREE_MODELS] : FAST_FREE_MODELS;

  let lastError = 'OpenRouter tidak merespons.';

  for (const model of [...new Set(candidates)]) {
    try {
      const upstream = await callOpenRouter(apiKey, model, serverMessages, 8500);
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
