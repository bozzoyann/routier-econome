import { test } from 'node:test';
import assert from 'node:assert/strict';
import { refDe, rues, troncons, petitesKm, texteSigne } from '../cost.js';
import { villesCarte, direction, nomPeage, peagesPlaces, lirePanneaux, lireBourgs, feuilleRoute, feuilleRues, minutesA, numSortie, routesLues, memeCap, villesEtape, poserArrets } from '../etapes.js';
import { joindre } from '../mixtes.js';
import { reseau, transitsTrajet } from '../tickets.js';

// Manœuvre fictive : longueur en km, noms, indices dans le tracé, panneau éventuel.
const m = (length, names, b, e, extra = {}) => ({ length, street_names: names, begin_shape_index: b, end_shape_index: e, ...extra });
const panneau = (vers, num) => ({ sign: { ...(vers ? { exit_toward_elements: [{ text: vers }] } : {}), ...(num ? { exit_number_elements: [{ text: num }] } : {}) } });

test('refDe : autoroute avant nationale avant départementale ; null sans numéro', () => {
  assert.equal(refDe({ street_names: ['N 1014', 'A 13'] }), 'A13');
  assert.equal(refDe({ street_names: ['D 960', 'N 249'] }), 'N249');
  assert.equal(refDe({ street_names: ['A 89', 'E 70'] }), 'A89');
  assert.equal(refDe({ street_names: ['Rue de la Gare'] }), null);
  assert.equal(refDe({}), null);
});

// Départ en ville, bretelle vers l'A10, sortie 24, D960, puis rues de l'arrivée.
const man = [
  m(2, ['Rue du Départ'], 0, 2),
  m(0.5, [], 2, 3, panneau('Bordeaux')),                       // bretelle d'entrée
  m(100, ['A 10', 'E 5'], 3, 10, { highway: true }),
  m(15, ['A 10'], 10, 12, { highway: true }),
  m(0.8, [], 12, 13, panneau('Cholet', '24')),                  // bretelle de sortie
  m(1, ['D 20'], 13, 14),                                       // court raccord
  m(70, ['D 960'], 14, 20),
  m(1.5, ['Rue de l\'Arrivée'], 20, 21)
];

test('troncons : regroupe par numéro, retient la direction et la sortie', () => {
  const t = troncons(man);
  assert.deepEqual(t.map(x => x.ref), [null, 'A10', 'D20', 'D960']);
  const a10 = t[1];
  assert.equal(a10.km, 115.8);                 // l'A10 et la bretelle de sortie
  assert.equal(a10.i0, 3); assert.equal(a10.i1, 13);
  assert.equal(a10.auto, true);
  assert.equal(a10.vers, 'Bordeaux');          // panneau de la bretelle d'entrée
  assert.equal(a10.sortie, '24');
  assert.equal(t[2].vers, 'Cholet');           // panneau de la bretelle de sortie
  assert.equal(t[3].km, 71.5);                 // rues de l'arrivée rattachées
});

test('texteSigne : saute les directions qui ne nomment aucun lieu', () => {
  assert.equal(texteSigne([{ text: 'Toutes Directions' }, { text: 'Cholet' }]), 'Cholet');
  for (const g of ['Toutes directions', 'Autres Directions', 'Centre-Ville', 'Centre', 'Gare SNCF', 'Hôpital', 'Z.I. Nord', 'ZA des Landes', "Zone d'activités"])
    assert.equal(texteSigne([{ text: g }]), null, g);
  assert.equal(texteSigne([{ text: 'Centre-Bretagne' }]), 'Centre-Bretagne');   // un vrai nom qui commence pareil
  assert.equal(texteSigne([{ text: 'Zanzibar' }]), 'Zanzibar');
  assert.equal(texteSigne([{ text: 'A 75' }]), 'A75');
});

test('troncons : un panneau « Toutes directions » ne donne pas de direction', () => {
  const t = troncons([m(2, ['Rue A'], 0, 1), m(0.5, [], 1, 2, panneau('Toutes Directions')), m(40, ['D 960'], 2, 9)]);
  assert.equal(t.at(-1).vers, null);
});

test('troncons : tous les lieux du panneau, dans l\'ordre, sans les mentions générales (3.67.1)', () => {
  const noms = l => ({ sign: { exit_toward_elements: l.map(text => ({ text })) } });
  const t = troncons([m(10, ['A 1'], 0, 1), m(0.5, [], 1, 2, noms(['Bourg', 'Toutes directions', 'Pont', 'Centre-ville', 'Val'])), m(40, ['A 2'], 2, 9)]);
  assert.equal(t[1].vers, 'Bourg | Pont | Val');
});

// Tracé fictif à l'équateur : un point tous les 0,01° de longitude (≈ 1,11 km).
const pts = Array.from({ length: 22 }, (_, j) => [0, j * 0.01]);

test('villesCarte : les plus peuplées d\'abord, espacées, loin des bouts (3.76.0)', () => {
  const loin = Array.from({ length: 22 }, (_, j) => [0, j * 0.1]);   // 0° à 2,1° de longitude, environ 233 km
  const villes = [
    ['Depart', 0, 0.01, 900000],      // au départ : ignorée
    ['Banlieue', 0.01, 0.15, 500000], // à 17 km du départ, moins de 8 % du trajet : ignorée
    ['Voisine', 0.01, 0.85, 250000],  // à 6 km de Beta, moins peuplée : écartée (villes espacées de 10 % du trajet)
    ['Alpha', 0.01, 0.4, 60000], ['Beta', 0.01, 0.8, 300000], ['Gamma', 0.02, 1.2, 40000],
    ['Delta', 0.01, 1.5, 120000], ['Epsilon', 0.01, 1.8, 20000], ['Loin', 1, 1, 2000000]
  ];
  const noms = o => villesCarte({ pts: loin }, { villes, ...o }).map(v => v.nom);
  assert.deepEqual(noms({ max: 4 }), ['Beta', 'Delta', 'Alpha', 'Gamma']);
  assert.deepEqual(noms(), ['Beta', 'Delta', 'Alpha', 'Gamma', 'Epsilon'], 'la fin du trajet, longue et vide, reçoit la sienne');
  assert.deepEqual(noms({ grandes: 1, max: 1 }), ['Beta']);
  assert.deepEqual(villesCarte({ pts: loin }, { villes })[0].ps, [[0, 0.8]], 'le point est sur le tracé, à la hauteur de la ville');
  assert.deepEqual(villesCarte({ pts: [] }), []);
});

test('villesCarte : un bourg au milieu de chaque long trou, sept noms au plus (3.76.0)', () => {
  const bourg = (nom, km) => villeA(nom, km, 0).slice(0, 3), r = { pts: est(400) }, villes = [villeA('Cité', 100, 90000)];
  // Trou de 300 km après Cité : le plus gros bourg de sa moitié centrale (175 à 325 km), puis on recommence de part et d'autre.
  const bourgs = [bourg('Gros', 110), bourg('Milieu', 220), bourg('Petit', 250), bourg('Suite', 310)];
  assert.deepEqual(villesCarte(r, { villes, bourgs }).map(v => v.nom), ['Cité', 'Milieu', 'Suite', 'Petit']);
  assert.deepEqual(villesCarte(r, { villes }).map(v => v.nom), ['Cité'], 'sans la liste des bourgs, les villes seules');
  assert.equal(villesCarte(r, { villes: [], bourgs: Array.from({ length: 79 }, (_, i) => bourg(`B${i}`, 5 * i + 5)), max: 3 }).length, 3);
});

test('villesCarte : la route prise à la hauteur de la ville, pas le bout de rocade', () => {
  const r = trajet([['A1', 190], ['N844', 10], ['A2', 100], [null, 100, { e: 'E99' }]]), refs = villesCarte(r, { villes: [villeA('Cité', 195, 90000), villeA('Bourg', 340, 30000)] }).map(v => [v.nom, v.ref]);
  assert.deepEqual(refs, [['Cité', 'A1'], ['Bourg', 'E99']], 'et son numéro européen, faute de mieux');
  assert.equal(villesCarte({ pts: est(400) }, { villes: [villeA('Cité', 195, 90000)] })[0].ref, null);
});

