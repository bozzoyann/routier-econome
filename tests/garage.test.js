// Véhicules (garage.js) : conso d'après le type ou la moyenne, ordre de la liste, raccourcis.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TYPES, vehiculeMoyen, estMoyen, estimeDe, enDetail, detailRegle, basculerDetail, ramener, consoMoyenne, raccourcis, nomLibre, reprendreReservoir, lienVoiture, voitureDuLien, MELANGE, CONSOS } from '../garage.js';
import { PROFILS_TYPES, DEF } from '../cost.js';
import { partage } from '../jauge.js';

const T = Object.fromEntries(PROFILS_TYPES.map(t => [t.nom, t]));
test('véhicule moyen : les profils types se retrouvent', () => {
  for (const [nom, g, c] of [['Citadine essence', 'citadine', 'SP95-E10'], ['Compacte essence', 'compacte', 'SP98'], ['Compacte diesel', 'compacte', 'Gazole'], ['SUV essence', 'suv', 'SP95-E10'], ['SUV diesel', 'suv', 'Gazole'], ['Fourgon diesel', 'fourgon', 'Gazole'], ['Électrique (essai)', 'compacte', 'Électrique']]) {
    const m = vehiculeMoyen(g, c); for (const k of CONSOS) assert.ok(Math.abs(m[k] - T[nom][k]) < 0.051, `${nom} ${k} : ${m[k]}`);
  }
  assert.ok(vehiculeMoyen('suv', 'Gazole').croute < T['SUV essence'].croute); assert.ok(vehiculeMoyen('compacte', 'E85').croute > DEF.croute * 1.2);
  assert.ok(vehiculeMoyen('ludospace', 'SP95-E10').cauto > DEF.cauto && vehiculeMoyen('ludospace', 'SP95-E10').cauto < T['SUV essence'].cauto);
  assert.equal(vehiculeMoyen('compacte', 'Électrique').usure, 0.055);
  assert.deepEqual(vehiculeMoyen(undefined, 'SP95-E10'), vehiculeMoyen('compacte', 'SP95-E10'));
});
test('chiffres moyens : reconnus tant qu\'on n\'y touche pas', () => {
  assert.ok(estMoyen(T['Compacte essence'], 'compacte', 'SP95-E10')); assert.ok(!estMoyen({ ...T['Compacte essence'], croute: 5 }, 'compacte', 'SP95-E10'));
  assert.ok(!estMoyen(T['Compacte turbo 115 ch'], 'compacte', 'SP95-E10'));
});
test('moyenne de l\'ordinateur de bord : les trois consos suivent, leur rapport reste', () => {
  assert.ok(Math.abs(Object.values(MELANGE).reduce((a, b) => a + b) - 1) < 1e-9);
  const p = T['Compacte essence'], r = ramener(p, 5.5);
  assert.ok(Math.abs(consoMoyenne(r) - 5.5) < 0.06); assert.ok(r.cville > r.cauto && r.cauto > r.croute);
  assert.deepEqual(ramener(p, NaN), { cville: p.cville, croute: p.croute, cauto: p.cauto }); assert.deepEqual(ramener(p, 0), ramener(p, NaN));
});
test('véhicules types à l\'ajout : tous au catalogue, chacun un gabarit et une énergie', () => {
  assert.equal(TYPES.length, 9); assert.ok(TYPES.every(Boolean));
  assert.ok(TYPES.every(t => t.nom.includes(' ')));   // « SUV diesel » : le gabarit, puis l'énergie sur la seconde ligne de la tuile
});
test('raccourcis : celui qui sert, les derniers utilisés, puis les autres ; choisir ne déplace rien', () => {
  const l = [1, 2, 3, 4, 5].map(i => ({ id: `v${i}` })), ids = (...a) => raccourcis(l, ...a).map(p => p.id);
  assert.deepEqual(ids('v1'), ['v1', 'v2', 'v3']); assert.deepEqual(ids('v5', ['v5', 'v2']), ['v1', 'v2', 'v5']);
  assert.deepEqual(ids('v2', ['v2', 'v5']), ['v1', 'v2', 'v5']);
  assert.deepEqual(ids('inconnu', ['parti', 'v4'], 2), ['v1', 'v4']); assert.deepEqual(ids(null, ['v3'], 1), ['v3']); assert.deepEqual(raccourcis([], null), []);
});
test('nom libre : jamais celui d\'un autre véhicule', () => {
  assert.equal(nomLibre('SUV diesel'), 'SUV diesel'); assert.equal(nomLibre('Compacte essence', ['compacte essence ', 'Compacte essence 2']), 'Compacte essence 3');
});
test('lien privé : la voiture y va et en revient, un lien fabriqué ne passe pas', () => {
  const E = ['SP95-E10', 'Gazole'], v = { id: 'x', nom: 'La mienne & co', carbu: 'SP95-E10', cville: 7, croute: 6, cauto: 7.6, usure: 0.09, wiz: {} };
  assert.deepEqual(voitureDuLien(`https://exemple.fr/#cle=abc${lienVoiture(v)}`, E), { nom: 'La mienne & co', gabarit: 'compacte', carbu: 'SP95-E10', cville: 7, croute: 6, cauto: 7.6, usure: 0.09 });
  const faux = l => voitureDuLien(`#voiture=${encodeURIComponent(JSON.stringify(l))}`, E);
  assert.ok(faux(['a', 'suv', 'Gazole', 1, 2, 3, 0.1]));
  for (const l of [['', 'suv', 'Gazole', 1, 2, 3, 0.1], ['a', 'toString', 'Gazole', 1, 2, 3, 0.1], ['a', 'suv', 'Charbon', 1, 2, 3, 0.1], ['a', 'suv', 'Gazole', -1, 2, 3, 0.1], ['a', 'suv', 'Gazole', '<b>', 2, 3, 0.1], ['a', 'suv', 'Gazole', 1, 2, 3], {}]) assert.equal(faux(l), null);
  for (const x of ['', undefined, '#cle=abc', '#voiture=%', '#voiture=[']) assert.equal(voitureDuLien(x, E), null);
});
test('estimation : ville, route et autoroute suivent la moyenne, jusqu\'à ce qu\'une main les règle (3.127.0)', () => {
  for (const t of TYPES) { assert.ok(estimeDe(t), t.nom); for (const m of [4, 5.5, 6.8, 9, 12]) assert.ok(estimeDe({ ...t, ...ramener(estimeDe(t), m) }), `${t.nom} à ${m}`); }
  assert.ok(estimeDe({ gabarit: 'suv', carbu: 'E85', ...vehiculeMoyen('suv', 'E85') })); assert.ok(estimeDe({ ...TYPES[0], gabarit: undefined }));
  assert.equal(estimeDe({ ...TYPES[0], cauto: 9 }), null);
  // La saisie part du véhicule type, pas des chiffres déjà arrondis : « 12 » passe par « 1 ».
  const c = TYPES[0]; assert.deepEqual(ramener(estimeDe({ ...c, ...ramener(c, 6.8) }), 12), ramener(c, 12));
});
test('moyenne ou détail : déplier et replier choisissent, sans rien perdre (3.129.0)', () => {
  const v = p => CONSOS.map(k => p[k]), t = TYPES[2], p = { ...t };
  assert.equal(enDetail(p), false); basculerDetail(p); assert.equal(p.detail, true); assert.deepEqual(v(p), v(t));   // déplié : l'estimation, à ajuster
  basculerDetail(p); assert.deepEqual([v(p), p.regle, p.detail], [v(t), undefined, false]);   // rien touché : rien retenu
  basculerDetail(p); assert.equal(detailRegle(p), false); p.cauto = 9; assert.equal(detailRegle(p), true); basculerDetail(p); assert.equal(detailRegle(p), false, 'replié : rien à confirmer'); assert.deepEqual(v(p), v(t), 'replié : l\'estimation d\'avant');
  basculerDetail(p); assert.equal(p.cauto, 9, 'redéplié : ses chiffres reviennent');
  // Une voiture réglée à la main avant cette version : dépliée, chiffres intacts ; repliée, même moyenne ; redépliée, tout revient.
  const vieux = { gabarit: 'compacte', carbu: 'SP95-E10', cville: 7.7, croute: 5.7, cauto: 9 }, avant = v(vieux);
  assert.equal(enDetail(vieux), true); assert.equal(detailRegle(vieux), true); assert.deepEqual(v(vieux), avant); const m = consoMoyenne(vieux);
  basculerDetail(vieux); assert.ok(estimeDe(vieux)); assert.ok(Math.abs(consoMoyenne(vieux) - m) < 0.06); basculerDetail(vieux); assert.deepEqual(v(vieux), avant);
});

test('réservoir : l\'ancien « Un plein » reste le même, dans un réservoir un peu plus grand (3.133.0)', () => {
  const p = x => { reprendreReservoir(x); return x; };
  assert.deepEqual(p({ litres: 40 }), { cuve: DEF.cuve, reste: DEF.reste }); assert.deepEqual(p({ litres: 30 }), { cuve: 38, reste: 20 });
  for (const litres of [12, 30, 40, 55, 70]) { const { cuve, reste } = p({ litres }); assert.equal(partage(cuve, reste)[1], litres); }
  assert.deepEqual(p({ cuve: 60, reste: 50 }), { cuve: 60, reste: 50 }); assert.deepEqual(p({ nom: 'X' }), { nom: 'X' });
});
