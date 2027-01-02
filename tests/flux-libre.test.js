// Péages sans barrière (flux-libre.js, 3.150.0) : où le trajet en franchit, et le rappel de l'agenda.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fluxLibre, sites, noterDus, aPayer, regler, rappel, lienAgenda, ics, SOCIETES } from '../flux-libre.js';
import { PORTIQUES, PORTIQUES_LE } from '../flux-libre-data.js';
import { lirePortiques } from '../outils/flux-libre.mjs';

const P = [['Plein', 'A1', 'Sanef', 49, 2], ['Sortie', 'A1', 'Sanef', 49, 2.5, 1], ['Loin', 'A2', 'Atosca', 49, 3]];
const droit = [[49, 1.9], [49, 2.2], [49, 2.49], [49, 2.51], [49, 2.7]];

test('un portique de pleine voie franchi se paie ; un trajet qui passe à côté, non', () => {
  assert.deepEqual(fluxLibre({ pts: droit }, P), [{ soc: 'Sanef', url: SOCIETES.Sanef, autoroutes: ['A1'], i: 0 }]);
  assert.deepEqual(fluxLibre({ pts: droit.map(([a, b]) => [a + 0.001, b]) }, P), []);
});
test('un portique de bretelle ne compte que pour qui quitte la route : tout droit, rien à payer', () => {
  const t = i0 => ({ pts: droit, troncons: [{ i0: 0 }, { i0 }] }), sortie = [P[1]];
  assert.equal(fluxLibre(t(1), sortie).length, 0);
  assert.equal(fluxLibre(t(3), sortie).length, 1);
});
test('deux sociétés, deux paiements, dans l\'ordre du trajet', () => {
  const l = fluxLibre({ pts: [[49, 3.1], [49, 2.9], [49, 1.9]] }, P);
  assert.deepEqual(l.map(x => x.soc), ['Atosca', 'Sanef']);
});
test('le rappel tombe le lendemain à 18 h, avant la fin des 72 h, sans dire d\'où ni vers où', () => {
  const passage = +new Date(2027, 0, 4, 23, 30), r = rappel({ autoroutes: ['A14', 'A13'], url: SOCIETES.Sanef }, passage);
  assert.equal(+r.debut, +new Date(2027, 0, 5, 18)); assert.equal(+r.fin, passage + 72 * 36e5);
  assert.match(r.texte, /avant jeudi 7 janvier, 23 h 30/);
  const u = new URL(lienAgenda(r)); assert.equal(u.searchParams.get('text'), 'Payer le péage A14, A13'); assert.match(u.searchParams.get('dates'), /^\d{8}T\d{6}Z\/\d{8}T\d{6}Z$/);
  const f = ics(r, 0); assert.match(f, /BEGIN:VALARM/); assert.match(f, /SUMMARY:Payer le péage A14\\, A13\r\n/); assert.ok(f.endsWith('END:VCALENDAR\r\n'));
});
test('le tableau officiel : flux libre seulement, sans doublon, bretelles reconnues', () => {
  const csv = 'Nom;Coordonnées GPS;Autoroute;Type;Sens;PK;Concessionnaire;Observations\nBuchelay FL;48.98, 1.68;A13;Flux libre;1+2;48;SAPN;-\nBuchelay FL;48.98, 1.68;A13;Flux libre;1+2;48;SAPN;-\nDozulé FL E;49.2, -0.08;A13;Flux libre;;nc;SAPN;-\nTours;47.4, 0.7;A10;Mixte : Flux libre + BPV;1+2;200;Cofiroute;-';
  assert.deepEqual(lirePortiques(csv), [['Buchelay', 'A13', 'Sanef', 48.98, 1.68], ['Dozulé', 'A13', 'Sanef', 49.2, -0.08, 1]]);
});
test('flux-libre-data.js : chaque portique a sa page de paiement ; les autoroutes connues y sont', () => {
  assert.ok(PORTIQUES.length >= 30); assert.match(PORTIQUES_LE, /^\d{4}-\d{2}-\d{2}$/);
  for (const [nom, , soc] of PORTIQUES) assert.ok(SOCIETES[soc], `${nom} : ${soc}`);
  for (const a of ['A13', 'A14', 'A69', 'A79', 'A4']) assert.ok(PORTIQUES.some(p => p[1] === a), a);
  assert.ok(sites().length < PORTIQUES.length); assert.equal(new Set(sites().map(x => x.nom)).size, sites().length);
});

test('à payer : rien avant le portique, puis jusqu\'à la fin des 72 h ; « C\'est fait » l\'efface (3.151.0)', () => {
  const H = 36e5, l = noterDus(null, [{ soc: 'Sanef', autoroutes: ['A13'], passage: 2 * H, url: 'x', i: 4 }], 0);
  assert.deepEqual(l, [{ soc: 'Sanef', autoroutes: ['A13'], passage: 2 * H }]);
  assert.deepEqual(aPayer(l, H), []); assert.equal(aPayer(l, 3 * H)[0].fin, 74 * H); assert.deepEqual(aPayer(l, 75 * H), []);
  assert.deepEqual(aPayer(regler(l, 'Sanef', 3 * H), 3 * H), []); assert.deepEqual(aPayer('abîmé', 0), []);
});
test('à payer : la route change avant le portique, il s\'efface ; recalculé après, il ne compte pas deux fois ; aller et retour se paient ensemble, au plus court', () => {
  const H = 36e5, f = (soc, a, h) => ({ soc, autoroutes: [a], passage: h * H });
  const l = noterDus(null, [f('Sanef', 'A13', 2)], 0);
  assert.deepEqual(noterDus(l, [], H), []);
  assert.equal(noterDus(l, [f('Sanef', 'A13', 4)], 3 * H).length, 1); assert.equal(noterDus(l, [], 3 * H).length, 1);
  const deux = aPayer(noterDus(l, [f('Sanef', 'A14', 30)], 25 * H), 31 * H);
  assert.deepEqual(deux.map(x => [x.autoroutes, x.fin]), [[['A13', 'A14'], 74 * H]]);
});