test('villesCarte : la métropole contournée, pas sa banlieue', () => {
  const r = { pts: est(400) }, loin = (nom, km, nord, pop) => { const v = villeA(nom, km, pop); v[1] += nord / 111.2; return v; };
  assert.deepEqual(villesCarte(r, { villes: [loin('Métropole', 200, 8, 300000), loin('Banlieue', 195, 2, 50000), loin('Trop loin', 100, 8, 50000)] }).map(v => v.nom), ['Métropole']);
});

test('villesCarte : en Suisse, aucune ville française d\'en face', () => {
  const pts = Array.from({ length: 41 }, (_, i) => [46.2 + i * 0.02, 6.1 + i * 0.03]), en = parLa => villesCarte({ pts }, { villes: [['Bord', ...pts[parLa], 50000]] }).length;
  assert.equal(en(20), 0);
});

test('bourgs-data : les bourgs de la carte, sans les villes repères ni les banlieues', async () => {
  const { BOURGS } = await import('../bourgs-data.js'), { VILLES } = await import('../villes-data.js'), noms = new Set(BOURGS.map(b => b[0]));
  assert.ok(BOURGS.length > 1500 && BOURGS.every(([n, la, lo]) => n && la > 41 && la < 51.5 && lo > -5.5 && lo < 10));
  for (const n of ['Crest', 'Saulieu', 'Bourgoin-Jallieu']) assert.ok(noms.has(n), n);
  assert.ok(!noms.has('Vénissieux') && !VILLES.slice(0, 50).some(v => noms.has(v[0])));
});

/* ---------- Feuille de route (3.61.0) ---------- */

test('direction : le lieu d\'un panneau, sans « centre » ni numéro de route', () => {
  const cas = { 'Nice-Centre': 'Nice', 'Pau - Centre': 'Pau', 'Metz - Nancy': 'Metz, Nancy', 'Sᵗ-Malo': 'Saint-Malo', SAVONA: 'Savona', sète: 'Sète', 'La-Ferté-Bernard': 'La Ferté-Bernard',
    'Lyon par A 5': 'Lyon', 'Rouen péage': 'Rouen', A77: null, 'A 4 - A 1 (Paris)': null, Est: null, 'Rocade Est': null, 'Tunnel sous Fourvière': null, 'Turin-Milan': 'Turin-Milan', 'Bourg-en-Bresse': 'Bourg-en-Bresse',
    '[A 5] Bourg': 'Bourg', 'Clermont Fd': 'Clermont-Ferrand', 'Clermont-Fd': 'Clermont-Ferrand', 'Clermont Ferrand': 'Clermont-Ferrand' };
  Object.assign(cas, { 'S 41': null, 'Autoroute A7': null, 'Vers N1': null, 'Cap 38': null, 'Circuit des 24 H.': null, 'Passage du Pont': null, 'Cimetière': null, 'Voie Georges Pompidou': null, 'Évry - A 6': 'Évry',
    'Paris / Charles de Gaulle': 'Paris, Charles de Gaulle', 'Mûrs-Erigné – Loire': 'Mûrs-Erigné, Loire', 'Le Passage': 'Le Passage', 'Parçay-Meslay': 'Parçay-Meslay', Voiron: 'Voiron', Espalion: 'Espalion' });   // 3.67.3
  for (const [a, b] of Object.entries(cas)) assert.equal(direction(a), b, a);
  for (const x of [null, '104']) assert.equal(direction(x), null);
  // 3.82.1 : l'écriture officielle, deux villes collées, ce qui n'est pas un lieu.
  const neufs = { 'St Dizier': 'Saint-Dizier', Montelimar: 'Montélimar', 'Aix en Provence': 'Aix-en-Provence', 'Conflans Ste Honorine': 'Conflans-Sainte-Honorine', 'Lons le S.': 'Lons-le-Saunier', 'La Roche-sur-Yon.': 'La Roche-sur-Yon',
    'Dijon Beaune (péage)': 'Dijon, Beaune', 'Cergy Pontoise': 'Cergy-Pontoise', 'Niort - ': 'Niort', '\u200b Pontoise': 'Pontoise', 'St Laurent': 'Saint-Laurent', 'Dijon - Zone Industrielle': 'Dijon', "Antony -Zone d'activités": 'Antony',
    'Zone Industrielle': null, 'Autres Directions': null, 'Hôtel de police': null, 'P+R Vallier': null, 'Lac de Serre-Ponçon': null, "Aire d'Hattencourt": null, 'Aire-sur-la-Lys': 'Aire-sur-la-Lys', Lacanau: 'Lacanau', Garennes: 'Garennes' };
  for (const [a, b] of Object.entries(neufs)) assert.equal(direction(a), b, a);
});

test('nomPeage : la gare d\'un ticket, lisible', () => {
  const cas = { 'MONTREUIL (REIMS)': 'Reims', 'BOURGES (LIM.CONC.)': 'Bourges', 'NIORT-S': 'Niort', 'TOURS-C/MONNAIE': 'Monnaie', 'BELLEVILLE S/SAONE': 'Belleville-sur-Saône', 'ABBEVILLE EST N°22': 'Abbeville Est',
    'CLERMONT-BARRIERE': 'Clermont', 'PARIS / NOISY-LE-GRAND (péage de Coutevroult)': 'Coutevroult', 'GALLARGUES (F)': 'Gallargues',
    'LA FOLIE-B/PARIS': 'Saint-Arnoult', 'ARRAS NORD (A26) N°7': 'Arras Nord', 'HORDAIN (péage d\'Hordain)': 'Hordain', 'FONTENAY /LOING': 'Fontenay-sur-Loing', 'PONT D AIN': 'Pont d\'Ain', 'TARARE EST F': 'Tarare Est', 'A150 BARENTIN': 'Barentin', 'PEAGE DE MONTESSON TARIF DE BASE': 'Montesson',
    'CRIQUEBEUF N°20 à MAISON-BRÛLEE N°24 / ROUEN LES ESSARTS (A139)': 'Criquebeuf' };
  Object.assign(cas, { 'LE MANS ZI NORD': 'Le Mans Nord', 'NIMES CENTRE': 'Nîmes Centre', 'MACON SUD': 'Mâcon Sud', 'ST AMAND-MONTROND': 'Saint-Amand-Montrond', 'ST ROMAIN SUR CHER': 'Saint-Romain-sur-Cher', 'ST JEAN DE LUZ SUD': 'Saint-Jean-de-Luz Sud', 'ST QUENTIN FAL. BARRIERE': 'Saint-Quentin', 'NICE ST ISIDORE': 'Nice Saint-Isidore' });
  for (const [a, b] of Object.entries(cas)) assert.equal(nomPeage(a), b, a);
});

// Tracé droit vers l'est, un point tous les 5 km ; tronçons bout à bout.
const est = km => Array.from({ length: km / 5 + 1 }, (_, i) => [47, i * 5 / (111.2 * Math.cos(47 * Math.PI / 180))]);
const bouts = l => { let i = 0; return l.map(([ref, km, plus = {}]) => ({ ref, km, i0: i, i1: (i += km / 5), auto: ref?.[0] === 'A', vers: null, sortie: null, ...plus })); };
const trajet = l => ({ pts: est(l.reduce((s, x) => s + x[1], 0)), troncons: bouts(l) });
const villeA = (nom, km, pop) => [nom, 47, km / (111.2 * Math.cos(47 * Math.PI / 180)), pop];

test('feuilleRoute : les grandes lignes, dans l\'ordre, sans perdre de km', () => {
  const r = trajet([[null, 5], ['D1', 40], ['N2', 5], ['D1', 30], ['A3', 70], ['A4', 150, { sortie: '12' }], ['N5', 60, { vers: 'Cap' }], ['N6', 40, { vers: 'Cap' }], ['N7', 25, { vers: 'Phare' }], ['D8', 5], ['D9', 5]]);
  const f = feuilleRoute(r, { villes: [villeA('Bourg', 145, 145000), villeA('Pont', 220, 50000), villeA('Grande', 290, 220000)] });
  assert.deepEqual(f.map(e => e.ref), ['D1', 'A3', 'A4', 'N5', 'N6', 'N7']);
  assert.deepEqual(f.map(e => e.km), [80, 70, 150, 60, 40, 35]);               // les rues du départ et le retour sur la D1 dedans
  assert.equal(f[0].i0, 0); assert.equal(f.at(-1).i1, r.pts.length - 1);        // la carte montre tout le trajet, sans trou
  assert.deepEqual(f.map(e => e.vers), ['Bourg', 'Bourg', 'Grande', 'Cap', 'Cap', 'Phare']);
  assert.deepEqual([f[2].sortie, f[3].sortie], [{ n: '12', ref: null }, null]); assert.deepEqual(f.at(-1).puis, ['D8', 'D9']);
  assert.deepEqual(f[0].puis, [], 'on revient sur la D1 : la N2 ne se dit pas');
  assert.deepEqual(feuilleRoute({ pts: [], troncons: [] }), []);
});

