// Fabrique enseignes-data.js : l'enseigne de chaque station (« E.Leclerc », « TotalEnergies Access »), que le flux de prix de l'État ne donne pas (3.130.0),
// et la vraie place de celles qu'il situe mal (3.135.0).
//   NODE_USE_ENV_PROXY=1 node outils/enseignes.mjs [--force]        (5 s)
// - Source : « Référentiel des noms et enseignes de stations-service », Chiffrex, d'après OpenStreetMap, ODbL, refait chaque semaine : le numéro officiel
//   de la station, puis son nom. L'ODbL demande la mention et les liens en bas de « Méthode de calcul » (index.html), et le fichier tiré reste sous ODbL.
// - Une seule écriture par enseigne : la plus fréquente (« ESSO » → « Esso »). Un nom rare qui en contient une connue la prend. Un nom qui ne dit rien
//   (« Station Service ») est retiré : la ville suffit.
// - Places : l'État arrondit souvent à trois décimales, ou met la station au milieu de sa rue ; le GPS menait alors dans les allées d'à côté. Celle
//   d'OpenStreetMap la remplace dès 20 m d'écart. Au-delà de 3 km, le rapprochement est douteux : celle de l'État reste.
import { writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dkm } from '../mixtes.js';

const SOURCE = 'https://www.data.gouv.fr/api/1/datasets/r/0207ded0-2d19-47af-b1a6-62915ec1b721';
const FLUX = 'https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/prix-des-carburants-en-france-flux-instantane-v2/exports/json?select=id,geom';
const FICHIER = new URL('../enseignes-data.js', import.meta.url), SEUIL = 0.95;   // part des stations de l'État qui doivent avoir la leur
const PRES = 0.02, LOIN = 3;   // km entre la place de l'État et celle d'OpenStreetMap

