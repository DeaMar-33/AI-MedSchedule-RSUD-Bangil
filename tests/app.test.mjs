import test from 'node:test';
import assert from 'node:assert/strict';
import { APP_CONFIG, buildSchedulePrompt } from '../assets/js/config.js';
import {
  normalizeText,
  isWithinMedicalScope,
  validateChatInput,
  escapeHtml,
  isScheduleExpired,
} from '../assets/js/app.js';

test('normalizeText removes punctuation, accents, and extra spaces', () => {
  assert.equal(normalizeText('  Jadwal: Klinik Jantung! (RSUD)  '), 'jadwal klinik jantung rsud');
});

test('isWithinMedicalScope accepts RSUD Bangil schedule & greetings and rejects unrelated topics', () => {
  assert.equal(isWithinMedicalScope('Jadwal praktik dokter Klinik Jantung jam berapa?'), true);
  assert.equal(isWithinMedicalScope('Halo selamat pagi'), true);
  assert.equal(isWithinMedicalScope('Tolong buatkan resep nasi goreng spesial'), false);
});

test('validateChatInput enforces non-empty and 1000-char max limit', () => {
  assert.equal(validateChatInput('   ').ok, false);
  assert.equal(validateChatInput('Jadwal Klinik Jantung').ok, true);
  const tooLong = 'a'.repeat(1001);
  const res = validateChatInput(tooLong);
  assert.equal(res.ok, false);
  assert.match(res.error, /1000/);
});

test('buildSchedulePrompt includes all doctors and clinics from single source of truth', () => {
  const prompt = buildSchedulePrompt(APP_CONFIG.doctorsDirectory, APP_CONFIG.serviceHotline);
  for (const doc of APP_CONFIG.doctorsDirectory) {
    assert.ok(prompt.includes(doc.clinic), `Missing clinic: ${doc.clinic}`);
    assert.ok(prompt.includes(doc.doctor), `Missing doctor: ${doc.doctor}`);
    assert.equal(doc.days.length, 7);
    assert.equal(doc.berlaku_sampai, null);
  }
  assert.ok(prompt.includes('Setiap Hari'));
  assert.ok(prompt.includes(APP_CONFIG.serviceHotline));
});

test('escapeHtml neutralizes XSS characters', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
});

test('isScheduleExpired detects expired vs active or null schedule dates', () => {
  assert.equal(isScheduleExpired(null, new Date(2026, 11, 13, 12, 0, 0)), false);
  assert.equal(isScheduleExpired('', new Date(2026, 11, 13, 12, 0, 0)), false);
  assert.equal(isScheduleExpired('30 November 2026', new Date(2026, 11, 13, 12, 0, 0)), true);
  assert.equal(isScheduleExpired('30 November 2026', new Date(2026, 10, 15, 12, 0, 0)), false);
  assert.equal(isScheduleExpired('2026-11-30', new Date(2026, 11, 1, 0, 0, 1)), true);
});