test('feuilleRoute : au plus `max` étapes ; même direction réunie d\'abord', () => {
  const l = [['D1', 50], ['A2', 50], ['N3', 60, { vers: 'Cap' }], ['N4', 40, { vers: 'Cap' }], ['A5', 50], ['D6', 30], ['A7', 50]];
  assert.equal(feuilleRoute(trajet(l), { villes: [], max: 7 }).length, 7);
  assert.equal(feuilleRoute(trajet([...l, ['N8', 50], ['A9', 50]]), { villes: [] }).length, 9);   // douze par défaut : chaque vrai changement se dit (3.108.0)
  const f = feuilleRoute(trajet(l), { max: 6, villes: [] });
  assert.deepEqual(f.map(e => e.ref), ['D1', 'A2', 'N3', 'A5', 'D6', 'A7']); assert.deepEqual(f[2].puis, ['N4']);
  for (const max of [1, 3, 5]) { const g = feuilleRoute(trajet(l), { max, villes: [] }); assert.equal(g.length, max); assert.equal(g.reduce((s, e) => s + e.km, 0), 330); }
});

test('feuilleRoute : un panneau dont on s\'éloigne n\'est pas la direction', () => {
  const villes = [villeA('Paris', -100, 2e6), villeA('Bourg', 90, 33000)];
  assert.equal(feuilleRoute(trajet([['D1', 20], ['A2', 80, { vers: 'Paris' }], ['N7', 60]]), { villes })[1].vers, 'Bourg');
  assert.equal(feuilleRoute(trajet([['D1', 20], ['A2', 80, { vers: 'Lyon' }], ['N7', 60]]), { villes })[1].vers, 'Lyon');   // ville inconnue de la liste : on croit le panneau
  assert.equal(feuilleRoute(trajet([['D1', 60]]), { villes: [] })[0].vers, null); assert.equal(feuilleRoute(trajet([['D1', 60]]), { villes: [], arrivee: 'Ici' })[0].vers, 'Ici');
});

test('feuilleRoute : sur un panneau qui nomme plusieurs lieux, le bon (3.67.1)', () => {
  const villes = [villeA('Val', 20, 9000), villeA('Bourg', 100, 50000), villeA('Pont', 300, 120000), villeA('Loin', 900, 200000), villeA('Derriere', -60, 300000)];
  const vers = (noms, arrivee) => { const [e] = feuilleRoute(trajet([['A1', 100, { vers: noms }], ['N2', 200]]), { villes, arrivee }); return `${e.vers}${e.lu ? ', lu' : ', déduit'}`; };
  assert.equal(vers('Val | Arrivée | Bourg', 'Arrivée'), 'Arrivée, lu', 'l\'arrivée d\'abord');
  assert.equal(vers('Hameau | Bourg | Derriere'), 'Bourg, lu', 'une ville où l\'on passe, pas un hameau ni une ville derrière soi');
  assert.equal(vers('Val | Bourg'), 'Bourg, lu', 'celle qui sert jusqu\'au bout de l\'étape');
  assert.equal(vers('Bourg | Pont'), 'Pont, lu', 'la plus grande de celles où l\'on passe');
  assert.equal(vers('Loin | Val'), 'Loin, lu', 'le premier nom, s\'il sert plus longtemps que la petite ville dépassée');
  assert.equal(vers('Hameau | Loin'), 'Loin, lu', 'plutôt qu\'un hameau inconnu, une grande ville dans ce sens');
  assert.equal(vers('Périphérique | Loin'), 'Bourg, déduit', 'une ville lointaine citée en second ne dit rien');
  assert.equal(vers('Derriere | Hameau'), 'Bourg, déduit');
});

test('feuilleRoute : sur l\'autoroute, l\'arrivée s\'annonce de loin si c\'est une grande ville (3.67.1)', () => {
  const villes = [villeA('Bourg', 200, 40000), villeA('Cité', 400, 800000), villeA('Hameau', 400, 900)], panneaux = { poles: new Set(['cite']), vertes: new Map() };
  const dir = (arrivee, l = [['A1', 400]]) => feuilleRoute(trajet(l), { villes, arrivee, panneaux })[0].vers;
  assert.equal(dir('Cité'), 'Cité', 'pas la petite ville du milieu');
  assert.equal(dir('Hameau'), 'Bourg', 'un village d\'arrivée ne s\'annonce pas');
  assert.equal(dir('Cité', [['N1', 400]]), 'Bourg', 'ni une grande ville, sur une route ordinaire');
  assert.equal(dir('Cité', [['A1', 200], ['N1', 200]]), 'Bourg', 'ni une arrivée loin de la fin de l\'autoroute');
});

test('feuilleRoute : la ville du panneau passée bien avant la fin, la direction suivante se dit (3.64.1)', () => {
  const villes = [villeA('Bourg', 100, 90000), villeA('Pont', 180, 20000), villeA('Bout', 235, 50000), villeA('Loin', 290, 80000)];
  const suite = (l, plus = {}) => feuilleRoute(trajet(l), { villes, ...plus })[0].suite;
  assert.equal(suite([['N4', 230, { vers: 'Bourg' }], ['A5', 70]]), 'Bout');                       // Bourg à 100 km, puis 130 km de route : la plus grande ville devant
  assert.equal(suite([['N4', 130, { vers: 'Bourg' }], ['A5', 170]]), '', 'plus que 30 km : rien à ajouter');
  assert.equal(suite([['N4', 230, { vers: 'Loin' }], ['A5', 70]]), '', 'la ville du panneau est encore devant');
  assert.equal(suite([['A4', 230, { vers: 'Inconnue' }], ['N5', 70]]), '', 'ville absente de la liste : on ne sait pas');
  assert.equal(suite([['N4', 230, { vers: 'Bourg' }], ['A5', 70]], { villes: [villeA('Bourg', 100, 90000), villeA('Avant', 130, 60000), villeA('Pont', 200, 20000)] }), 'Pont', 'plutôt la ville qui sert jusqu\'au bout');
  assert.equal(suite([['N4', 230, { vers: 'Bourg' }], ['A5', 70]], { villes: [villeA('Bourg', 100, 90000), villeA('Banlieue', 200, 20000), villeA('Capitale', 206, 200000)].map((v, i) => i === 2 ? [v[0], 47.07, v[2], v[3]] : v) }), 'Capitale', 'la grande ville, pas sa banlieue');
  const deux = [['N4', 160, { vers: 'Bourg' }], ['D6', 80], ['A5', 60, { vers: 'Loin' }]];
  assert.equal(suite(deux, { max: 2 }), 'D6 vers Bout', 'la ville vient après le changement de route');
  assert.equal(suite([['N4', 200, { vers: 'Bourg' }], ['D6', 30], ['A5', 70]], { max: 2, villes: villes.filter(v => v[0] !== 'Bout') }), 'Pont, D6', 'et avant, si on y passe avant');
});

