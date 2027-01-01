// Trouver une station autour d'un lieu (3.115.0, autour.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { urlAutour, lireAutour, aMesurer, corpsTemps, lireTemps, lireLieux, poserHoraires, lireAllerRetour, chiffrer, classer, aSuivre, utiles } from '../autour.js';
import { lireHoraires, ouverture } from '../stations.js';

const jour = (id, h, ferme = '') => ({ '@id': String(id), '@ferme': ferme, ...(h ? { horaire: h.length > 1 ? h.map(un) : un(h[0]) } : {}) }), un = ([a, b]) => ({ '@ouverture': a, '@fermeture': b });
const texte = JSON.stringify({ jour: [jour(1, [['07.00', '12.00'], ['14.00', '19.30']]), jour(2, [['08.00', '01.00']]), jour(3, null), jour(7, null, '1')] });
const lundi = (h, m = 0, j = 0) => +new Date(2026, 5, 15 + j, h, m);   // lundi 15 juin 2026
const st = (id, prix, aller, retour, km, o = {}) => ({ id, prix, p: [43.6, 1.44 + id / 100], temps: { aller, retour, km }, h24: true, jours: {}, ...o });

test('la requête : prix récent, hors autoroute, autour du lieu ; rien pour l\'électrique', () => {
  const u = decodeURIComponent(urlAutour('Gazole', { lat: 43.6, lon: 1.44 }, 15)).replace(/\+/g, ' ');
  assert.match(u, /gazole_prix > 0 and gazole_maj >= now\(days=-4\) and pop != 'A' and within_distance\(geom, geom'POINT\(1\.4400 43\.6000\)', 15km\)/);
  assert.equal(urlAutour('Électrique', { lat: 1, lon: 1 }), null);
});
test('la réponse : noms lisibles, et une station inscrite deux fois ne compte qu\'une', () => {
  const x = (id, lat, p) => ({ id, ville: 'SAINT-PRIEST', adresse: '12 bis RUE DE LA GARE', geom: { lat, lon: 1 }, p, m: '2026-06-15T00:01:00+00:00', h: 'Non', horaires: null });
  const l = lireAutour({ results: [x(1, 43, 1.8), x(2, 43.0002, 1.8), x(3, 43.0002, 1.9), x(4, 43.1, null)] });
  assert.deepEqual(l.map(s => s.id), [1, 3]); assert.equal(l[0].ville, 'Saint-Priest'); assert.equal(l[0].rue, 'rue de la Gare');
  assert.deepEqual(lireAutour(null), []);
});
test('horaires de l\'État : coupure de midi, nuit, jour fermé, jour inconnu', () => {
  assert.deepEqual(lireHoraires(texte), { 1: [[420, 720], [840, 1170]], 2: [[480, 1500]], 7: [] }); assert.deepEqual(lireHoraires('?'), {}); assert.deepEqual(lireHoraires(null), {});
  const s = { jours: lireHoraires(texte) }, e = (...a) => ouverture(s, lundi(...a)).etat;
  assert.equal(e(8), 'ouvert'); assert.equal(ouverture(s, lundi(8)).fin, lundi(12)); assert.equal(e(13), 'ferme'); assert.equal(e(0, 30, 2), 'ouvert');   // mardi soir, passé minuit
  assert.equal(e(10, 0, 2), 'inconnu'); assert.equal(e(10, 0, 6), 'ferme'); assert.deepEqual(ouverture({ h24: true }, lundi(3)), { etat: 'ouvert', fin: null });
  assert.equal(ouverture({ jours: { 5: [[420, 1200]] } }, +new Date(2026, 11, 25, 10)).etat, 'inconnu');   // Noël, un vendredi
});
test('horaires de TomTom : posés sur la station la plus proche, après ceux de l\'État', () => {
  const h = (a, b) => ({ startTime: { date: '2026-06-15', hour: a, minute: 0 }, endTime: { date: '2026-06-15', hour: b, minute: 0 } });
  const lieu = (lat, r) => ({ position: { lat, lon: 1 }, poi: { openingHours: { timeRanges: r } } }), l = [{ id: 1, p: [43, 1] }, { id: 2, p: [43.002, 1] }, { id: 3, p: [43.1, 1] }];
  poserHoraires(l, lireLieux({ results: [lieu(43.0009, [h(9, 10)]), lieu(43.0001, [h(6, 21)]), { position: { lat: 43, lon: 1 }, poi: {} }] }));
  assert.equal(ouverture(l[0], lundi(8)).etat, 'ouvert'); assert.equal(ouverture(l[0], lundi(22)).etat, 'ferme'); assert.equal(ouverture(l[1], lundi(8)).etat, 'inconnu'); assert.equal(ouverture(l[2], lundi(8)).etat, 'inconnu');
});
test('à mesurer : les plus proches et les moins chères, sans les fermées, vingt au plus', () => {
  const l = Array.from({ length: 40 }, (_, i) => ({ id: i, prix: 2 - i / 100, p: [43.6 + i / 100, 1.44], h24: i !== 0, jours: i ? {} : { 1: [] } }));
  const m = aMesurer(l, { lat: 43.6, lon: 1.44 }, { litres: 40, kmCout: 0.2, t: lundi(9) }).map(s => s.id);
  assert.equal(m.length, 20); assert.ok(!m.includes(0) && m.includes(1)); assert.equal(new Set(m).size, 20);
});
test('temps : deux tableaux de moins de cent couples, une station inaccessible est écartée', () => {
  const [a, r] = corpsTemps({ lat: 43.6, lon: 1.44 }, [st(1), st(2)]).map(x => JSON.parse(x));
  assert.deepEqual([a.sources.length, a.targets.length, r.sources.length, r.targets.length], [1, 2, 2, 1]); assert.equal(a.costing_options.auto.use_tolls, 0);
  const c = (time, distance) => ({ time, distance });
  assert.deepEqual(lireTemps({ sources_to_targets: [[c(300, 2), c(null, null)]] }, { sources_to_targets: [[c(360, 3)], [c(60, 1)]] }, 2), [{ aller: 5, retour: 6, km: 5 }, null]);
  assert.equal(lireTemps(null, {}, 2), null);
  const leg = (s, m) => ({ summary: { travelTimeInSeconds: s, lengthInMeters: m } });
  assert.deepEqual(lireAllerRetour({ routes: [{ legs: [leg(600, 5000), leg(300, 4000)] }] }), { aller: 10, retour: 5, km: 9, trace: null }); assert.equal(lireAllerRetour({}), null);
});
test('rentable : le détour se paie ; rapide : les minutes ; des horaires inconnus ne passent jamais devant', () => {
  const o = { litres: 40, kmCout: 0.2, t: lundi(9) }, l = [st(1, 1.9, 2, 2, 2), st(2, 1.8, 10, 10, 10), st(3, 1.75, 30, 30, 50), st(4, 1.7, 1, 1, 1, { h24: false }), st(5, 1.5, 1, 1, 1, { h24: false, jours: { 1: [] } })];
  const c = chiffrer(l, o); assert.ok(!c.some(x => x.s.id === 5), 'fermée');
  assert.deepEqual(classer(c, 'rentable').map(x => x.s.id), [2, 4, 1, 3]); assert.deepEqual(classer(c, 'rapide').map(x => x.s.id), [1, 4, 2, 3]);
  assert.deepEqual(classer(c.filter(x => x.s.id === 4), 'rapide').map(x => x.s.id), [4]);
  assert.equal(classer(c, 'rentable')[0].eur, 74);
});
test('trafic : la gagnante de chaque mode d\'abord, et les autres suivent le même ralentissement', () => {
  const o = { litres: 40, kmCout: 0.2, t: lundi(9) }, l = [st(1, 1.9, 2, 2, 2), st(2, 1.8, 10, 10, 10), st(3, 1.75, 30, 30, 50)], vues = new Set();
  assert.equal(aSuivre(chiffrer(l, o), vues).id, 2); vues.add(2); l[1].vrai = { aller: 20, retour: 20, km: 10 };
  assert.equal(chiffrer(l, o).find(x => x.s.id === 1).min, 8);
  assert.equal(aSuivre(chiffrer(l, o), vues).id, 1); for (const i of [1, 3]) vues.add(i); assert.equal(aSuivre(chiffrer(l, o), vues), null);
});

