import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRESS } from '../shared/content/press.js';
import { isIsoDate } from '../shared/calendar.js';

test('revue de presse : format de chaque brève', () => {
  const ids = new Set();
  for (const p of PRESS) {
    assert.ok(/^press-\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/.test(p.id), `identifiant : ${p.id}`);
    assert.ok(!ids.has(p.id), `identifiant en double : ${p.id}`); ids.add(p.id);
    assert.ok(isIsoDate(p.date) && p.id.startsWith(`press-${p.date}`), `date : ${p.id}`);
    for (const k of ['section', 'title', 'text']) assert.ok(typeof p[k] === 'string' && p[k].trim(), `${k} manquant : ${p.id}`);
    const words = p.text.split(/\s+/).length;
    assert.ok(words >= 25 && words <= 110, `${p.id} : ${words} mots (25 à 110)`);
    assert.ok(Array.isArray(p.sources) && p.sources.length >= 1, `sources : ${p.id}`);
    for (const s of p.sources) assert.ok(s.name && /^https:\/\/\S+$/.test(s.url), `source invalide : ${p.id}`);
  }
});