test('feuilleRoute : la grande ville plutôt que sa banlieue, 25 km autour de Paris (3.65.1)', () => {
  const vers = (villes, l = [['A4', 200], ['N5', 40]], arrivee = 'Ici') => feuilleRoute(trajet(l), { villes, arrivee })[0].vers;
  const paris = villeA('Paris', 200, 2e6), proche = villeA('Palaiseau', 180, 35000);
  assert.equal(vers([paris, proche]), 'Paris');
  assert.equal(vers([villeA('Moyenne', 200, 200000), proche].map((v, i) => i ? v : [v[0], 47.12, v[2], v[3]])), 'Palaiseau', 'à 20 km d\'une ville moyenne : pas sa banlieue');
  assert.equal(vers([villeA('Paris', 0, 2e6), villeA('Sartrouville', 18, 52000)], [['A4', 30], ['N5', 170]]), 'Ici', 'la banlieue de la ville qu\'on quitte');
});
test('feuilleRoute : un panneau lu loin dans l\'étape n\'en dit pas la direction (3.65.0)', () => {
  const villes = [villeA('Bourg', 100, 90000)], un = l => { const e = feuilleRoute(trajet(l), { villes })[0]; return [e.vers, e.lu]; };
  assert.deepEqual(un([['A4', 60], ['A4', 90, { vers: 'Hameau' }], ['N5', 70]]), ['Bourg', false], 'lu à 60 km sur 150 : une sortie');
  assert.deepEqual(un([['A4', 30], ['A4', 120, { vers: 'Hameau' }], ['N5', 70]]), ['Hameau', true], 'lu à 30 km : gardé');
  assert.deepEqual(un([['A4', 150, { vers: 'Hameau', vu: 60 }], ['N5', 70]]), ['Bourg', false], 'lu au milieu du tronçon');
  assert.deepEqual(un([['A4', 260, { vers: 'Hameau' }], ['N5', 70]]), ['Bourg', false], 'une petite commune pour 260 km d\'autoroute');
  // Hors autoroute, 80 km et plus : seulement une ville connue, près du trajet (3.65.1).
  assert.deepEqual(un([['N4', 100, { vers: 'Hameau' }], ['A5', 70]]), ['Bourg', false], 'un hameau pour 100 km');
  assert.deepEqual(un([['N4', 70, { vers: 'Hameau' }], ['A5', 70]]), ['Hameau', true], 'pour 70 km, si');
  const loin = [...villes, ['Capitale', 47.8, 1.5, 900000]], vers = l => feuilleRoute(trajet(l), { villes: loin })[0].vers;
  assert.equal(vers([['N4', 100, { vers: 'Capitale' }], ['A5', 70]]), 'Bourg', 'une grande ville, mais à 80 km du trajet');
  assert.equal(vers([['A4', 100, { vers: 'Capitale' }], ['N5', 70]]), 'Capitale', 'une autoroute annonce loin');
});

test('feuilleRoute : la direction de l\'étape suivante, seulement si la route en approche (3.67.0)', () => {
  const vers = (l, villes) => feuilleRoute(trajet(l), { villes, arrivee: 'Ici' })[0].vers;
  const loin = ['Capitale', 47.8, 2.6, 900000], pres = villeA('Cap', 150, 5000);   // la capitale : jamais à moins de 90 km
  assert.equal(vers([['D1', 110], ['N10', 60, { vers: 'Capitale' }], ['D9', 40]], [loin]), 'Ici', 'une ville que la route n\'approche pas : l\'arrivée');
  assert.equal(vers([['D1', 110], ['N10', 60, { vers: 'Cap' }], ['D9', 40]], [pres]), 'Cap', 'une ville qu\'on approche');
  assert.equal(vers([['D1', 118], ['N5', 60, { vers: 'Hameau' }], ['D9', 40]], []), 'Ici', 'un lieu inconnu, 118 km avant : l\'arrivée');
  assert.equal(vers([['D1', 60], ['N5', 60, { vers: 'Hameau' }], ['D9', 40]], []), 'Hameau', '60 km avant, si');
  assert.equal(vers([['A1', 110], ['A2', 90, { vers: 'Capitale' }], ['D9', 40]], [loin]), 'Capitale', 'une autoroute annonce loin');
  const dernier = (km, arrivee) => feuilleRoute(trajet([['D1', 60], ['A2', km, { vers: 'Hameau' }]]), { villes: [], arrivee })[1].vers;
  assert.equal(dernier(118, 'Ici'), 'Ici', 'dernière étape : un hameau pour 118 km ne vaut pas l\'arrivée');
  assert.equal(dernier(118, null), 'Hameau', 'arrivée sans nom : le panneau');
  assert.equal(dernier(40, 'Ici'), 'Ici', 'même court : rien ne dit que le hameau est du bon côté');
  const e = feuilleRoute(trajet([['D1', 60], ['D2', 20, { vers: 'Hameau' }]]), { villes: [], arrivee: 'Hameau' })[1];
  assert.deepEqual([e.vers, e.lu], ['Hameau', true], 'le panneau qui nomme l\'arrivée est bien lu');
});

test('feuilleRoute : couleur du panneau, bleu, vert ou blanc', () => {
  const r = trajet([['D1', 60], ['A2', 60], ['N3', 60], ['D4', 60]]), villes = [villeA('Bourg', 50, 9000), villeA('Grande', 110, 90000), villeA('Verte', 170, 60000), villeA('Village', 175, 99000)];
  const pts = r.pts.slice(24, 37).map(p => p.map(x => Math.round(x * 100)).join(',')).join(',');
  const panneaux = lirePanneaux({ POLES: ['verte', 'grande'], VERTES: `\nN3:${pts}\nD9:0,0` });
  const f = feuilleRoute(r, { villes, arrivee: 'Verte', panneaux });
  assert.deepEqual(f.map(e => [e.vers, e.panneau]), [['Bourg', 'blanc'], ['Grande', 'bleu'], ['Verte', 'vert'], ['Verte', 'blanc']]);   // D4 : hors du réseau vert
  assert.equal(feuilleRoute(r, { villes })[2].panneau, 'blanc', 'sans les données : blanc');
  const lus = feuilleRoute(trajet([['D1', 20], ['A2', 80, { vers: 'Grande' }], ['N3', 60]]), { villes, arrivee: 'Verte' });
  assert.deepEqual(lus.map(e => e.lu), [false, true, false], 'panneau lu ou direction déduite');
});

test('peagesPlaces : chaque péage à sa place, le total juste', () => {
  const r = { ...trajet([['A1', 100], ['A2', 100], ['N3', 50], ['A4', 50]]), peages: [{ km: 100, i0: 0, i1: 20 }, { km: 100, i0: 20, i1: 40 }, { km: 40, i0: 50, i1: 58 }, { km: 2, i0: 58, i1: 60 }],
    tickets: [{ troncons: [0, 1], billets: [['DEPART SUD', 'VILLE (LA PORTE)', 21, 33]], p1: 21, p2: 33 }], ouvrages: [{ i: 3, nom: 'Pont', prix: 6 }] };
  const gares = [{ nom: 'DEPART SUD', pos: [{ p: r.pts[0] }] }], { peages, entrees } = peagesPlaces(r, { toll: 31, gares });
  assert.deepEqual(peages, [{ i: 60, texte: 'Pont', prix: 6, environ: false }, { i: 40, texte: 'Péage à La Porte', prix: 21, environ: false }, { i: 58, texte: 'Péage', prix: 4, environ: true }]);
  assert.deepEqual(entrees, [{ i: 0, nom: 'Depart Sud' }]);
  assert.deepEqual(peagesPlaces(r, { gares: [{ nom: 'DEPART SUD', pos: [{ p: r.pts[30] }] }] }).entrees, [], 'gare loin du tracé : on ne la nomme pas');
  assert.equal(peagesPlaces(r, { classe: 2, toll: 42, facteur: 1.5 }).peages.reduce((s, p) => s + p.prix, 0), 42);
  const f = feuilleRoute(r, { peages, villes: [] });
  assert.deepEqual(f.map(e => e.peages.map(p => p.prix)), [[], [21], [], [6, 4]]);
});

test('peagesPlaces : un ticket sans billet, payé au portique d\'avant (A79, 3.120.2)', () => {
  const G = [['O', 'A79', 46, 3, 'B'], ['E', 'A79', 46, 3.1, 'B']], res = reseau(G, [[], []], [[0, 4, 7], [1, 11, 17]], [], [['P A79', 0, 1, 12, 20]]);
  const tickets = transitsTrajet([{ troncons: [0], billets: [['O', 'O', 0.4, 0.7]], p1: 0.4, p2: 0.7 }, { troncons: [1], billets: [['E', 'E', 1.1, 1.7]], p1: 1.1, p2: 1.7 }], res);
  assert.deepEqual(tickets[1].billets, []);
  const r = { ...trajet([['A79', 20], ['A79', 5]]), peages: [{ km: 20, i0: 0, i1: 4 }, { km: 5, i0: 4, i1: 5 }], tickets }, { peages, entrees } = peagesPlaces(r, { toll: 1.2, gares: res.gares });
  assert.deepEqual(peages, [{ i: 4, texte: 'Péage à P', prix: 1.2, environ: false }], 'payé une fois, et rien au tarif moyen');
  assert.deepEqual(entrees, []);
});

