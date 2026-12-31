// Le trajet lancé dans Maps (lance.js) : retenu, repris en route, et remplacé seulement si ça vaut le coup.
import test from 'node:test';
import assert from 'node:assert/strict';
import { reperes, noter, lire, ou, suivre, rythme, surFeuille, horsDe, refaire, aProposer as proposer, refuser, gain, VIE_MS } from '../lance.js';
import { encode } from '../cost.js';
import { lieuxUrl, routePar } from '../routing.js';
import { recherche } from '../recherche.js';

// Vers l'est, par une bosse au nord entre les longitudes 1,2 et 1,8 : 0,1° de latitude, 11 km.
const X = Array.from({ length: 1201 }, (_, i) => i / 400), bosse = x => (x > 1.2 && x < 1.8 ? 0.1 : 0);
const pts = X.map(x => [45 + bosse(x), x]), droit = X.map(x => [45, x]), vers = { name: 'La ville', lat: 45, lon: 3 };
const lance = (plus = {}) => lire(JSON.parse(JSON.stringify(noter({ r: { pts, ...plus }, etapes: [[45, 0.5], [45.1, 1.5]], vers, cran: 0 }))));

test('retenu puis relu : même tracé, mêmes ruses ; oublié après un jour ou abîmé', () => {
  const l = lance({ jumeau: true, coupe: { gares: [{ nom: 'X' }] } });
  assert.equal(l.trace.length, pts.length); assert.ok(horsDe(pts, l.trace).hors === 0);
  assert.equal(l.jumeau, true); assert.deepEqual(l.coupe, ['X']); assert.equal(l.cran, 0);
  const x = noter({ r: { pts }, vers, cran: 1 }, 1000);
  assert.ok(lire(x, 1000 + VIE_MS - 1)); assert.equal(lire(x, 1000 + VIE_MS), null);
  for (const faux of [null, {}, { ...x, pts: 3 }, { ...x, vers: null }]) assert.equal(lire(faux, 1000), null);
});

test('en route : ce qui reste, les étapes encore devant, et le départ remis sur la chaussée', () => {
  const s = ou(lance(), { lat: 45.0003, lon: 1.0011, name: 'ici' }, vers);
  assert.equal(s.etat, 'route'); assert.deepEqual(s.etapes, [[45.1, 1.5]]);
  assert.ok(Math.abs(s.reste[0][1] - 1.0011) < 1e-4); assert.deepEqual(s.reste.at(-1), [45, 3]);
  assert.equal(s.a.lat, 45); assert.equal(s.a.name, 'ici');
  assert.equal(ou(lance(), { lat: 45.01, lon: 1 }, vers).a.lat, 45.01);   // à 1 km : sur une aire, on part de là
});

test('pas encore parti, arrivé, sorti de la route, autre destination', () => {
  const e = (lat, lon, b = vers) => ou(lance(), { lat, lon }, b).etat;
  assert.equal(e(45, 0.005), 'depart'); assert.equal(e(45, 2.99), 'fini'); assert.equal(e(45.03, 1), 'fini');
  assert.equal(e(45, 1, { lat: 45.1, lon: 3 }), 'autre'); assert.equal(e(45, 1), 'route');
});

test('refaire : une étape de plus là où le serveur quitte la route, puis le bon trajet', async () => {
  const s = ou(lance(), { lat: 45, lon: 1 }, vers), vus = [];
  const serveur = async l => { vus.push(l); const par = l.some(p => p.lat > 45.05); return { legs: [{ shape: encode((par ? pts : droit).filter(p => p[1] >= 1)) }] }; };
  const t = await refaire({ ...s, etapes: [] }, { lat: 45, lon: 1 }, vers, serveur);
  assert.equal(vus.length, 2); assert.ok(t);
  assert.ok(vus[1][1].lat > 45.05); assert.equal(vus[1][1].type, 'through'); assert.equal(vus[1][1].heading, 90);
  assert.equal((await refaire(s, { lat: 45, lon: 1 }, vers, async () => null)), null);
  assert.equal(await refaire(s, { lat: 45, lon: 1 }, vers, async () => ({ legs: [{ shape: encode(droit.slice(400)) }] })), null);   // jamais fidèle : on y renonce
});

const x = (min, eur, p = pts) => ({ r: { min, pts: p }, c: { eur } });
test('proposé à partir de 5 min ou 5 €, pas avant', () => {
  const aProposer = (l, a) => proposer(l, { ...a, r: { ...a.r, pts: droit } });
  assert.equal(proposer(x(140, 63), x(120, 66)), false);   // la même route : rien à changer
  assert.equal(aProposer(x(129, 63.8), x(127, 66.3)), false);   // le presque match nul qui a fait hésiter
  assert.equal(aProposer(x(129, 63), x(125, 66)), false); assert.equal(aProposer(x(130, 63), x(125, 66)), true);
  assert.equal(aProposer(x(120, 70), x(140, 66)), false); assert.equal(aProposer(x(120, 70), x(140, 65)), true);
  assert.deepEqual(gain(x(130, 63), x(125, 66)), { min: 5, eur: -3 });
});

