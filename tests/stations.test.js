// Le plein le moins cher sur la route (stations.js), sans réseau : un trajet droit vers l'est, au 45e parallèle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boites, urlStations, chercherStations, lireStations, stationsUtiles, stationsProposees, passagesAvec, gainPlein, nbPleins, reserve, resteA, parPrix, dixieme, autour, nomVille, petitTrajet, lireEnseignes, lirePlaces, PLEIN_L, aCocher, LOIN_MIN, ranger } from '../stations.js';
import { detourPar, detoursPar } from '../routing.js';
import { parEnseigne, ecrire, places, ecrirePlaces } from '../outils/enseignes.mjs';
import { ENSEIGNES, PLACES } from '../enseignes-data.js';
import { LOGOS } from '../logos-data.js';
import { cadrer } from '../outils/logos.mjs';

const KM = 1 / (111.2 * Math.cos(45 * Math.PI / 180)), pts = Array.from({ length: 1001 }, (_, i) => [45, i * 0.2 * KM]);   // 200 km, un point tous les 200 m
const st = (id, km, nord, prix, plus = {}) => ({ id, ville: `V${id}`, auto: false, h24: true, prix, p: [45 + nord / 111.2, km * KM], ...plus });
test('boîtes : tout le trajet dedans, quarante au plus', () => {
  const b = boites(pts); assert.ok(b.length >= 15 && b.length <= 41);
  for (const [la, lo] of pts) assert.ok(b.some(([s, o, n, e]) => la >= s && la <= n && lo >= o && lo <= e));
  const long = Array.from({ length: 3000 }, (_, i) => [43 + i * 0.003, 2]); assert.ok(boites(long).length <= 41);
});
test('adresse : carburant, prix récents, zones ; rien pour l\'électrique', () => {
  const u = decodeURIComponent(urlStations('Gazole', pts).replace(/\+/g, ' '));
  assert.match(u, /records\?/); assert.match(u, /order_by=id&limit=100&offset=0$/); assert.match(u, /gazole_prix as p/); assert.match(u, /gazole_maj >= now\(days=-4\)/); assert.match(u, /in_bbox\(geom,44\.964,/);
  assert.equal(urlStations('Électrique', pts), null); assert.ok(urlStations('SP95-E10', pts).length < 4000);
});
test('lecture : sans prix ou sans place, ignorée ; noms remis en forme', () => {
  const l = lireStations({ results: [{ id: 1, ville: 'SAINT-JEAN-DE-LUZ', pop: 'R', h: 'Oui', p: 1.8, geom: { lat: 43, lon: -1 } }, { id: 2, p: null, geom: { lat: 1, lon: 1 } }, { id: 3, p: 1.7 }, null] });
  assert.equal(l.length, 1); assert.equal(l[0].ville, 'Saint-Jean-de-Luz'); assert.ok(l[0].h24 && !l[0].auto);
  assert.deepEqual(lireStations({ error_code: 'x' }), []); assert.equal(nomVille("L'Union"), "L'Union"); assert.equal(nomVille("l'isle-d'abeau"), "L'Isle-d'Abeau");
});
test('plus de cent stations : toutes les pages ; une page ratée ne fait pas perdre les autres, la première si (3.103.0)', async () => {
  const toutes = Array.from({ length: 250 }, (_, i) => ({ id: i, ville: 'V', pop: 'R', h: 'Oui', p: 1.8, geom: { lat: 45, lon: 1 } })), vues = [];
  const ff = rate => async url => { const o = +new URL(url).searchParams.get('offset'); vues.push(o); return o === rate ? { ok: false } : { ok: true, json: async () => ({ total_count: 250, results: toutes.slice(o, o + 100) }) }; };
  assert.equal((await chercherStations('Gazole', pts, ff())).length, 250); assert.deepEqual(vues, [0, 100, 200]);
  assert.equal((await chercherStations('Gazole', pts, ff(100))).length, 150); assert.equal(await chercherStations('Gazole', pts, ff(0)), null);
});
const ids = l => l.map(s => s.id), court = pts.slice(0, 551), petit = pts.slice(0, 201);   // 110 km ; 40 km
test('une station par portion, la meilleure, dans l\'ordre de la route ; plus chère que la moyenne s\'il le faut', () => {
  const l = [st(1, 100, 0.5, 1.7), st(2, 103, 0.2, 1.75), st(3, 160, 0.3, 1.75), st(4, 30, 0.1, 1.8), st(5, 60, 5, 1.5), st(6, 175, 0.1, 1.95)];
  const u = stationsUtiles({ pts }, l, { prixRef: 1.95 });
  assert.deepEqual(ids(u), [4, 1, 3]);   // 2 et 6 : moins bonnes dans leur portion ; 5 : à 5 km
  const s1 = u[1]; assert.ok(Math.abs(s1.gain - (PLEIN_L * 0.25 - 0.5 * 2.8 * 0.2)) < 0.05); assert.ok(Math.abs(s1.km - 100) < 0.5);
  const cher = stationsUtiles({ pts }, l, { prixRef: 1.6, seuil: 4 }); assert.deepEqual(ids(cher), [4, 1, 3]); assert.ok(cher.every(s => s.gain < 0));
  const long = Array.from({ length: 4501 }, (_, i) => [45, i * 0.2 * KM]), partout = Array.from({ length: 90 }, (_, i) => st(i, i * 10 + 5, 0.2, 1.9));
  assert.equal(stationsUtiles({ pts: long }, partout, { prixRef: 1.9 }).length, 5);   // 900 km : quatre portions, et le départ
});
test('un peu plus de 100 km : les trois meilleures, même sans gain, dans l\'ordre de la route (3.102.1)', () => {
  const l = [st(1, 20, 0.2, 1.7), st(2, 50, 0.1, 1.95), st(3, 80, 0.4, 1.91), st(4, 45, 0.1, 2.2)];   // 4 : au milieu, mais très chère
  assert.deepEqual(ids(stationsUtiles({ pts: court }, l, { prixRef: 1.95, seuil: 4 })), [1, 2, 3]);
});
test('trois stations au moins : jusqu\'à 4 km de la route, plus de 10 min de détour en dernier recours (3.102.1)', () => {
  const l = [st(1, 20, 0.2, 1.9), st(2, 50, 3, 1.9), st(3, 70, 0.3, 1.9), st(4, 75, 6, 1.5)], o = { prixRef: 1.95, seuil: 4 };   // 2 : à 3 km ; 4 : à 6 km, jamais
  assert.deepEqual(ids(stationsProposees({ pts: court }, l, o).utiles), [1, 2, 3]); assert.deepEqual(stationsProposees({ pts: court }, l, o).bonnes, []);
  const m = (l, ...d) => ids(stationsProposees({ pts: court }, l, { ...o, detours: new Map(d.map(([id, min]) => [id, { km: 2, min }])) }).utiles);
  assert.deepEqual(m(l, [2, 14]), [1, 2, 3]); assert.deepEqual(m([...l, st(5, 85, 0.3, 1.99)], [2, 14]), [1, 3, 5]);   // 5 : plus chère, mais sur la route
});
test('sans automate 24 h/24 : proposée, horaires à vérifier, et 1 € de mieux qu\'une station toujours ouverte (3.103.0)', () => {
  const l = [st(1, 20, 0.2, 1.7), st(2, 80, 0.2, 1.75), st(3, 45, 0.2, 1.8), st(4, 46, 0.2, 1.79, { h24: false })], o = { prixRef: 1.95, seuil: 4 };
  assert.deepEqual(ids(stationsUtiles({ pts: court }, l, o)), [1, 3, 2]);   // 4 : 0,40 € de mieux seulement
  l[3].prix = 1.76; const u = stationsUtiles({ pts: court }, l, o);
  assert.deepEqual(u.map(s => [s.id, s.horaires]), [[1, false], [4, true], [2, false]]);
  assert.equal(stationsUtiles({ pts, hw: [{ i0: 0, i1: 1000 }] }, [st(5, 100, -0.1, 2, { auto: true, h24: false })], o)[0].horaires, false);   // une aire d'autoroute ne ferme pas
});
test('trois stations : du choix en route, pas trois voisines à l\'arrivée (3.102.1)', () => {
  const l = [st(1, 1, 0.3, 1.83), st(2, 80, 0.3, 1.87), st(3, 185, 0.3, 1.8), st(4, 190, 0.3, 1.81), st(5, 195, 0.3, 1.82)];
  assert.deepEqual(ids(stationsUtiles({ pts }, l, { prixRef: 1.9, seuil: 4 })), [1, 2, 3]);
});
test('autoroute à péage : ses aires, du bon côté ; pas la station d\'à côté', () => {
  const r = { pts, hw: [{ i0: 200, i1: 800 }], peages: [{ i0: 200, i1: 800 }] }, aire = { auto: true, h24: false };   // autoroute du km 40 au km 160, vers l'est : la droite est au sud
  const l = [st(1, 100, 0.5, 1.6), st(2, 20, 0.5, 1.7), st(4, 100, 0.1, 1.9, aire), st(5, 102, -0.1, 2.1, aire), st(6, 1, 3.2, 1.65)];
  assert.deepEqual(ids(stationsUtiles(r, l, { prixRef: 1.95 })), [6, 2, 5]);   // 6 : pour qui part presque à sec, en plus de 2
  assert.deepEqual(ids(stationsUtiles({ ...r, peages: [] }, l, { prixRef: 1.95 })), [6, 2, 1]);   // gratuite : on peut en sortir
});
test('Maps : la station prend la place du point le plus proche', () => {
  const p = [pts[150], pts[500], pts[850]], s = { p: [45.004, 110 * KM], km: 110 };
  assert.deepEqual(passagesAvec(pts, p, s), [pts[150], s.p, pts[850]]); assert.deepEqual(passagesAvec(pts, p.slice(0, 1), s), [pts[150], s.p]);
  assert.deepEqual(passagesAvec(pts, p, null), p); assert.deepEqual(passagesAvec(pts, [], { p: pts[10], km: 2 }), [pts[10]]);
});
test('détour : mesuré entre 3 km avant et 3 km après, dès le départ si la station en est proche', () => {
  const km = p => p[1] / KM, [a, b] = autour(pts, 100); assert.ok(Math.abs(km(a) - 97) < 0.3 && Math.abs(km(b) - 103) < 0.3);
  assert.deepEqual(autour(pts, 1)[0], pts[0]); assert.ok(Math.abs(km(autour(pts, 1)[1]) - 6) < 0.3); assert.deepEqual(autour(pts, 199)[1], pts.at(-1));
  assert.ok(Math.abs(gainPlein({ prix: 1.7 }, 5, { prixRef: 1.95, kmCout: 0.2 }) - 9) < 1e-9);
});
test('détour : aller et retour par la station, moins la route directe ; jamais négatif ; null si le serveur ne sait pas', async () => {
  const rep = (sas, sb, ab) => async url => { const q = JSON.parse(decodeURIComponent(url.split('json=')[1])); assert.equal(q.sources[1].search_filter.min_road_class, 'residential'); assert.equal(q.targets.length, 2);
    return new Response(JSON.stringify({ sources_to_targets: [[sas, ab], [{ time: 0, distance: 0 }, sb]] })); };
  const x = (time, distance) => ({ time, distance }), d = await detourPar(pts[0], pts[9], pts[5], rep(x(200, 3.4), x(220, 3.1), x(240, 6)));
  assert.equal(d.min, 3); assert.ok(Math.abs(d.km - 0.5) < 1e-9);
  assert.deepEqual(await detourPar(pts[0], pts[9], pts[5], rep(x(100, 3), x(100, 2.9), x(240, 6))), { km: 0, min: 0 });
  assert.equal(await detourPar(pts[0], pts[9], pts[5], rep(x(null, null), x(1, 1), x(1, 1))), null);
  assert.equal(await detourPar(pts[0], pts[9], pts[5], async () => new Response('', { status: 503 })), null);
  assert.equal(await detourPar(pts[0], pts[9], pts[5], async () => { throw new TypeError('coupure'); }), null);
});
test('détours mesurés : trop long pour ce qu\'il rapporte, en dernier recours ; détour inconnu, écartée', () => {
  const l = [st(1, 20, 0.2, 1.93), st(2, 50, 0.2, 1.8), st(3, 80, 0.2, 1.8)], detours = new Map([[1, { km: 4, min: 11 }], [2, { km: 1, min: 5 }], [3, null]]);
  assert.deepEqual(ids(stationsUtiles({ pts: court }, l, { prixRef: 1.95, seuil: 4, detours })), [1, 2]);
  assert.deepEqual(ids(stationsUtiles({ pts }, [80, 100, 120].map((km, i) => st(i, km, 0.1, 1.9)), { prixRef: 1.95 })).length, 3);   // trois au moins, même groupées
  assert.equal(stationsUtiles({ pts: court }, l, { prixRef: 1.95, seuil: 4, detours })[1].min, 5);
});
test('candidates : à gain égal ou presque, celle du bord de la route', () => {
  assert.deepEqual(ids(stationsUtiles({ pts }, [st(1, 100, 1.2, 1.7), st(2, 103, 0.05, 1.71), st(3, 20, 0.1, 1.6), st(4, 180, 0.1, 1.6)], { prixRef: 1.95, seuil: 4 })), [3, 2, 4]);
});

test('plein en route : avant d\'entamer la réserve, et entre quels km s\'arrêter (3.133.0)', () => {
  assert.deepEqual([[25, 30], [26, 30], [51, 30], [20, 20], [0, 30], [10, 5], [26, 2]].map(([l, la]) => nbPleins(l, { cuve: 30, bas: 5, la })), [0, 1, 2, 1, 0, 1, 2]);
  assert.deepEqual([19, 21, 41].map(l => nbPleins(l, { cuve: 40, bas: 20 })), [0, 1, 2]);   // qui ne descend jamais sous la moitié s'arrête deux fois plus souvent
  const v = reserve(30, 400, { cuve: 30, bas: 5 }); assert.equal(v.n, 1);
  for (const [k, x] of [['max', 25 / 0.075], ['min', 400 - 25 / 0.075], ['plein', 25 / 0.075]]) assert.ok(Math.abs(v[k] - x) < 0.01, k);
  assert.equal(reserve(10, 200, { cuve: 30, bas: 5 }).max, 200);
  assert.deepEqual([5, 2].map(la => Math.round(reserve(10, 200, { cuve: 30, bas: 5, la }).max)), [30, 20]);   // parti sur la réserve : tout de suite, ou à mi-chemin de la panne
});
test('ce qu\'il reste en arrivant à une station : la jauge moins la route, le plein d\'avant compris (3.134.0)', () => {
  const o = { cuve: 50, la: 40 }, r = (x, plus) => +resteA(x, 30, 500, { ...o, ...plus }).toFixed(2);
  assert.deepEqual([0, 100, 500].map(x => r(x)), [40, 34, 10]); assert.equal(r(100, { detour: 5 }), 33.7);
  assert.equal(r(400, { arrets: [100, 300] }), 44); assert.equal(r(100, { arrets: [100] }), 34);   // la station où l'on s'arrête : avant de faire le plein
  assert.equal(r(500, { la: 10 }), 0); assert.equal(resteA(5, 0, 0, o), 40);
});
test('le prix range les stations ; à moins de 20 centimes de la première, la plus proche passe devant (3.133.0)', () => {
  const t = l => parPrix(l.map(([id, eur, min]) => ({ id, eur, min })), x => x.eur, x => x.min).map(x => x.id);
  assert.deepEqual(t([[1, 62.42, 2], [2, 62.47, 0], [3, 63.4, 6]]), [2, 1, 3]);
  assert.deepEqual(t([[1, 55.4, 9], [2, 55.61, 0], [3, 55.55, 5]]), [3, 1, 2]);   // 21 centimes : le prix compte
  assert.deepEqual(t([[1, 50, 1], [2, 60.04, 8], [3, 60.02, 9], [4, 59.96, 7]]), [1, 4, 2, 3]);   // même prix affiché : la plus proche
  assert.deepEqual(t([[1, 50.1, 2.3], [2, 50, 1.8]]), [2, 1]);   // même minute affichée : la moins chère
  assert.deepEqual(t([]), []); assert.equal(dixieme(62.47).toFixed(2), '62.50');
});
test('plein en route : la station est à portée, et ouverte à l\'heure du passage (3.116.0)', () => {
  const pts = Array.from({ length: 401 }, (_, i) => [43 + i / 111.2, 1]), a = (id, km, o = {}) => ({ id, ville: 'X', prix: 1.7, h24: true, p: [43 + km / 111.2, 1.002], ...o });
  const o = { prixRef: 1.95, arret: { n: 1, max: 250, min: 50 }, quand: () => +new Date(2026, 5, 15, 10) };
  assert.deepEqual(stationsUtiles({ pts }, [a(1, 20), a(2, 150), a(3, 200, { h24: false, jours: { 1: [] } }), a(4, 330)], o).map(s => s.id), [2]);
  assert.deepEqual(stationsUtiles({ pts }, [a(4, 330)], o).map(s => s.id), [4]);   // rien à portée : mieux vaut la montrer
});

test('petit trajet : rien avant la dernière mesure, puis les trois plus rentables, la première en tête, et la plus rapide (3.130.0)', () => {
  assert.ok(petitTrajet({ pts: petit }) && !petitTrajet({ pts: court }) && petitTrajet({ pts: court, km: 99 }));
  const l = [st(1, 5, 1, 1.80), st(2, 20, 1, 1.75), st(3, 21, 1, 1.76), st(4, 22, 1, 1.77), st(5, 30, 0.1, 1.95)], o = { prixRef: 1.9, seuil: 4 };
  const m = (...min) => new Map(min.map((x, i) => [i + 1, x === null ? null : { km: 1, min: x }])), p = d => stationsProposees({ pts: petit }, l, { ...o, detours: d });
  assert.deepEqual(ids(p(new Map()).utiles).sort(), [1, 2, 3, 4, 5]); assert.deepEqual(p(new Map()).bonnes, []); assert.deepEqual(p(m(4, 4, 4, 4)).bonnes, []);
  const b = p(m(4, 4, 4, 4, 0)).bonnes;   // 2, 3 et 4 voisines : gardées, ce sont les plus rentables
  assert.deepEqual(b.map(s => [s.id, s.rentable, s.rapide]), [[2, true, false], [3, false, false], [4, false, false], [5, false, true]]);
  assert.deepEqual(p(m(4, 0.4, 4, 4, 0)).bonnes.map(s => [s.id, s.rentable, s.rapide]), [[2, true, true], [3, false, false], [4, false, false]]);   // même minute affichée : la plus rentable ; les deux étiquettes sur la même
  assert.deepEqual(ids(p(m(4, null, 4, 4, 0)).bonnes), [3, 4, 1, 5]);   // détour inconnu : écartée
  assert.deepEqual(stationsProposees({ pts: petit }, [], o), { utiles: [], bonnes: [] });
});
test('petit trajet : le meilleur choix au seuil d\'économie, puis par prix du plein, détour compris ; une fermée est écartée (3.132.0, 3.141.0)', () => {
  const o = { prixRef: 1.9, seuil: 4, detours: new Map([[1, { km: 1, min: 12 }], [2, { km: 1, min: 2 }], [3, { km: 1, min: 2 }]]) }, p = (l, plus) => stationsProposees({ pts: petit }, l, { ...o, ...plus }).bonnes;
  assert.deepEqual(ids(p([st(1, 10, 1, 1.75), st(2, 20, 1, 1.8), st(3, 30, 1, 1.81)])), [2, 1, 3]);   // 2 € de moins sur le plein, pour 10 min de plus : pas le meilleur choix à 1 € pour 4 min, mais le premier des autres
  assert.deepEqual(ids(p([st(1, 10, 1, 1.75), st(2, 20, 1, 1.8), st(3, 30, 1, 1.81)], { seuil: 10 })), [1, 2, 3]);   // à 1 € pour 10 min, si
  assert.deepEqual(p([st(1, 10, 1, 1.75), st(2, 20, 1, 1.8)], { litres: 55, kmCout: 0.3, seuil: 10 }).map(s => +s.eur.toFixed(2)), [96.55, 99.3]);   // le plein du véhicule, plus 1 km
  const loin = new Map([[1, { km: 10, min: 9 }], [2, { km: 0, min: 0 }]]), l = [st(1, 10, 1, 1.75), st(2, 20, 1, 1.8)];
  assert.deepEqual([30, 100].map(litres => p(l, { litres, detours: loin })[0].id), [2, 1]);   // un gros plein paie le détour, pas un petit
  assert.equal(p([st(2, 20, 1, 1.81), st(3, 30, 1, 1.8, { h24: false })])[0].id, 3); assert.equal(p([st(3, 30, 1, 1.8, { h24: false })])[0].horaires, true);
  assert.deepEqual(ids(p([st(2, 20, 1, 1.81), st(3, 30, 1, 1.8, { h24: false, jours: { 1: [] } })], { quand: () => +new Date(2026, 5, 15, 10) })), [2]);
});
test('petit trajet : la jauge change le prix, pas les stations à mesurer ; réservoir plein, rien à mettre (3.133.0)', () => {
  const l = Array.from({ length: 40 }, (_, i) => st(i + 1, 1 + i, (i * 7 % 40) / 12, 1.7 + (i * 13 % 40) / 200)), tous = new Map(l.map(s => [s.id, { km: 1, min: 2 }]));
  const p = (litres, detours = tous) => stationsProposees({ pts: petit }, l, { prixRef: 1.9, plein: 30, litres, detours });
  assert.deepEqual(ids(p(5, new Map()).utiles), ids(p(30, new Map()).utiles)); assert.equal(p(5).utiles.length, 20);
  assert.ok(Math.abs(p(30).bonnes[0].eur - p(5).bonnes[0].eur - 25 * p(30).bonnes[0].prix) < 1e-9);
  assert.deepEqual(p(0).bonnes, []);
});
test('petit trajet : vingt stations mesurées au plus, dont les plus proches de la route (3.130.0)', () => {
  const l = [...Array.from({ length: 40 }, (_, i) => st(i, 1 + i * 0.9, 2, 1.7)), ...Array.from({ length: 5 }, (_, i) => st(100 + i, 5 + i * 6, 0.1, 2))], u = ids(stationsProposees({ pts: petit }, l, { prixRef: 1.9, seuil: 4 }).utiles);
  assert.equal(u.length, 20); for (let i = 100; i < 105; i++) assert.ok(u.includes(i));
  const b = stationsProposees({ pts: petit }, l, { prixRef: 1.9, seuil: 4, detours: new Map(u.map(id => [id, { km: 9, min: 30 }])) }).bonnes;
  assert.ok(b.length >= 3 && b.every(s => u.includes(s.id)));   // jamais une station au détour seulement estimé
});
test('détours groupés : chaque station entre ses deux points, en une requête ; une inconnue ne perd qu\'elle (3.130.0)', async () => {
  const x = (time, distance) => ({ time, distance }), rep = async url => {
    const q = JSON.parse(decodeURIComponent(url.split('json=')[1])); assert.deepEqual([q.sources.length, q.targets.length], [4, 4]); assert.equal(q.targets[1].lat, 46); assert.equal(q.sources[3].lat, 46);
    return new Response(JSON.stringify({ sources_to_targets: [[x(100, 2), 0, x(120, 3), 0], [0, x(null, null), 0, x(60, 1)], [0, 0, x(140, 2.5), 0], [0, 0, 0, x(50, 1)]] }));
  };
  assert.deepEqual(await detoursPar([[pts[0], pts[9], pts[5]], [pts[20], pts[29], [46, 1]]], rep), [{ km: 1.5, min: 2 }, null]);
  assert.equal(await detoursPar([[pts[0], pts[9], pts[5]]], async () => new Response('', { status: 429 })), null);
});
test('places : celle d\'OpenStreetMap si l\'État se trompe de plus de 20 m, sauf au-delà de 3 km (3.135.0)', () => {
  const csv = 'id_station_officiel,nom_normalise,latitude_osm,longitude_osm\n1000002,A,45.00201,-1.5\n1000001,B,45.0001,3\n1000003,C,45.1,3\n1000009,D,,\n1000005,E,46.12344,2.98765\n1000006,F,45,3\n';
  const flux = [[1000001, 45, 3], [1000002, 45, -1.5], [1000003, 45, 3], [1000005, 46.12, 2.98], [1000009, 45, 3], [1000010, 45, 3]].map(([id, lat, lon]) => ({ id: String(id), geom: { lat, lon } })).concat({ id: '1000006', geom: null });
  const l = places(csv, flux); assert.deepEqual(l, [[1000002, 45.00201, -1.5], [1000005, 46.12344, 2.98765]]);
  assert.deepEqual([...lirePlaces(ecrirePlaces(l))], [[1000002, [45.002, -1.5]], [1000005, [46.1234, 2.9877]]]); assert.equal(lirePlaces('').size, 0);
  const vrai = lirePlaces(PLACES), noms = lireEnseignes(ENSEIGNES); assert.ok(vrai.size > 5000);
  assert.ok([...vrai].every(([id, [la, lo]]) => id > 1e6 && id < 1e8 && la > 41 && la < 51.2 && lo > -5.3 && lo < 9.7)); assert.ok([...vrai.keys()].filter(x => noms.has(x)).length > 0.95 * vrai.size);
});
test('enseignes : une seule écriture par nom, les noms vagues retirés, relues telles quelles (3.130.0)', () => {
  const l = parEnseigne('\uFEFFid_station_officiel,nom_normalise,adresse\n1000007,Esso,x\n1000002,"Esso","1, rue"\n75001001,ESSO,\n5,Station Service,\n6,"Système U;Super U",\n7,,\n8,Station communale,\n');
  assert.deepEqual(l, [['Esso', [1000002, 1000007, 75001001]], ['Station communale', [8]], ['Système U', [6]]]);
  const m = lireEnseignes(ecrire(l)); assert.deepEqual([m.size, m.get(1000007), m.get(75001001), m.get(6), m.get(5)], [5, 'Esso', 'Esso', 'Système U', undefined]);
  const connue = parEnseigne(`id_station_officiel,nom_normalise\n${Array.from({ length: 30 }, (_, i) => `${i + 1},Carrefour\n${i + 101},Carrefour Market`).join('\n')}\n500,Station essence Carrefour Centre\n501,carrefour market du Port\n502,Garage du Carrefourneau\n`);
  assert.deepEqual(connue.map(([n, l]) => [n, l.length]), [['Carrefour', 31], ['Carrefour Market', 31], ['Garage du Carrefourneau', 1]]);   // un mot entier, le nom le plus long
  const vrai = lireEnseignes(ENSEIGNES); assert.ok(vrai.size > 9000); assert.ok([...vrai.keys()].every(x => Number.isInteger(x) && x > 1e6 && x < 1e8));
});
test('logos des stations : une image par enseigne connue, sans rien chercher ailleurs, pour la plupart des stations (3.132.0)', () => {
  const vrai = [...lireEnseignes(ENSEIGNES).values()], connues = new Set(vrai), noms = LOGOS.flatMap(x => x[0]);
  assert.equal(new Set(noms).size, noms.length); assert.deepEqual(noms.filter(n => !connues.has(n)), []);
  for (const [n, image] of LOGOS) { const svg = decodeURIComponent(image.replace(/^data:image\/svg\+xml,/, '')); assert.match(svg, /^<svg [^>]*viewBox=.*<\/svg>$/s, n[0]); assert.doesNotMatch(svg, /<script|<image|href=|url\(|\son\w+=/i, n[0]); assert.ok(!image.includes('"')); }
  assert.ok(vrai.filter(n => noms.includes(n)).length > 0.85 * vrai.length);
  assert.equal(cadrer('<svg viewBox="0 0 24 12"></svg>', { marge: 12, fond: '#e00' }), '<svg viewBox="-12 -18 48 48"><path fill="#e00" d="M-12 -18h48v48h-48z"/></svg>');   // au milieu d'un carré, sa marge autour
});

test('aCocher : sans seuil, la moins chère, détour payé, là où le réservoir le permet (3.138.0)', () => {
  const s = (id, km, prix, min = 0, dkm = 0, horaires = false) => ({ id, km, min, horaires, gain: 40 * (2 - prix) - dkm * 0.2 }), un = { n: 1, min: 50, max: 230, plein: 600 }, id = (l, arret = un, km = 640) => aCocher(l, { arret, km })?.id ?? null;
  assert.equal(id([s(1, 100, 1.9), s(2, 200, 1.8), s(3, 220, 1.85)]), 2);
  assert.equal(id([s(1, 100, 1.9), s(2, 200, 1.8, LOIN_MIN + 1)]), 1, 'un trop long détour passe après');
  assert.equal(id([s(1, 100, 1.9, 25), s(2, 200, 1.8, 20)]), 2, 'sauf s\'il n\'y a que cela');
  assert.equal(id([s(1, 100, 1.803, 1), s(2, 200, 1.8, 8)]), 1, 'à 20 centimes le plein, la plus proche');
  assert.equal(id([s(1, 100, 1.82), s(2, 200, 1.8, 0, 0, true)]), 1, 'peut-être fermée : il lui faut 1 € de mieux');
  assert.equal(id([s(1, 100, 1.86), s(2, 200, 1.8, 0, 0, true)]), 2);
  assert.equal(id([s(1, 20, 1.5), s(2, 300, 1.5), s(3, 100, 2)]), 3, 'ni trop tôt pour finir, ni après la réserve');
  assert.equal(id([s(1, 300, 1.5)]), null); assert.equal(id([]), null); assert.equal(id([s(1, 100, 1.9)], null), null, 'aucun plein à faire');
  // Deux pleins : le premier avant la réserve, et les deux doivent suffire pour finir.
  const r = reserve(65, 1000, { cuve: 50, bas: 10, la: 25 }); assert.equal(r.n, 2);
  assert.equal(id([s(1, 150, 1.9), s(2, 600, 1.5)], r, 1000), 1);
});
test('ranger : le meilleur choix en tête, la moins chère juste après (3.141.0)', () => {
  const l = [[1, 74, 12], [2, 75, 2], [3, 74.5, 9]].map(([id, eur, min]) => ({ id, eur, min })), t = (seuil, sur) => ranger(l, x => x.eur, x => x.min, seuil, sur).map(x => x.id);
  assert.deepEqual(t(4), [2, 1, 3]); assert.deepEqual(t(), [1, 3, 2]); assert.deepEqual(t(4, x => x.id !== 2), [3, 1, 2], 'en tête, une qui le peut');
  assert.deepEqual(t(4, () => false), [2, 1, 3], 's\'il n\'y en a pas, la meilleure'); assert.deepEqual(ranger([], x => x, x => x, 4), []);
});
test('aCocher : les minutes du détour comptent au seuil d\'économie (3.140.0)', () => {
  const s = (id, prix, min) => ({ id, km: 100, min, horaires: false, gain: 40 * (2 - prix) }), arret = { n: 1, min: 0, max: 230, plein: 600 }, id = (l, seuil) => aCocher(l, { arret, km: 640, seuil }).id;
  const l = [s(1, 1.868, 0), s(2, 1.843, 6)];   // 1 € de moins pour 6 min
  assert.equal(id(l, 4), 1); assert.equal(id(l, 10), 2); assert.equal(id(l), 2);
  assert.equal(id([s(1, 1.95, 0), s(2, 1.85, 6)], 4), 2, '4 € pour 6 min : ça les vaut');
  assert.equal(id([s(1, 1.95, 0), s(2, 1.6, LOIN_MIN + 1)], 4), 1, 'jamais plus de 10 min');
});
test('stationsUtiles : celle à cocher et la moins chère, même dans la même portion (3.140.0)', () => {
  const l = [st(1, 60, 0.1, 1.868), st(2, 64, 3, 1.84), st(3, 150, 0.1, 1.95)], arret = { n: 1, min: 0, max: 190, plein: 600 }, d = new Map([[1, { km: 0, min: 0 }], [2, { km: 0.5, min: 7 }], [3, { km: 0, min: 0 }]]);
  const ids = stationsUtiles({ pts }, l, { prixRef: 1.9, seuil: 4, arret, detours: d }).map(x => x.id); assert.ok(ids.includes(1) && ids.includes(2), String(ids));
});