test('rentable : le prix du plein et du détour ; à quelques centimes, la plus rapide (3.133.0)', () => {
  const l = [{ s: { id: 1 }, eur: 50, min: 10, ouv: { etat: 'ouvert' } }, { s: { id: 2 }, eur: 50.04, min: 8, ouv: { etat: 'ouvert' } }, { s: { id: 3 }, eur: 45, min: 20, ouv: { etat: 'ouvert' } }], ids = m => classer(l, m).map(x => x.s.id);
  assert.deepEqual(ids('rentable'), [3, 2, 1]); assert.deepEqual(classer(l.slice(0, 2), 'rentable').map(x => x.s.id), [2, 1]); assert.deepEqual(ids('rapide'), [2, 1, 3]);
  // Au seuil d'économie (3.141.0) : 5 € pour 12 min, oui à 1 € pour 4 min, non à 1 € pour 2 min.
  assert.deepEqual([4, 2].map(s => classer(l, 'rentable', s)[0].s.id), [3, 2]); l[2].ouv = { etat: 'inconnu' }; assert.equal(classer(l, 'rentable', 4)[0].s.id, 2);
});

test('plus chère et plus loin que la plus rapide ouverte à l\'arrivée : pas montrée, sauf une seule ouverte 24 h/24 (3.118.0)', () => {
  const x = (id, eur, min, ouv = { etat: 'ouvert', fin: null }) => ({ s: { id }, eur, min, ouv }), tard = { etat: 'ouvert', fin: 9e12 }, ids = l => utiles(l).map(o => o.s.id);
  assert.deepEqual(ids([x(1, 50, 5), x(2, 51, 9), x(3, 48, 12), x(4, 50, 5)]), [1, 3]);
  assert.deepEqual(ids([x(1, 50, 5, tard), x(2, 51, 9, tard), x(3, 52, 12), x(4, 52.5, 9)]), [1, 3]);   // une ouverte 24 h/24 : la moins chère
  assert.deepEqual(ids([x(1, 50, 5, tard), x(2, 51, 9), x(3, 48, 12)]), [1, 3]);                      // déjà une
  assert.deepEqual(ids([x(1, 50, 5, { etat: 'inconnu' }), x(2, 51, 9), x(3, 52, 12)]), [1, 2]);
});
