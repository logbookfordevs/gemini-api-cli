import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { pricing } from '../src/pricing.js';
import { DEFAULT_MODEL as TTS_MODEL } from '../src/tts.js';
import { DEFAULT_MODEL as MUSIC_MODEL } from '../src/music.js';

const tts = (now) => pricing(now).models.find((entry) => entry.model === TTS_MODEL);

test('prices every default model and switches TTS rates on the scheduled date', () => {
  const models = pricing().models.map((entry) => entry.model);
  assert.ok(models.includes(TTS_MODEL) && models.includes(MUSIC_MODEL));

  const before = tts(new Date('2026-12-31T23:00:00Z'));
  assert.equal(before.current.outputPerMillionAudioTokens, 9);
  assert.equal(before.currentUntil, '2026-12-31');
  assert.equal(before.scheduled[0].from, '2027-01-01');

  const after = tts(new Date('2027-01-01T00:00:00Z'));
  assert.equal(after.current.outputPerMillionAudioTokens, 18);
  assert.equal(after.scheduled, undefined);
});

test('CLI prints pricing without a key and rejects extra arguments', () => {
  const entry = fileURLToPath(new URL('../src/gemini-api.js', import.meta.url));
  const call = (...args) => spawnSync(process.execPath, [entry, ...args], { cwd: '/private/tmp', encoding: 'utf8', env: { PATH: process.env.PATH } });
  const result = JSON.parse(call('pricing').stdout);
  assert.equal(result.ok, true);
  assert.equal(result.estimate, true);
  assert.match(result.source, /^https:\/\/ai\.google\.dev\//);
  assert.equal(call('pricing', 'extra').status, 2);
});