test('feuilleRoute : le péage avant les routes qui le suivent (3.75.1)', () => {
  const r = trajet([[null, 5], ['D1', 75], ['A3', 70], ['A4', 150], ['N5', 60, { vers: 'Cap' }], ['N6', 40, { vers: 'Cap' }], ['N7', 25, { vers: 'Phare' }], ['D8', 5], ['D9', 5]]), f = i => feuilleRoute(r, { peages: [{ i, texte: 'Péage à Ville', prix: 9 }], villes: [] }).at(-1);
  assert.deepEqual(f(85).puis, ['D8', 'D9']); assert.equal(f(85).payeAvant, true); assert.equal(f(87).payeAvant, false, 'payé plus loin');
});

test('troncons : numéro européen d\'une route sans numéro français', () => {
  const t = troncons([m(40, ['E 60'], 0, 9), m(60, ['N 12', 'E 60'], 9, 20)]);
  assert.equal(t[0].ref, null); assert.equal(t[0].e, 'E60'); assert.equal(t[1].e, undefined);
});

test('panneaux-data : villes en vert et routes du réseau vert', async () => {
  const { poles, vertes } = lirePanneaux(await import('../panneaux-data.js'));
  for (const n of ['le mans', 'rennes', 'metz', 'nancy', 'geneve', 'le puy en velay']) assert.ok(poles.has(n), n);
  assert.ok(![...poles].some(n => /^id /.test(n)) && poles.size > 380);
  assert.ok(vertes.size > 1000 && !vertes.has('A10')); assert.ok(vertes.get('N7').every(([la, lo]) => la > 41 && la < 51.5 && lo > -5.5 && lo < 10));
});

test('troncons : une route qui n\'a qu\'un numéro européen n\'allonge pas la précédente', () => {
  const t = troncons([m(60, ['N 3'], 0, 5), m(1, ['Rue du Pont'], 5, 6), m(50, ['E 99'], 6, 9), m(2, [], 9, 10), m(90, ['A 8', 'E 99'], 10, 20, { highway: true })]);
  assert.deepEqual(t.map(x => [x.ref, x.e ?? null, x.km, x.i0, x.i1]), [['N3', null, 61, 0, 6], [null, 'E99', 52, 6, 10], ['A8', null, 90, 10, 20]]);
});

test('le périphérique porte son nom, pas un numéro européen ni un point (3.98.1)', () => {
  const noms = [['Boulevard Périphérique Intérieur'], ['E 15', 'Boulevard Périphérique Intérieur'], ['E 15', 'E 50', 'Boulevard Périphérique Extérieur']];
  const t = troncons([m(60, ['A 1'], 0, 5, { highway: true }), ...noms.map((n, i) => m(6, n, 5 + i, 6 + i)), m(90, ['A 13'], 8, 20, { highway: true })]);
  assert.deepEqual(t.map(x => [x.ref, x.e ?? null, x.km]), [['A1', null, 60], [null, 'Périph', 18], ['A13', null, 90]]);
  assert.equal(troncons([m(5, ['A 620', 'Périphérique Intérieur'], 0, 9)])[0].ref, 'A620', 'un vrai numéro passe devant');
  assert.equal(petitesKm({ troncons: t }), 0, 'une grande route');
  // Le réseau vert ne lui prête pas le numéro d'une nationale voisine.
  const r = trajet([['A1', 60], [null, 40, { e: 'Périph' }], ['A13', 90]]), p = km => villeA('', km, 0).slice(1, 3).map(v => Math.round(v * 100)).join();
  assert.deepEqual(feuilleRoute(r, { villes: [], panneaux: lirePanneaux({ POLES: [], VERTES: `\nN5:${p(65)},${p(75)},${p(90)}` }) }).map(e => e.ref), ['A1', 'Périph', 'A13']);
  // Sa direction : celle de la route d'après, pas la ville qu'il longe.
  const s = trajet([['A1', 60], [null, 40, { e: 'Périph' }], ['A13', 90, { vers: 'Cap' }]]);
  assert.equal(feuilleRoute(s, { villes: [villeA('Longée', 95, 6, 90000), villeA('Cap', 185, 0, 90000)] })[1].vers, 'Cap');
});

test('feuilleRoute : numéro français retrouvé sous le numéro européen, petite route du départ rattachée', () => {
  const r = trajet([['D1', 10], ['N3', 40], [null, 50, { e: 'E99' }], ['A8', 90]]), p = km => villeA('', km, 0).slice(1, 3).map(v => Math.round(v * 100)).join();
  const panneaux = lirePanneaux({ POLES: [], VERTES: `\nN3:${p(20)},${p(40)},${p(60)}\nN5:${p(60)},${p(75)},${p(90)}` });
  assert.deepEqual(feuilleRoute(r, { villes: [], panneaux }).map(e => [e.ref, e.km]), [['N3', 50], ['N5', 50], ['A8', 90]]);
  r.troncons[2].auto = true;   // une autoroute garde son numéro européen, pas celui de la nationale qui la longe (3.67.0)
  assert.deepEqual(feuilleRoute(r, { villes: [], panneaux }).map(e => e.ref), ['N3', 'E99', 'A8']);
  assert.equal(feuilleRoute(r, { villes: [] })[1].ref, 'E99', 'sans les données : le numéro européen');
});

/* ---------- Ce que tous les trajets savent des routes (3.67.3) ---------- */

// Un trajet qui arrive du nord sur la ligne de `est` au km `a`, et la suit jusqu'au km `b` (vers l'ouest si b < a).
const parLeNord = (ref, a, b, plus = {}, km = Math.abs(b - a)) => {
  const long = x => villeA('', x, 0)[2], nord = [0.4, 0.2, 0.1].map(d => [47 + d, long(a)]), l = Array.from({ length: km / 5 + 1 }, (_, i) => [47, long(a + Math.sign(b - a) * i * 5)]);
  return { pts: [...nord, ...l], troncons: [{ ref: 'D50', km: 45, i0: 0, i1: 3, auto: false, vers: null, sortie: null }, { ref, km, i0: 3, i1: 3 + km / 5, auto: ref[0] === 'A', vers: null, sortie: null, ...plus }] };
};

test('feuilleRoute : le panneau qu\'un autre trajet a lu sur la même route, dans le même sens (3.67.3)', () => {
  const villes = [villeA('Bourg', 180, 30000), villeA('Relais', 60, 12000)], moi = trajet([['N2', 100], ['A3', 60, { vers: 'Phare' }]]);
  const vers = (autres, r = moi) => { const e = feuilleRoute(r, { villes, arrivee: 'Ici', lues: autres && routesLues([r, ...autres]) })[0]; return `${e.vers}${e.lu ? ', lu' : ''}`; };
  assert.equal(vers(null), 'Relais', 'sans panneau : la ville devant soi');
  assert.equal(vers([parLeNord('N2', 10, 100, { vers: 'Bourg' })]), 'Bourg, lu', 'le panneau de la bretelle, 10 km plus loin');
  assert.equal(vers([parLeNord('N2', 60, 100, { vers: 'Bourg' })]), 'Relais', 'trop loin dans l\'étape');
  assert.equal(vers([parLeNord('N2', 10, 0, { vers: 'Bourg' })]), 'Relais', 'l\'autre sens de la même route');
  assert.equal(vers([parLeNord('D7', 10, 100, { vers: 'Bourg' })]), 'Relais', 'une autre route');
  assert.equal(vers([parLeNord('N2', 10, 100, { vers: 'Hameau' })]), 'Relais', 'un lieu inconnu n\'apprend rien');
  assert.equal(vers([parLeNord('N2', 10, 100, { vers: 'Bourg' })], trajet([['N2', 100, { vers: 'Relais' }], ['A3', 60]])), 'Relais, lu', 'le panneau du trajet passe avant');
  const bac = feuilleRoute(trajet([['N2', 60], [null, 5, { bac: 'Bac du Bourg' }], ['D3', 100]]), { villes, arrivee: 'Ici', lues: routesLues([parLeNord('N2', 10, 100, { vers: 'Bourg' })]) })[0];
  assert.deepEqual([bac.vers, bac.auBac], [null, true], 'avant un bac, sans panneau à soi : « Jusqu\'au bac »');
});