/** Une ligne de tableur : champs séparés par des virgules, parfois entre guillemets. */
const champs = l => [...l.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map(m => (m[1] ?? m[2]).replace(/""/g, '"').trim());
const VAGUE = /^(ma )?station([ -]?(service|essence|24\/24|libre-service|marché))*$|^carburants?( services?)?$|^indépendante?$|^delete tag/i;
const cle = n => n.normalize('NFD').replace(/[^\p{L}\d]/gu, '').toLowerCase();
const mots = n => ` ${n.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z\d]+/g, ' ').trim()} `;
const AUTRES = { ' super u ': 'Système U', ' hyper u ': 'Système U', ' u express ': 'Système U', ' total access ': 'TotalEnergies Access', ' total ': 'TotalEnergies' }, CONNUE = 25, RARE = 10;   // stations
/** Un nom rare qui en contient un connu prend le sien, le plus long d'abord : « Station essence Carrefour … » → « Carrefour ». */
function ranger(par) {
  const connus = [...[...par.values()].filter(g => g.ids.size >= CONNUE).map(g => [mots(nomDe(g)), nomDe(g)]), ...Object.entries(AUTRES)].sort((a, b) => b[0].length - a[0].length);
  for (const [k, g] of par) {
    if (g.ids.size >= RARE) continue;
    const m = mots(nomDe(g)), nom = connus.find(([c]) => m.includes(c))?.[1], la = nom && [...par.values()].find(x => x !== g && nomDe(x) === nom);
    if (la) { for (const x of g.ids) la.ids.add(x); par.delete(k); }
  }
}
const nomDe = g => [...g.noms].sort((a, b) => b[1] - a[1])[0][0];
/** Le tableau → [[nom, numéros en ordre]], la plus répandue d'abord. */
export function parEnseigne(csv) {
  const [tete, ...lignes] = csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/).map(champs), id = tete.indexOf('id_station_officiel'), nom = tete.indexOf('nom_normalise');
  if (id < 0 || nom < 0) throw new Error(`colonnes inconnues : ${tete}`);
  const par = new Map();
  for (const l of lignes) {
    const n = (l[nom] || '').split(/[;|]/)[0].trim().replace(/\s+/g, ' '); if (!n || VAGUE.test(n) || !(+l[id] > 0)) continue;
    const g = par.get(cle(n)) || par.set(cle(n), { noms: new Map(), ids: new Set() }).get(cle(n));
    g.noms.set(n, (g.noms.get(n) || 0) + 1); g.ids.add(+l[id]);
  }
  ranger(par);
  return [...par.values()].map(g => [nomDe(g), [...g.ids].sort((a, b) => a - b)]).sort((a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1));
}
/** Lu par lireEnseignes (stations.js) : chaque numéro par son écart au précédent, en base 36. */
export const ecrire = l => l.map(([nom, ids]) => `${nom}|${ids.map((x, i) => (x - (ids[i - 1] || 0)).toString(36)).join(' ')}`).join('\n');
/** Les stations de l'État (`flux`) mal situées → [[numéro, lat, lon]], par numéro. */
export function places(csv, flux) {
  const [tete, ...lignes] = csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/).map(champs), [id, la, lo] = ['id_station_officiel', 'latitude_osm', 'longitude_osm'].map(c => tete.indexOf(c));
  if (id < 0 || la < 0 || lo < 0) throw new Error(`colonnes inconnues : ${tete}`);
  const osm = new Map(lignes.filter(l => l[la] && l[lo]).map(l => [+l[id], [+l[la], +l[lo]]]));
  return flux.filter(x => x.geom && osm.has(+x.id)).map(x => [+x.id, ...osm.get(+x.id), dkm([x.geom.lat, x.geom.lon], osm.get(+x.id))])
    .filter(x => x[3] >= PRES && x[3] <= LOIN).map(x => x.slice(0, 3)).sort((a, b) => a[0] - b[0]);
}
/** Lu par lirePlaces (stations.js) : numéro, latitude, longitude (dix-millièmes de degré, 5 m), chacun par son écart à la station d'avant, en base 36. */
export const ecrirePlaces = l => l.map(([id, la, lo]) => [id, Math.round(la * 1e4), Math.round(lo * 1e4)]).map((x, i, t) => x.map((v, k) => (v - (t[i - 1]?.[k] || 0)).toString(36)).join(' ')).join(',');

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [csv, flux] = await Promise.all([SOURCE, FLUX].map(async u => { const r = await fetch(u); if (!r.ok) throw new Error(`${r.status} : ${u}`); return r.text(); }));
  const l = parEnseigne(csv), connus = new Set(l.flatMap(x => x[1])), etat = JSON.parse(flux), part = etat.filter(x => connus.has(+x.id)).length / etat.length, pl = places(csv, etat);
  console.log(`${connus.size} stations, ${l.length} enseignes ; ${(100 * part).toFixed(1)} % des ${etat.length} stations de l'État`);
  console.log(`${pl.length} stations replacées (${(100 * pl.length / etat.length).toFixed(0)} %)`);
  console.log(l.slice(0, 25).map(([n, i]) => `${n} ${i.length}`).join(', '));
  if (part < SEUIL && existsSync(FICHIER) && !process.argv.includes('--force')) { console.error('Trop de stations sans enseigne : fichier non écrit (--force pour passer outre).'); process.exit(1); }
  await writeFile(FICHIER, `// Fichier généré par outils/enseignes.mjs : ne pas modifier à la main.
// L'enseigne de chaque station : nom|numéros officiels (lireEnseignes, stations.js), et la place de celles que l'État situe mal (lirePlaces).
// Noms, enseignes et places des stations : Chiffrex (chiffrex.fr), d'après OpenStreetMap – © les contributeurs d'OpenStreetMap, ODbL
// (https://opendatacommons.org/licenses/odbl/1-0/). Ce fichier, qui en est tiré, est sous la même licence.
export const ENSEIGNES = \`${ecrire(l).replace(/[\\`$]/g, '\\$&')}\`;
export const PLACES = '${ecrirePlaces(pl)}';
`);
}
