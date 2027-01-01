// Trajets favoris et récents (trajets.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { noterTrajet, historique, nommerPosition, GARDEE, lireFavoris, rangFavori, basculerFavori, renommerFavori, nomAffiche, MAX_NOM, lieuxRecents, lireTrajets, nomCourt, cleTrajet, ICI, ICI_A_LIRE, MAX_TRAJETS, departConnu, noterDepartConnu, lireDeparts, MAX_DEPARTS } from '../trajets.js';

const L = { t: { name: 'Toulouse (Haute-Garonne)', lat: 43.6045, lon: 1.444 }, l: { name: 'Lyon (Rhône)', lat: 45.7578, lon: 4.832 }, p: { name: 'Pau', lat: 43.2951, lon: -0.3708 }, n: { name: 'Nîmes', lat: 43.8367, lon: 4.3601 }, ici: { name: ICI, lat: 44, lon: 1 } };
const va = l => l.map(t => `${nomCourt(t.from.name)}>${nomCourt(t.to.name)}`);
test('historique : le dernier cherché en tête, une fois chacun, sans celui déjà saisi', () => {
  let l = noterTrajet([], L.t, L.l, 1); l = noterTrajet(l, L.p, L.n, 2); l = noterTrajet(l, { ...L.t, lat: 43.60451 }, L.l, 3);
  assert.deepEqual(va(l), ['Toulouse>Lyon', 'Pau>Nîmes']); assert.equal(l[0].t, 3);
  assert.deepEqual(va(historique(l)), ['Toulouse>Lyon', 'Pau>Nîmes']); assert.deepEqual(va(historique(l, { from: L.t, to: L.l })), ['Pau>Nîmes']); assert.deepEqual(historique([]), []);
});
test('« Ma position » : un seul trajet, où qu\'on soit', () => {
  const l = noterTrajet(noterTrajet([], L.ici, L.l, 1), { ...L.ici, lat: 47 }, L.l, 2);
  assert.equal(l.length, 1); assert.equal(cleTrajet(l[0]).split('>')[0], 'ici');
});
test('favoris : des destinations, dans l\'ordre où on les ajoute, avec un nom à soi (3.148.0)', () => {
  let f = basculerFavori(basculerFavori([], L.l), L.n); assert.deepEqual(f.map(x => x.name), [L.l.name, L.n.name]);
  assert.equal(rangFavori(f, { ...L.n, lat: L.n.lat + 0.0001 }), 1, 'à 100 m près');
  f = renommerFavori(f, 1, '  Chez des amis de toujours '); assert.equal(f[1].nom.length, MAX_NOM); assert.equal(nomAffiche(f, L.n), 'Chez des amis de tou'); assert.equal(nomAffiche(f, L.l), 'Lyon'); assert.equal(nomAffiche(f, L.t), 'Toulouse');
  assert.equal(renommerFavori(f, 1, ' ')[1].nom, undefined, 'vide : le nom du lieu revient'); assert.equal(renommerFavori(f, 0, 'Lyon')[0].nom, undefined);
  assert.deepEqual(basculerFavori(f, L.l).map(x => x.name), [L.n.name]);
  assert.deepEqual(lireFavoris([null, { name: 'x' }, L.t]), [L.t]); assert.deepEqual(lireFavoris([], [{ from: L.t, to: L.l, fav: true }]), [], 'vidés : ils ne reviennent pas');
  assert.deepEqual(lireFavoris(null, [{ from: L.t, to: L.l, fav: true }, { from: L.p, to: L.l, fav: true }, { from: L.t, to: L.n }, { from: L.t, to: L.ici, fav: true }]).map(x => x.name), [L.l.name], 'les trajets épinglés d\'avant : leur destination');
});
test('l\'historique dit d\'où l\'on avait cherché (3.148.0)', () => {
  const V = [['Toulouse', 43.6045, 1.444], ['Auch', 43.645, 0.586], ['Le Puy', 45.043, 3.885]], n = (lat, lon) => nommerPosition({ name: ICI, lat, lon }, V);
  assert.deepEqual(n(43.61, 1.45), { name: `Toulouse${GARDEE}`, lat: 43.61, lon: 1.45 }, 'le point reste exact'); assert.equal(nomCourt(n(43.61, 1.45).name), 'Toulouse');
  assert.equal(n(43.7, 1.444).name, `Près de Toulouse${GARDEE}`); assert.equal(n(43.75, 0.586).name, `Près d'Auch${GARDEE}`); assert.equal(n(45.1, 3.885).name, `Près du Puy${GARDEE}`);
  assert.equal(n(47, -3).name, ICI); assert.equal(nommerPosition(ICI_A_LIRE, V), ICI_A_LIRE); assert.equal(nommerPosition(L.l, V), L.l);
  assert.deepEqual(lieuxRecents(noterTrajet([], n(43.61, 1.45), L.l, 1)).map(x => x.name), [L.l.name], 'pas proposée comme une ville');
});
test('liste pleine : les plus vieux partent', () => {
  let l = []; for (let i = 1; i <= 40; i++) l = noterTrajet(l, L.t, { name: `V${i}`, lat: 44 + i / 10, lon: 2 }, i);
  assert.equal(l.length, MAX_TRAJETS); assert.equal(l[0].to.name, 'V40'); assert.equal(l.at(-1).to.name, 'V11');
});
test('lieux récents : filtrés par le début d\'un mot, accents ignorés', () => {
  const l = noterTrajet(noterTrajet(noterTrajet([], L.t, L.l, 1), L.p, L.n, 2), L.ici, L.l, 3), noms = (...a) => lieuxRecents(l, ...a).map(x => nomCourt(x.name));
  assert.deepEqual(noms(), ['Lyon', 'Nîmes', 'Pau', 'Toulouse']); assert.deepEqual(noms('ni'), ['Nîmes']); assert.deepEqual(noms('ouse'), []);
  assert.deepEqual(noms('', { sauf: [L.l.name], n: 2 }), ['Nîmes', 'Pau']);
});
test('liste abîmée : ignorée', () => { assert.deepEqual(lireTrajets('x'), []); assert.deepEqual(lireTrajets([null, {}, { from: L.t }, { from: L.t, to: { name: 'x', lat: null, lon: 2 } }]), []); assert.equal(lireTrajets([{ from: L.t, to: L.l }]).length, 1); });
test('« Ma position » tout près d\'un départ connu : le même point, pour que les réponses gardées servent (3.78.0)', () => {
  const ici = { name: ICI, lat: 43.6, lon: 1.44, t: 9 }, loin = L.l, l = noterDepartConnu([], ici, loin), a = m => ({ ...ici, lat: +(43.6 + m / 111200).toFixed(5), t: 10 });
  assert.deepEqual(departConnu(l, a(900), loin), { ...ici, t: 10 }, 'grand trajet : à 1 km près');
  assert.deepEqual(departConnu(l, a(1100), loin), a(1100));
  const pres = { name: 'Albi', lat: 43.7, lon: 1.6 };   // 17 km : à 340 m près
  assert.equal(departConnu(l, a(300), pres).lat, 43.6); assert.equal(departConnu(l, a(400), pres).lat, a(400).lat);
  const voisin = { name: 'x', lat: 43.62, lon: 1.44 };   // 2 km : 150 m
  assert.equal(departConnu(l, a(120), voisin).lat, 43.6); assert.equal(departConnu(l, a(200), voisin).lat, a(200).lat);
  // Deux départs proches : celui qui a déjà servi pour ce trajet passe avant le plus proche.
  const deux = noterDepartConnu(l, a(300), pres);
  assert.equal(departConnu(deux, a(290), loin).lat, 43.6); assert.equal(departConnu(deux, a(290), pres).lat, a(300).lat);
});
test('départs connus : sans doublon, vingt au plus, liste abîmée ignorée', () => {
  let l = []; for (let i = 0; i < 30; i++) l = noterDepartConnu(l, { lat: 44 + i, lon: 2 }, L.l);
  assert.equal(l.length, MAX_DEPARTS); assert.equal(l[0].lat, 73); assert.equal(noterDepartConnu(l, l[3], L.l).length, MAX_DEPARTS);
  assert.deepEqual(lireDeparts('x'), []); assert.deepEqual(lireDeparts([null, {}, { lat: null, lon: 1 }, { lat: 1, lon: 2 }]), [{ lat: 1, lon: 2 }]);
});

test('« Ma position » pas encore lue : toujours à relire, et l\'historique la garde (3.145.0)', () => {
  assert.equal(ICI_A_LIRE.name, ICI); assert.equal(ICI_A_LIRE.t, 0);
  const l = lireTrajets(JSON.parse(JSON.stringify(noterTrajet([], ICI_A_LIRE, L.l))));
  assert.equal(l.length, 1); assert.equal(cleTrajet(l[0]), cleTrajet({ from: L.ici, to: L.l }));   // le même trajet qu'une fois lue
});