test('feuilleRoute : la ville où mène une route ordinaire au-delà de l\'étape (3.67.3)', () => {
  // On quitte la N2 au km 60, vers le nord ; un autre trajet la suit jusqu'au km 200, sous un autre numéro à partir du km 90.
  const moi = ref => ({ pts: [...est(60), ...[1, 2, 3, 4, 5, 6].map(k => [47 + k * 0.1, est(60).at(-1)[1]])], troncons: [...bouts([[ref, 60]]), { ref: 'D9', km: 66, i0: 12, i1: 18, auto: ref[0] === 'A', vers: null, sortie: null }] });
  const autre = ref => trajet([[ref, 90], [ref[0] === 'A' ? ref : 'D102', 110]]), villes = [villeA('Village', 80, 3000), villeA('Bourg', 120, 30000), villeA('Capitale', 195, 400000)];
  const vers = (ref, lues, v = villes) => { const e = feuilleRoute(moi(ref), { villes: v, arrivee: 'Ici', lues })[0]; return [e.vers, e.lu]; };
  assert.deepEqual(vers('N2', null), ['Ici', false], 'seul, il ne sait pas');
  assert.deepEqual(vers('N2', routesLues([autre('N2')])), ['Bourg', false], 'la première de 10 000 habitants, en pointillés');
  assert.deepEqual(vers('N2', routesLues([autre('N2')]), villes.slice(0, 1)), ['Village', false], 'sinon la première');
  assert.deepEqual(vers('N2', routesLues([autre('N8')])), ['Ici', false], 'une autre route');
  assert.deepEqual(vers('A2', routesLues([autre('A2')])), ['Ici', false], 'pas sur autoroute, où les panneaux annoncent plus loin');
  assert.deepEqual(feuilleRoute(moi('N2'), { villes, arrivee: 'Ici', lues: routesLues([autre('N2')]) })[1].vers, 'Ici', 'la dernière étape : l\'arrivée');
  const jumeau = { pts: autre('N2').pts, src: autre('N2') };
  assert.deepEqual(vers('N2', routesLues([jumeau, { pts: [] }, {}])), ['Bourg', false], 'un trajet à 110 lit les tronçons de son modèle ; un trajet vide ne gêne pas');
});

test('feuilleRoute : sur une autoroute sans panneau lu, le cap que ses panneaux annoncent (3.67.3)', () => {
  const villes = [villeA('Départ', 0, 50000), villeA('Bourgade', 60, 9000), villeA('Relais', 190, 20000), villeA('Capitale', 400, 900000), ['Ouest', 47, -2, 300000]];
  const vers = (caps, arrivee = 'Ici', l = [['A1', 100], ['D2', 100]], v = villes) => feuilleRoute(trajet(l), { villes: v, arrivee, panneaux: lirePanneaux({ POLES: [], VERTES: '', CAPS: caps }) })[0].vers;
  assert.equal(vers(''), 'Bourgade', 'sans la table : la ville devant soi');
  assert.equal(vers('A1:Ouest 9,Capitale 5'), 'Capitale', 'la plus citée dans ce sens');
  assert.equal(vers('A2:Capitale 5'), 'Bourgade', 'la table d\'une autre autoroute');
  assert.equal(vers('A1:Capitale 5,Bourgade 3'), 'Bourgade', 'la ville devant soi, si les panneaux la nomment presque autant');
  assert.equal(vers('A1:Capitale 5,Bourgade 2'), 'Capitale');
  assert.equal(vers('A1:Capitale 1'), 'Bourgade', 'un seul panneau ne suffit pas');
  assert.equal(vers('A1:Capitale 9,Relais 1', 'Relais'), 'Relais', 'l\'arrivée, si l\'autoroute l\'annonce');
  assert.equal(vers('D1:Capitale 9', 'Ici', [['D1', 100], ['D2', 100]]), 'Bourgade', 'pas sur une route ordinaire');
  assert.equal(vers('A1:Capitale 9', 'Ici', undefined, [villeA('Capitale', 400, 900000)]), 'Ici', 'loin de toute ville de la liste : une autoroute étrangère du même numéro');
  const lu = feuilleRoute(trajet([['A1', 100, { vers: 'Relais' }], ['D2', 100]]), { villes, arrivee: 'Ici', panneaux: lirePanneaux({ POLES: [], VERTES: '', CAPS: 'A1:Capitale 9' }) })[0];
  assert.deepEqual([lu.vers, lu.lu], ['Relais', true], 'un panneau lu passe avant');
});

test('caps-data : les grandes autoroutes annoncent leurs deux bouts', async () => {
  const { caps } = lirePanneaux({ POLES: [], VERTES: '', ...await import('../caps-data.js') });
  for (const [ref, ...noms] of [['A1', 'Lille', 'Paris'], ['A6', 'Lyon', 'Paris'], ['A7', 'Marseille', 'Lyon'], ['A10', 'Bordeaux', 'Paris'], ['A11', 'Nantes', 'Paris'], ['A13', 'Rouen', 'Paris'], ['A20', 'Limoges', 'Toulouse']]) {
    const l = caps.get(ref).map(x => x[0]); for (const n of noms) assert.ok(l.slice(0, 4).includes(n), `${ref} : ${n} dans ${l}`);
  }
  assert.ok(caps.size > 90); for (const [ref, l] of caps) { assert.match(ref, /^A\d+[a-z]?$/); assert.ok(l.length && l.every(([n, k]) => n && k > 0), ref); }
});

test('troncons : le numéro de sortie d\'une voie express, et celui qui mène aux rues de l\'arrivée (3.80.0)', () => {
  const sorties = l => troncons(l).map(t => `${t.ref} ${t.sortie}`);
  assert.deepEqual(sorties([m(30, ['N 1'], 0, 2), m(0.5, [], 2, 3, panneau('Bourg', '26')), m(40, ['D 2'], 3, 9)]), ['N1 26', 'D2 null']);
  assert.deepEqual(sorties([m(99, ['A 1'], 0, 2), m(0.5, [], 2, 3, panneau('Centre', '1')), m(2, ['Rue A'], 3, 4)]), ['A1 1']);
  assert.deepEqual(sorties([m(50, ['A 1'], 0, 2), m(0.5, [], 2, 3, panneau(null, '5')), m(50, ['A 1'], 3, 4), m(0.5, [], 4, 5), m(9, ['D 2'], 5, 6)]), ['A1 null', 'D2 null'], 'on est resté sur l\'autoroute');
  assert.deepEqual(sorties([m(50, ['A 1'], 0, 2), m(0.5, [], 2, 3, panneau(null, '7')), m(3, [], 3, 4), m(0.5, [], 4, 5, panneau(null, '35')), m(9, ['D 2'], 5, 6)]), ['A1 7', 'D2 null'], 'le premier numéro est celui de l\'autoroute');
});

test('numSortie : comme sur le panneau', () => {
  assert.deepEqual(['24', '7 b', '39A', 'Sortie 5', '1.2', 'A750', '', null].map(numSortie), ['24', '7b', '39a', '5', '1.2', null, null, null]);
});

test('feuilleRoute : la sortie à prendre, sur la ligne de la route qu\'on quitte (3.80.0)', () => {
  const f = l => feuilleRoute(trajet(l), { villes: [] }).map(e => [e.ref, e.sortie && `${e.sortie.n}${e.sortie.ref ? ` ${e.sortie.ref}` : ''}`, e.suite]);
  assert.deepEqual(f([['A1', 100, { sortie: '7' }], ['D2', 100]]), [['A1', '7', ''], ['D2', null, '']]);
  // Autoroute quittée sur une petite route, réunie à elle : le numéro reste.
  assert.deepEqual(f([['A1', 200, { sortie: '7' }], ['D3', 3], ['N2', 200]]), [['A1', '7', 'D3'], ['N2', null, '']]);
  // La sortie est sur l'autoroute d'après, trop courte pour une étape : son nom suit le numéro.
  assert.deepEqual(f([['A1', 200], ['A4', 2, { sortie: '7' }], ['D3', 3], ['N2', 200]])[0], ['A1', '7 A4', 'D3']);
  // Une sortie plus loin, après une route nommée.
  assert.deepEqual(f([['D3', 200], ['D5', 6], ['A4', 2, { sortie: '36' }], ['N2', 200]])[0], ['D3', null, 'D5, A4 sortie 36']);
});