test('« Garder » : la même route se tait, sauf si elle gagne encore 5 de plus ; une autre route se propose', () => {
  const sud = X.map(v => [45 - bosse(v), v]), refus = refuser([], x(130, 63), x(124, 66, droit)), l = (min, p) => proposer(x(130, 63), x(min, 66, p), refus);
  assert.equal(l(124, droit), false); assert.equal(l(120, droit.slice(300)), false);
  assert.equal(l(119, droit.slice(300)), true); assert.equal(l(124, sud), true);
});

test('le trajet repris a son relief, et entre dans la recherche sans la détourner', async () => {
  let url; const trip = { summary: { length: 80, time: 3600 }, legs: [{ shape: encode(droit), maneuvers: [{ type: 1, length: 80, time: 3600, begin_shape_index: 0, end_shape_index: 1200, street_names: ['D9'], instruction: '' }] }] };
  await routePar([{ lat: 45, lon: 0 }, vers], async u => { url = u; return { ok: true, status: 200, json: async () => ({ trip }), text: async () => JSON.stringify({ trip }) }; });
  assert.match(decodeURIComponent(url), /"elevation_interval":100/); assert.doesNotMatch(lieuxUrl([]), /elevation/);
  const m = recherche({ lat: 45, lon: 0 }, vers, async () => []), r = m.imposer(trip);
  assert.deepEqual(m.trouves, [r]); assert.equal(m.maj, 1); assert.ok(r.brut);
});

test('Maps suit-il le trajet ? sur la route, à côté, arrivé', () => {
  const l = lire(JSON.parse(JSON.stringify(noter({ r: { pts }, etapes: [[45, 0.5], [45.1, 1.5]], vers, cran: 0, lien: { station: [45, 2.5] } }))));
  const a = suivre(l, { lat: 45.001, lon: 1 });
  assert.equal(a.etat, 'route'); assert.deepEqual(a.passages, [[45.1, 1.5], [45, 2.5]]);
  const h = suivre(l, { lat: 45.02, lon: 1 });
  assert.equal(h.etat, 'hors'); assert.ok(Math.abs(h.ecart - 2.2) < 0.1); assert.equal(h.passages.length, 2);
  assert.equal(suivre(l, { lat: 45, lon: 2.999 }).etat, 'arrive');
});

test('la feuille gardée : relue entière, abîmée elle s\'oublie seule ; la ligne, la part faite et le retard', () => {
  // 100 km : 50 km/h sur les 20 premiers, 120 km/h ensuite.
  const cum = Array.from({ length: 101 }, (_, i) => i), min = i => (i <= 20 ? i * 1.2 : 24 + (i - 20) / 2), debuts = [0, 60, 100];
  const d = { l: [{}, {}], debuts, min: debuts.map(min), rythme: rythme(cum, min), depart: 0 };
  assert.equal(d.rythme.length, 51); assert.equal(d.rythme.at(-1), 64);
  const s = surFeuille(d, cum, 40, 44 * 6e4);   // prévu à 34 min : 10 min de retard
  assert.equal(s.j, 0); assert.ok(Math.abs(s.f - 2 / 3) < 1e-9); assert.ok(Math.abs(s.retard / 6e4 - 10) < 0.05);
  assert.equal(surFeuille(d, cum, 60, 0).j, 1); assert.equal(surFeuille(d, cum, 100, 0).j, 1); assert.equal(surFeuille({ ...d, depart: null }, cum, 40).retard, null);
  const x = noter({ r: { pts }, vers, cran: 0, feuille: d }, 0);
  assert.deepEqual(lire(x, 1).feuille, d); assert.equal(lire({ ...x, feuille: { l: 3 } }, 1).feuille, null); assert.equal(lire({ ...x, feuille: undefined }, 1).feuille, null);
});

test('reperes : une ligne par étape, sans le départ, sept au plus (3.119.0)', () => {
  const e = (ref, vers, sortie = null) => ({ ref, vers, sortie }), heure = t => `${t / 6e4}`;
  const d = { l: [e('A1', 'Lyon', { n: '4' }), e('D2', 'Mende')], tard: {}, min: [0, 5, 60, 90], depart: 0 };
  assert.deepEqual(reperes(d, heure), { corps: '5  A1, Lyon\n60  sortie 4, D2, Mende', arrivee: '90' });
  assert.equal(reperes({ ...d, tard: null, min: [0, 60, 90] }, heure).corps, '60  sortie 4, D2, Mende');
  assert.equal(reperes({ l: [e('A1', 'Lyon'), { ...e('A1', 'Lyon', { n: '4' }), arret: { nom: 'Station' } }, e('D2', 'Mende')], tard: null, min: [0, 30, 60, 90], depart: 0 }, heure).corps, '30  plein, Station\n60  sortie 4, D2, Mende');
  const long = { l: Array.from({ length: 10 }, () => e('D1', 'X')), tard: {}, min: Array(12).fill(1), depart: 0 };
  assert.equal(reperes(long, heure).corps.split('\n').length, 7);
});
