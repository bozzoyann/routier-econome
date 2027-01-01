// Historique et favoris (3.67.0, 3.148.0) : gardés dans le navigateur, jamais envoyés. Fonctions pures sur une liste de
// {from, to, t} ; un lieu est {name, lat, lon}. « Ma position » se relocalise à chaque départ : ses coordonnées ne comptent pas.
import { dkm } from './mixtes.js';

export const ICI = 'Ma position', MAX_TRAJETS = 30;
/** « Ma position » avant toute lecture (3.145.0) : `t: 0`, donc relue avant de servir ; les coordonnées, jamais utilisées, gardent le trajet valable. */
export const ICI_A_LIRE = Object.freeze({ name: ICI, lat: 0, lon: 0, t: 0 });
const lieu = l => ({ name: l.name, lat: +(+l.lat).toFixed(5), lon: +(+l.lon).toFixed(5) });
const cleLieu = l => (l.name === ICI ? 'ici' : `${(+l.lat).toFixed(3)},${(+l.lon).toFixed(3)}`);   // à 100 m près
export const cleTrajet = t => `${cleLieu(t.from)}>${cleLieu(t.to)}`;
export const valable = l => !!l && typeof l.name === 'string' && isFinite(l.lat) && isFinite(l.lon) && l.lat !== null && l.lon !== null;
/** La liste lue dans le navigateur, sans ce qui serait abîmé. */
export const lireTrajets = l => (Array.isArray(l) ? l.filter(t => t && valable(t.from) && valable(t.to)) : []);

/** Un trajet vient d'être cherché : en tête, une fois chacun ; les plus vieux s'effacent. */
export function noterTrajet(liste, from, to, t = Date.now()) {
  const x = { from: lieu(from), to: lieu(to), t };
  return [x, ...liste.filter(y => cleTrajet(y) !== cleTrajet(x))].slice(0, MAX_TRAJETS);
}
/** L'historique (3.148.0) : les trajets entiers, le dernier cherché d'abord, sans celui déjà saisi. */
export function historique(liste, actuel = null) {
  const cle = actuel && cleTrajet(actuel);
  return liste.filter(t => cleTrajet(t) !== cle).sort((a, b) => b.t - a.t);
}
/** « Ma position », gardée dans l'historique, prend le nom de la ville la plus proche : on sait d'où l'on avait cherché (3.148.0, demande de l'auteur).
 *  Le point reste exact. `villes` : [nom, lat, lon…]. Jamais lue (0, 0), ou sans ville à 30 km : telle quelle. */
export const GARDEE = ' (position gardée)';
export function nommerPosition(l, villes) {
  if (l.name !== ICI || (!l.lat && !l.lon)) return l;
  const [v, d] = villes.reduce((m, o) => { const k = dkm([o[1], o[2]], [l.lat, l.lon]); return k < m[1] ? [o[0], k] : m; }, ['', 30]);
  const de = /^Les /.test(v) ? `des ${v.slice(4)}` : /^Le /.test(v) ? `du ${v.slice(3)}` : /^[aeiouyâàéèêëîïôœ]/i.test(v) ? `d'${v}` : `de ${v}`;
  return v ? { ...l, name: `${d > 4 ? `Près ${de}` : v}${GARDEE}` } : l;
}

// Favoris (3.148.0) : des destinations seules, dans l'ordre où on les ajoute ; {name, lat, lon, nom}, `nom` choisi ou absent.
export const MAX_NOM = 20;
/** Lus dans le navigateur ; jamais écrits encore : les destinations des trajets mis en favori avant la 3.148.0. */
export const lireFavoris = (l, trajets = []) => (Array.isArray(l) ? l.filter(valable) : trajets.filter(t => t.fav && t.to.name !== ICI).reduce((f, t) => (rangFavori(f, t.to) < 0 ? [...f, lieu(t.to)] : f), []));
export const rangFavori = (favoris, l) => favoris.findIndex(f => cleLieu(f) === cleLieu(l));
/** L'étoile : ajoute la destination, ou la retire. */
export const basculerFavori = (favoris, l) => { const i = rangFavori(favoris, l); return i < 0 ? [...favoris, lieu(l)] : favoris.filter((f, k) => k !== i); };
/** Le nom choisi ; vide, celui du lieu revient. */
export const renommerFavori = (favoris, i, nom) => favoris.map((f, k) => { if (k !== i) return f; const { nom: ancien, ...nu } = f, n = nom.trim().slice(0, MAX_NOM); return n && n !== nomCourt(f.name) ? { ...nu, nom: n } : nu; });
/** Un lieu venu du GPS : l'historique le montre par la cible de « Ma position » (3.148.1). */
export const duGps = l => l.name === ICI || l.name.endsWith(GARDEE);
export const memeLieu = (a, b) => cleLieu(a) === cleLieu(b);
/** Ce qu'une pastille écrit d'un lieu : son nom choisi s'il est en favori. */
export const nomAffiche = (favoris, l) => favoris[rangFavori(favoris, l)]?.nom || nomCourt(l.name);

const simple = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
/** Les lieux déjà utilisés qui commencent par `debut` (un mot au moins), le plus récent d'abord ; `sauf` : nom à taire. */
export function lieuxRecents(liste, debut = '', { sauf = [], n = 5 } = {}) {
  const q = simple(debut), vus = new Set(), out = [];
  for (const t of [...liste].sort((a, b) => b.t - a.t)) for (const l of [t.to, t.from]) {
    const k = cleLieu(l), nom = simple(l.name);
    if (l.name === ICI || l.name.endsWith(GARDEE) || vus.has(k) || sauf.includes(l.name) || (q && !(' ' + nom).includes(' ' + q))) continue;
    vus.add(k); out.push(l);
  }
  return out.slice(0, n);
}
/** « Ma position » bouge de quelques mètres à chaque lecture : la recherche de la veille ne servait plus (3.78.0). Un départ déjà connu est
 *  repris s'il est tout près : à 1 km dès 50 km de trajet, à 2 % du trajet en dessous, jamais moins de 150 m. D'abord un départ déjà
 *  utilisé pour ce trajet (ses réponses sont gardées), sinon le plus proche. `autre` : l'autre bout du trajet. */
export function departConnu(liste, ici, autre) {
  const rayon = Math.min(1, Math.max(0.15, dkm([ici.lat, ici.lon], [autre.lat, autre.lon]) / 50)), vers = cleLieu(autre);
  const [p] = liste.map(p => ({ p, d: dkm([p.lat, p.lon], [ici.lat, ici.lon]), autre: p.vers !== vers })).filter(x => x.d < rayon).sort((x, y) => x.autre - y.autre || x.d - y.d);
  return p ? { ...ici, lat: p.p.lat, lon: p.p.lon } : ici;
}
export const MAX_DEPARTS = 20;
export const noterDepartConnu = (liste, { lat, lon }, autre) => { const p = { lat, lon, vers: cleLieu(autre) }; return [p, ...liste.filter(x => x.lat !== lat || x.lon !== lon || x.vers !== p.vers)].slice(0, MAX_DEPARTS); };
export const lireDeparts = l => (Array.isArray(l) ? l.filter(p => p && isFinite(p.lat) && isFinite(p.lon) && p.lat !== null && p.lon !== null) : []);
/** Le nom sur une pastille : sans le département entre parenthèses. */
export const nomCourt = nom => nom.replace(/\s*\([^()]*\)$/, '') || nom;
