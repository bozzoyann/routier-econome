import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { morceaux } from '../outils/plan.mjs';

test('plan du code : chaque fonction entière, son commentaire et sa section', () => {
  const l = morceaux(['// ---------- Un ----------', '/** Ce que fait a. */', 'export function a() {', '', '  return 1;', '}', 'const b = 2;   // deux', 'const c = [1,', '  2];', '// ---------- Deux ----------', 'async function d() { }']);
  assert.deepEqual(l.map(x => [x.nom, x.de, x.a, x.dit, x.section]), [['a', 2, 6, 'Ce que fait a.', 'Un'], ['b', 7, 7, 'deux', 'Un'], ['c', 8, 9, '', 'Un'], ['d', 11, 11, '', 'Deux']]);
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8').split('\n'), m = morceaux(app);
  for (const x of m) if (/^(async )?function/.test(app[x.a - 1]) === false && /^(async )?function .*\{$/.test(app.slice(x.de - 1, x.a).find(y => /^(async )?function/.test(y)) || '')) assert.equal(app[x.a - 1], '}', x.nom);
  m.slice(1).forEach((x, i) => assert.ok(x.de > m[i].a, x.nom)); assert.ok(new Set(m.map(x => x.section)).size > 20);   // sans chevauchement ; une section par sujet
});
