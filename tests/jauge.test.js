// La jauge du plein (jauge.js) : les litres de chaque côté, l'écran, et la vibration.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { partage, jauge, cran5, clic, MOTS } from '../jauge.js';

test('ce qui reste, ce qu\'on met : des litres entiers, dont la somme est le réservoir', () => {
  assert.deepEqual([0, 15, 50, 100].map(v => partage(45, v)), [[0, 45], [7, 38], [22, 23], [45, 0]]);
  for (const cuve of [12, 45, 50, 90]) for (let v = 0; v <= 100; v += 5) { const [reste, plein] = partage(cuve, v); assert.ok(reste >= 0 && plein >= 0 && reste + plein === cuve, `${cuve} L, ${v} %`); }
});
test('la jauge : 21 graduations, une grande à chaque quart, et les litres dits aux lecteurs d\'écran', () => {
  const h = jauge({ id: 'x', titre: 'Je refais le plein quand il reste', cuve: 45, v: 15, mots: MOTS.fiche });
  assert.equal(h.match(/<s[ >]/g).length, 21); assert.equal(h.match(/class="q"/g).length, 5);
  assert.match(h, /aria-valuetext="7 L de réserve, 38 L à chaque plein"/); assert.match(h, /aria-labelledby="x-t"/);
});
test('le doigt : le cran le plus proche, sans dépasser les bouts', () => assert.deepEqual([-0.2, 0, 0.024, 0.026, 0.5, 1.3].map(cran5), [0, 0, 0, 5, 50, 100]));
test('un clic à chaque cran, plus fort aux quarts', () => assert.deepEqual([5, 25, 45, 50, 100].map(clic), [20, 45, 20, 45, 45]));