test('feuilleRoute : les rues de l\'arrivée au bout de la dernière route, avec ses péages (3.80.0)', () => {
  const r = trajet([['D2', 100], ['A1', 100], [null, 10, { sortie: '1' }]]), f = feuilleRoute(r, { villes: [], peages: [{ i: 41, texte: 'Péage à Bourg', prix: 9 }] });
  assert.deepEqual(f.map(e => [e.ref, e.km, e.sortie?.n ?? null, e.peages.length]), [['D2', 100, null, 0], ['A1', 110, '1', 1]]);
});

test('feuilleRoute : sur une route du réseau vert, le prochain pôle s\'annonce, même contourné (3.82.1)', () => {
  const villes = [villeA('Bourg', 90, 12000), villeA('Cité', 100, 140000), villeA('Loin', 250, 200000), villeA('Fin', 300, 5000)].map(v => (v[0] === 'Cité' ? [v[0], 47.07, v[2], v[3]] : v));   // Cité : à 8 km de la route
  const vertes = new Map([['D1', est(300)]]), dir = (vertes, poles = ['cite', 'loin']) => feuilleRoute(trajet([['D1', 60], ['D1A', 240]]), { villes, arrivee: 'Fin', panneaux: { poles: new Set(poles), vertes } })[0];
  assert.deepEqual([dir(vertes).vers, dir(vertes).lu, dir(vertes).panneau], ['Cité', false, 'vert']);
  assert.notEqual(dir(new Map()).vers, 'Cité', 'pas sur une route ordinaire');
});

// En dernier : les bourgs, une fois lus, servent à tout le fichier.
test('feuilleRoute : un quartier ou un hameau d\'aucune liste ne dit rien sur 25 km et plus (3.82.1)', () => {
  const villes = [villeA('Cité', 100, 90000), villeA('Milieu', 50, 20000), villeA('Pré', 5, 20000)], vers = (km, nom) => { const e = feuilleRoute(trajet([['N1', km, { vers: nom }], ['N2', 100 - km]]), { villes, arrivee: 'Cité' })[0]; return `${e.vers}${e.lu ? '' : ', déduit'}`; };
  assert.equal(vers(30, 'Le Quartier'), 'Le Quartier', 'les bourgs pas encore chargés : rien ne change');
  lireBourgs([['Petit-Bourg', 47, 0.4]]);
  assert.notEqual(vers(30, 'Le Quartier').split(',')[0], 'Le Quartier'); assert.equal(vers(20, 'Le Quartier'), 'Le Quartier');
  assert.equal(vers(30, 'Petit Bourg'), 'Petit-Bourg', 'un bourg, si, sous son vrai nom');
  // Une ville du même nom, à 300 km de la route : un hameau (3.120.1). Une grande ville annoncée de loin reste.
  const loin = (km, poles) => feuilleRoute(trajet([['D1', km, { vers: 'Muret' }], ['N2', 100 - km]]), { villes: [...villes, villeA('Muret', 400, 20000)], arrivee: 'Cité', panneaux: { poles: new Set(poles) } })[0].vers;
  assert.notEqual(loin(60, []), 'Muret'); assert.equal(loin(20, []), 'Muret'); assert.equal(loin(60, ['muret']), 'Muret');
});

test('nomPeage : une gare de bourg prend ses accents, sans abîmer les autres (3.101.1)', async () => {
  lireBourgs((await import('../bourgs-data.js')).BOURGS);
  const cas = { GACE: 'Gacé', 'LA FERTE BERNARD': 'La Ferté-Bernard', 'MAZERES SAVERDUN': 'Mazères Saverdun', 'VILLE SOUS LAFERTE': 'Ville-sous-la-Ferté', PEROUGES: 'Pérouges', 'MACON SUD': 'Mâcon Sud', ORBEC: 'Orbec' };
  for (const [a, b] of Object.entries(cas)) assert.equal(nomPeage(a), b, a);
});

test('minutesA : les heures de passage suivent les temps de chaque portion et finissent à la durée affichée (3.108.0)', () => {
  const pts = Array.from({ length: 101 }, (_, i) => [47, 1 + i / 100]), km = 75.8 / 100;
  const r = { pts, min: 90, air: [{ i0: 0, i1: 50, L: 50 * km, tc: 1800 }], bacs: [] }, t = minutesA(r);   // 30 min, puis la ville : 60 min
  assert.equal(t(0), 0); assert.ok(Math.abs(t(100) - 90) < 1e-6); assert.ok(Math.abs(t(50) - 30) < 0.5);
  for (let i = 1; i <= 100; i++) assert.ok(t(i) > t(i - 1));
  const bouche = minutesA({ ...r, min: 180 });   // plus de trafic : tout s'étire, l'arrivée reste juste
  assert.ok(Math.abs(bouche(100) - 180) < 1e-6);
  assert.ok(Math.abs(minutesA({ pts, min: 60 })(50) - 30) < 0.5);   // aucun temps par portion : au prorata
  // La ville rue par rue (3.135.0) : une sortie de petite ville en 10 min, une grande ville en 50 min ; avant, 30 min chacune.
  const villes = minutesA({ pts, min: 90, air: [{ i0: 20, i1: 80, L: 60 * km, tc: 1800 }], rv: [{ i0: 0, i1: 20, L: 20 * km, c: 'ville', tc: 600 }, { i0: 20, i1: 80, L: 60 * km, c: 'route' }, { i0: 80, i1: 100, L: 20 * km, c: 'ville', tc: 3000 }] });
  assert.ok(Math.abs(villes(20) - 10) < 0.1 && Math.abs(villes(80) - 40) < 0.1 && Math.abs(villes(100) - 90) < 1e-6);
  const lent = minutesA({ ...r, min: 100, jumeau: true, src: r, a110: { s: 600 }, air: [{ ...r.air[0], auto: true }] });   // à 110 : dix minutes de plus, toutes sur l'autoroute
  assert.ok(Math.abs(lent(50) - 40) < 0.5 && Math.abs(lent(100) - 100) < 1e-6);
  const bac = minutesA({ pts, min: 120, bacs: [{ i0: 0, i1: 10, km: 10 * km, min: 40 }] });
  assert.ok(Math.abs(bac(10) - 40) < 0.5 && Math.abs(bac(100) - 120) < 1e-6);
});

test('feuilleRoute : la direction suivante sans changer de route a sa couleur (3.108.0)', () => {
  const villes = [villeA('Bourg', 60, 90000), villeA('Grande', 195, 220000)];
  const [e] = feuilleRoute(trajet([['A1', 200, { vers: 'Bourg' }]]), { villes, arrivee: 'Ici' });
  assert.equal(e.suite, e.ensuite?.vers || ''); if (e.ensuite) assert.equal(e.ensuite.panneau, 'bleu');
});

test('feuilleRoute : les petites routes du départ se comptent à part (3.108.0)', () => {
  const f = feuilleRoute(trajet([['D1', 2], ['D2', 2], ['N3', 200], ['A4', 100]]), { villes: [] });
  assert.equal(f[0].ref, 'N3'); assert.deepEqual(f[0].rues.refs, ['D1', 'D2']); assert.ok(Math.abs(f[0].rues.km - 4) < 0.1); assert.equal(f[1].rues, null);
  assert.equal(feuilleRoute(trajet([['N3', 200], ['A4', 100]]), { villes: [] })[0].rues, null);
});

test('même direction : des départementales qui se suivent ne font qu\'une ligne (3.118.0)', () => {
  const e = (ref, vers, o = {}) => ({ ref, vers, auto: ref?.[0] === 'A', km: 10, i0: 0, i1: 1, lu: false, puis: [], suite: '', tourne: false, sortie: null, peages: [], coupes: [], ...o });
  const vu = l => memeCap(l).map(x => [x.ref, x.vers, x.km, x.suite]);
  assert.deepEqual(vu([e('D1', 'Rodez'), e('D2', 'Rodez', { puis: ['D3'], suite: 'D3' }), e(null, 'Rodez'), e('D1', 'Rodez'), e('A77', 'Rodez'), e('N7', 'Mende')]),
    [['D1', 'Rodez', 40, 'D2, D3'], ['A77', 'Rodez', 10, ''], ['N7', 'Mende', 10, '']]);
  assert.equal(memeCap([e('D1', 'Rodez'), e('D2', 'Mende')]).length, 2);                                   // la direction change
  assert.equal(memeCap([e('N7', 'Rodez'), e('D2', 'Rodez')]).length, 2);                                    // une nationale garde sa ligne
  assert.equal(memeCap([e('D1', 'Rodez', { sortie: { n: '4', ref: null } }), e('D2', 'Rodez')]).length, 2);  // une sortie à guetter
  const m = memeCap([e('D1', 'Rodez'), e('D2', 'Rodez', { tourne: true, suite: 'Mende', ensuite: { vers: 'Mende', panneau: 'vert' } }), e('D3', 'Mende')]);   // la ville suivante se garde
  assert.deepEqual(m.map(x => [x.suite, x.ensuite?.vers]), [['D2', 'Mende'], ['', undefined]]);
  assert.equal(memeCap([e('D1', 'Rodez', { tourne: true }), e('D2', 'Rodez')]).length, 2);
  assert.equal(memeCap([e('D1', null, { bac: 'x' }), e('D2', null)]).length, 2);
});

test('villesEtape : les plus peuplées, dans l\'ordre, sur départementale seulement (3.120.0)', () => {
  const pts = Array.from({ length: 101 }, (_, i) => [45, 2 + i * 0.0127]), v = (nom, km, pop, d = 0) => [nom, 45 + d / 111, 2 + km * 0.0127, pop];   // 1 km par point
  const villes = [v('Un', 20, 50), v('Collée', 24, 10), v('Loin', 50, 900, 6), v('Deux', 60, 80), v('Bout', 99, 99), v('Arrivée', 80, 70)], bourgs = [v('Bourg', 40, 0)], e = { ref: 'D1', i0: 0, i1: 100 };
  const noms = (e, o = {}) => villesEtape(pts, e, { villes, bourgs, sauf: ['Arrivée', null], ...o }).map(x => x.nom);
  assert.deepEqual(noms(e), ['Un', 'Bourg', 'Deux']);
  assert.ok(Math.abs(villesEtape(pts, e, { villes, bourgs })[0].i - 20) <= 1);
  assert.deepEqual(noms(e, { i0: 30 }), ['Bourg', 'Deux']);
  for (const ref of ['N1', 'M6', 'Périph']) assert.deepEqual(noms({ ...e, ref }), []);
  assert.deepEqual(noms({ ...e, auto: true }), []);
  assert.equal(noms(e, { villes: [10, 20, 30, 40, 50, 60].map(k => v(`V${k}`, k, k)), bourgs: [] }).join(), 'V30,V40,V50,V60');
});

test('poserArrets : le plein a sa ligne, la même route continue après lui (3.136.0)', () => {
  const r = trajet([[null, 5], ['D1', 45], ['A3', 100, { sortie: '12' }], ['N5', 50, { vers: 'Cap' }]]), kmA = i => 5 * i;   // un point tous les 5 km
  const peages = [{ i: 12, texte: 'Un', prix: 2 }, { i: 28, texte: 'Deux', prix: 3 }], coupes = [{ i: 14, nom: 'Bourg' }, { i: 26, nom: 'Pont' }];
  const l = feuilleRoute(r, { villes: [], peages, coupes }), somme = l => l.reduce((s, e) => s + e.km, 0), arret = { km: 100, nom: 'Station', prix: 1.7 };
  assert.deepEqual(l.map(e => e.ref), ['D1', 'A3', 'N5']);
  const f = poserArrets(l, [arret], r.pts, kmA, { coupes, villes: [] });
  assert.deepEqual(f.map(e => [e.ref, e.arret?.nom || null, e.i0, e.i1, Math.round(e.km)]), [['D1', null, 0, 10, 50], ['A3', null, 10, 20, 50], ['A3', 'Station', 20, 30, 50], ['N5', null, 30, 40, 50]]);
  assert.equal(Math.round(somme(f)), Math.round(somme(l)), 'pas un km de perdu');
  assert.deepEqual(f.slice(1, 3).map(e => [e.peages.map(p => p.prix), e.coupes, e.sortie?.n || null]), [[[2], ['Bourg'], null], [[3], ['Pont'], '12']], 'chaque péage et chaque sortie de son côté');
  // Deux pleins, dont deux dans la même étape.
  assert.deepEqual(poserArrets(l, [{ km: 70 }, { km: 120 }], r.pts, kmA, { coupes, villes: [] }).map(e => [e.i0, e.i1, !!e.arret]), [[0, 10, false], [10, 14, false], [14, 24, true], [24, 30, true], [30, 40, false]]);
  assert.equal(poserArrets(l, [], r.pts, kmA).length, 3); assert.deepEqual(poserArrets([], [arret], r.pts, kmA), []);
});
test('poserArrets : un plein avant la première grande route vient entre « Départ » et elle ; juste à un changement, chaque ligne garde sa place', () => {
  const r = trajet([[null, 10], ['A3', 90], ['N5', 50, { vers: 'Cap' }]]), l = feuilleRoute(r, { villes: [] }), kmA = i => 5 * i;
  assert.equal(l[0].rues.i1, 2);
  const f = poserArrets(l, [{ km: 7 }], r.pts, kmA, { villes: [] });
  assert.deepEqual(f.map(e => [e.ref, !!e.arret, e.i0, e.i1, Math.round(e.km)]), [[null, true, 1, 2, 10], ['A3', false, 2, 20, 90], ['N5', false, 20, 30, 50]]);
  assert.deepEqual([f[0].rues.i1, f[0].rues.km, f[1].rues], [1, 5, null]);
  for (let km = 0; km <= 149; km++) {
    const g = poserArrets(l, [{ km }], r.pts, kmA, { villes: [] }), d = [0, ...(g[0].rues ? [g[0].rues.i1] : []), ...g.slice(1).map(e => e.i0), 30];
    assert.equal(g.filter(e => e.arret).length, 1); assert.ok(d.every((x, k) => !k || x > d[k - 1]), `plein à ${km} km : ${d}`); assert.equal(Math.round(g.reduce((s, e) => s + e.km, 0)), 150);
  }
});
test('poserArrets : « puis » s\'écrit du bon côté de la pompe ; jamais d\'arrêt sur un bac', () => {
  const r = trajet([['A3', 100], ['N5', 50]]), e = (i0, i1, x = {}) => ({ ref: 'N7', i0, i1, km: i1 - i0, vers: null, puis: ['D9'], suite: 'D9', iPuis: 60, ensuite: null, sortie: null, peages: [], coupes: [], ...x });
  const s = km => poserArrets([e(0, 150)], [{ km }], r.pts, i => i, { villes: [] }).map(x => x.suite);
  assert.deepEqual([s(40), s(90)], [['', 'D9'], ['D9', '']]);
  assert.deepEqual(poserArrets([e(0, 80), e(80, 90, { bac: 'Bac' }), e(90, 150)], [{ km: 85 }], r.pts, i => i, { villes: [] }).map(x => [x.i0, !!x.arret, !!x.bac]), [[0, false, false], [79, true, false], [80, false, true], [90, false, false]]);
});

test('un petit trajet en ville se lit rue par rue', () => {
  const man = [['Rue du Départ', 0.2], ['Avenue Haute', 2], ['Rond-Point Haut', 0.1], ['Rue Courte', 0.1], ['Avenue Haute', 1], ['D 20', 3, 'Boulevard Sud'], ['Rue du Port', 0.6]]
    .map(([n, length, b], i) => ({ type: 10, length, time: 60, begin_shape_index: i, end_shape_index: i + 1, ...(n ? { street_names: [n] } : {}), ...(b ? { begin_street_names: [b, n] } : {}) }));
  const pts = Array.from({ length: 8 }, (_, i) => [47 + i / 100, 2]), l = rues(man), f = feuilleRues({ pts }, l);
  assert.deepEqual(f.map(e => [e.ref, e.rue]), [[null, 'Avenue Haute'], ['D20', 'Boulevard Sud'], [null, 'Rue du Port']]);
  assert.ok(Math.abs(f.reduce((s, e) => s + e.km, 0) - 7) < 1e-9);   // aucun km perdu
  assert.equal(f[0].i0, 0); assert.equal(f.at(-1).i1, 7);
  assert.equal(rues(man.map(m => ({ ...m, length: 10 }))).length, 0);   // un long trajet garde ses grandes lignes
  assert.deepEqual(feuilleRues({ pts }, undefined), []);
});
