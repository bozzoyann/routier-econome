// Le plein le moins cher sur la route (3.67.0) : prix du jour de chaque station le long du trajet (même flux officiel que
// carburant.js), une par portion du trajet. Une requête par trajet affiché et par centaine de stations, une fois la recherche finie.
import { API_CARBU, CHAMPS } from './carburant.js';
import { dkm, cumul } from './mixtes.js';
import { fetchDelai } from './routing.js';
import { garde } from './garde.js';
import { jourOuvre } from './tickets.js';

const fetchStations = garde(fetchDelai(), { vie: 3 * 3600e3 });

export const PLEIN_L = 40;       // litres du plein qui sert à chiffrer le gain
const PRES_KM = 4;               // à vol d'oiseau de la route : la marge des zones demandées
const DEPART_KM = 4;             // au départ, on accepte d'aller un peu plus loin : le quartier est connu
const DETOUR = 2.8;              // aller-retour, par les rues : km parcourus par km à vol d'oiseau
const KMH = 25;                  // sur ce détour, en ville : 2 à 4 min par km parcouru, mesuré sur onze stations
const AIRE_KM = 0.6;             // une aire d'autoroute borde la chaussée
const JOURS = 4;                 // prix plus vieux : ignorés

/** Faut-il un plein en route (3.116.0) ? `litres` : ceux du trajet, au calcul ; `cuve` : ceux du réservoir ; `la` : ceux qu'il contient au départ ; `bas` : la réserve
 *  qu'on n'entame pas (3.133.0 ; elle remplace les 20 % de marge : chacun a la sienne, de quelques litres à la moitié du réservoir). */
const CUVE = 50, BAS = 10;
const VITE_KM = 30;              // parti sur la réserve : le plein se fait dans ces premiers km, ou à mi-chemin de la panne sèche
export const PLEIN_MIN = 10, PLEIN_MINS = [5, 10, 15, 20];   // minutes par plein, attente comprise (réglage, 3.117.0 ; 16 avant, trop long pour l'auteur)
export const nbPleins = (litres, { cuve = CUVE, bas = BAS, la = cuve } = {}) => Math.max(0, Math.ceil((litres - Math.max(0, la - bas)) / Math.max(1, cuve - bas) - 1e-9));
/** Où s'arrêter, en km depuis le départ : {n, max : avant d'entamer la réserve, min : assez loin pour finir avec le plein suivant, plein : km d'un plein}. */
export function reserve(litres, km, { cuve = CUVE, bas = BAS, la = cuve } = {}) {
  const n = nbPleins(litres, { cuve, bas, la }), parKm = Math.max(1e-6, litres / Math.max(1, km)), plein = Math.max(1, cuve - bas) / parKm;
  return { n, max: Math.min(km, Math.max((la - bas) / parKm, Math.min(VITE_KM, la / parKm / 2))), min: n === 1 ? Math.max(0, km - plein) : 0, plein };
}
/** Ce qu'il reste dans le réservoir en arrivant à une station, à `x` km du départ, `detour` (km) compris pour y aller : le plein est fait aux `arrets` (km) d'avant (3.134.0, demande de
 *  l'auteur). `litres` : ceux du trajet entier. À vide, 0 : il aurait fallu s'arrêter plus tôt. */
export function resteA(x, litres, km, { cuve = CUVE, la = cuve, arrets = [], detour = 0 } = {}) {
  const avant = arrets.filter(a => a < x).at(-1), parKm = litres / Math.max(1, km);
  return Math.max(0, (avant === undefined ? la : cuve) - (x - (avant ?? 0) + detour) * parKm);
}

/** De la moins chère à la plus chère (3.132.0), aux 10 centimes affichés, puis la plus proche. Mais à moins de `PAREIL` de la première, la plus proche passe devant : deux
 *  minutes de détour ne valent pas 5 centimes (3.133.0, accord de l'auteur). `eur` : le plein, détour compris ; `min` : les minutes. */
const PAREIL = 0.2;
export const dixieme = v => Math.round(v * 10) / 10;
export function parPrix(l, eur, min) {
  const m = x => Math.round(min(x)), bas = Math.min(...l.map(eur)), pareil = x => eur(x) - bas < PAREIL - 1e-9;
  return [...l].sort((a, b) => pareil(b) - pareil(a) || (pareil(a) && m(a) - m(b)) || dixieme(eur(a)) - dixieme(eur(b)) || min(a) - min(b));
}
/** « Le meilleur choix » en tête : le prix, plus 1 € par `seuil` minutes de détour, comme entre deux trajets (3.141.0, partout). Puis les autres, par prix : la moins chère
 *  reste sous les yeux. `sur` : celles qui peuvent être en tête, s'il y en a. */
export function ranger(l, eur, min, seuil = Infinity, sur = () => true) {
  const bon = l.filter(sur), un = parPrix(bon.length ? bon : l, x => eur(x) + min(x) / seuil, min)[0];
  return un ? [un, ...parPrix(l, eur, min).filter(x => x !== un)] : [];
}

const minutes = h => { const m = /^(\d{1,2})[.:h](\d{2})$/.exec(String(h || '').trim()); return m ? +m[1] * 60 + +m[2] : null; };
/** Les horaires de l'État, texte JSON → { n° du jour (1 : lundi) : [[ouverture, fermeture] en minutes], [] : fermé }. Un jour vide est inconnu : absent. */
export function lireHoraires(texte) {
  let j; try { j = JSON.parse(texte)?.jour; } catch (e) { return {}; }
  const out = {};
  for (const d of [j].flat()) {
    if (!d) continue;
    const l = [d.horaire].flat().filter(Boolean).map(h => [minutes(h['@ouverture']), minutes(h['@fermeture'])]).filter(([a, b]) => a !== null && b !== null);
    if (l.length) out[+d['@id']] = l.map(([a, b]) => [a, b <= a ? b + 1440 : b]); else if (d['@ferme'] === '1') out[+d['@id']] = [];
  }
  return out;
}
/** Ouverte à l'heure `t` (ms) ? {etat : 'ouvert' | 'ferme' | 'inconnu', fin : ms, null si 24 h/24}. L'automate, l'État, puis TomTom (`plages`). Un jour
 *  férié, les horaires du jour ne disent rien. */
export function ouverture(s, t) {
  if (s.h24) return { etat: 'ouvert', fin: null };
  const d = new Date(t), minuit = new Date(d.getFullYear(), d.getMonth(), d.getDate()), hier = new Date(minuit); hier.setDate(hier.getDate() - 1);
  const ferie = x => x.getDay() % 6 !== 0 && !jourOuvre(x), jour = x => (ferie(x) ? undefined : s.jours?.[x.getDay() || 7]);
  for (const base of [hier, minuit]) for (const [a, b] of jour(base) || []) { const de = +base + a * 6e4, fin = +base + b * 6e4; if (t >= de && t < fin) return { etat: 'ouvert', fin }; }
  if (jour(minuit)) return { etat: 'ferme' };
  if (s.plages) { const x = s.plages.find(([a, b]) => t >= a && t < b); return x ? { etat: 'ouvert', fin: x[1] - x[0] > 6 * 864e5 ? null : x[1] } : { etat: 'ferme' }; }
  return { etat: 'inconnu' };
}

/** Le trajet découpé en boîtes [sud, ouest, nord, est] qui le contiennent, avec `marge` km autour. Quarante au plus : l'adresse reste courte. */
export function boites(pts, { marge = DEPART_KM, max = 40 } = {}) {
  const cum = cumul(pts), pas = Math.max(12, cum.at(-1) / max), out = [];
  let b = null, n = 0;
  pts.forEach(([la, lo], i) => {
    if (!b || cum[i] > n * pas) { b = [la, lo, la, lo]; out.push(b); n = Math.floor(cum[i] / pas) + 1; if (i) { const [a, o] = pts[i - 1]; etendre(b, a, o); } }
    etendre(b, la, lo);
  });
  return out.slice(0, max + 1).map(([s, o, n, e]) => { const dla = marge / 111.2, dlo = marge / (111.2 * Math.cos(s * Math.PI / 180)); return [s - dla, o - dlo, n + dla, e + dlo].map(x => +x.toFixed(3)); });
}
const etendre = (b, la, lo) => { b[0] = Math.min(b[0], la); b[1] = Math.min(b[1], lo); b[2] = Math.max(b[2], la); b[3] = Math.max(b[3], lo); };

/** Les stations de ces boîtes qui vendent ce carburant, prix récent, cent à la fois à partir de `debut` (le plus que rend `records`). */
const PAGE = 100;
export function urlStations(carbu, pts, debut = 0) {
  const c = CHAMPS[carbu];
  if (!c || !pts || pts.length < 2) return null;
  const p = new URLSearchParams({ select: `id,ville,pop,geom,horaires,horaires_automate_24_24 as h,${c}_prix as p`,
    where: `${c}_prix > 0 and ${c}_maj >= now(days=-${JOURS}) and (${boites(pts).map(b => `in_bbox(geom,${b.join(',')})`).join(' or ')})`, order_by: 'id', limit: PAGE, offset: debut });
  return `${API_CARBU}?${p}`;
}

/** L'enseigne de chaque station (enseignes-data.js, 3.130.0) : une ligne par nom, puis ses numéros, chacun écrit par son écart au précédent. → Map numéro → nom */
export function lireEnseignes(texte) {
  const out = new Map();
  for (const l of texte.split('\n')) { const [nom, ids = ''] = l.split('|'); let id = 0; for (const x of ids.split(' ')) if (x) out.set(id += parseInt(x, 36), nom); }
  return out;
}
/** La vraie place des stations que l'État situe mal (enseignes-data.js, 3.135.0) : numéro, latitude, longitude, par écart à la station d'avant. → Map numéro → [lat, lon] */
export function lirePlaces(texte) {
  const x = [0, 0, 0];
  return new Map(texte.split(',').filter(Boolean).map(l => { l.split(' ').forEach((v, k) => { x[k] += parseInt(v, 36); }); return [x[0], [x[1] / 1e4, x[2] / 1e4]]; }));
}

/** « GIEN », « gien » → « Gien » ; les petits mots restent en minuscules. */
export const nomVille = s => (/[a-z][A-Z]|[A-Z][a-z]/.test(s = String(s || '').trim()) ? s : s.toLowerCase().replace(/(^|[\s'’-])([\p{L}])/gu, (m, a, l) => a + l.toUpperCase()).replace(/([\s-])(De|Du|Des|Le|La|Les|En|Sur|Sous|Et|Aux?|L|D)(?=[\s'’-])/gu, (m, a, x) => a + x.toLowerCase()));
export const lireStations = json => (Array.isArray(json?.results) ? json.results : []).filter(x => x && x.p > 0 && x.geom && isFinite(x.geom.lat) && isFinite(x.geom.lon))
  .map(x => ({ id: x.id, ville: nomVille(x.ville), auto: x.pop === 'A', h24: x.h === 'Oui', prix: x.p, jours: lireHoraires(x.horaires), p: [x.geom.lat, x.geom.lon] }));

/** Le tracé à un point tous les 300 m environ : [lat, lon, km depuis le départ, indice]. Largement assez fin pour « à 1,5 km ». */
function grossier(pts) {
  const cum = cumul(pts), out = [];
  pts.forEach((p, i) => { if (!i || i === pts.length - 1 || cum[i] - out.at(-1)[2] >= 0.3) out.push([p[0], p[1], cum[i], i]); });
  return out;
}
/** Les stations le long du tracé, ou null (hors ligne, service indisponible, pas de carburant au litre). */
export async function chercherStations(carbu, pts, fetchFn = fetchStations) {
  if (!urlStations(carbu, pts)) return null;
  // `records` et non `exports/json` (3.103.0) : le 26 décembre 2026, l'export ne répondait plus, et la pompe disparaissait.
  const page = async i => { try { const r = await fetchFn(urlStations(carbu, pts, i * PAGE)); return r.ok ? await r.json() : null; } catch (e) { return null; } };
  const une = await page(0);
  if (!une) return null;
  const suite = await Promise.all(Array.from({ length: Math.max(0, Math.ceil(une.total_count / PAGE) - 1) || 0 }, (_, i) => page(i + 1)));
  return [une, ...suite].flatMap(lireStations);
}

/** Où la station se trouve par rapport au trajet : {d : km à vol d'oiseau, km : km depuis le départ, i : point du tracé}. */
function situer(G, p) {
  let d = Infinity, i = 0, km = 0;
  const kx = Math.cos(p[0] * Math.PI / 180);
  for (let j = 1; j < G.length; j++) {
    const a = G[j - 1], b = G[j], ay = a[0] - p[0], by = b[0] - p[0];
    if (ay * by > 0 && Math.min(Math.abs(ay), Math.abs(by)) > 0.1) continue;   // loin au nord ou au sud
    const ux = (b[1] - a[1]) * kx, uy = b[0] - a[0], vx = (p[1] - a[1]) * kx, vy = -ay, l = ux * ux + uy * uy, f = l ? Math.max(0, Math.min(1, (ux * vx + uy * vy) / l)) : 0;
    const e = 111.2 * Math.hypot(vx - f * ux, vy - f * uy);
    if (e < d) { d = e; i = f < 0.5 ? a[3] : b[3]; km = a[2] + f * (b[2] - a[2]); }
  }
  return { d, km, i };
}

/** Euros gagnés sur un plein, le détour (`km`) payé. */
export const gainPlein = (s, km, { prixRef, kmCout = 0.2, litres = PLEIN_L }) => litres * (prixRef - s.prix) - km * kmCout;
/** Les deux points du trajet entre lesquels mesurer le détour d'une station (routing.js detourPar) : 3 km avant, 3 km après ; dès le départ si elle est tout près. */
export function autour(pts, km, marge = 3) {
  const cum = cumul(pts), a = x => pts[Math.max(0, cum.findIndex(c => c >= Math.min(x, cum.at(-1))))];
  return km < marge ? [pts[0], a(2 * marge)] : [a(km - marge), a(km + marge)];
}
/** Sans les stations plus chères et plus loin que la plus rapide ouverte à l'arrivée : rien à y gagner (3.117.0, demande de l'auteur). Si aucune de celles qui
 *  restent n'est ouverte 24 h/24, une seule de plus, la meilleure qui l'est (3.118.0). `ouverte`, `toujours` : ouverte à l'arrivée, 24 h/24 ; `eur` : ce que coûte
 *  le plein, détour compris ; `seuil` : minutes par euro. Une plus proche aux horaires incertains reste : elle peut servir. */
export function sansInutiles(l, { ouverte, toujours, eur, seuil = Infinity }) {
  const q = l.filter(ouverte).sort((a, b) => a.min - b.min || eur(a) - eur(b))[0]; if (!q) return l;
  const bon = new Set(l.filter(x => x === q || x.min < q.min || eur(x) < eur(q))), note = x => eur(x) + x.min / seuil;
  if (![...bon].some(toujours)) { const s = l.filter(toujours).sort((a, b) => note(a) - note(b))[0]; if (s) bon.add(s); }
  return l.filter(x => bon.has(x));
}
/** Une station tous les 200 km environ, trois au moins (demande de l'auteur) : au-delà d'une par portion, les meilleures, où qu'elles soient (3.102.1). */
const PORTION_KM = 200, MINI = 3, MAXI = 8;
const LONG_KM = 100, A_SEC_KM = 15;   // à partir de là, un trajet long ; parti presque à sec : une station dans les premiers km
export const LOIN_MIN = 10;                  // minutes de détour au plus, quand le gain ne les paie pas ; au-delà, seulement s'il manque une station
const SORTIE_MIN = 3;                 // quitter une voie rapide et y revenir, avant toute mesure
const INCERTAINE = 1;                 // €: ce que doit rapporter de plus une station sans automate 24 h/24, peut-être fermée (3.103.0)
const VOISINE = 3;                    // €: ce que doit rapporter de plus une station voisine d'une autre (un cinquième du trajet) : du choix en route
/** À droite du sens de la marche : l'aire d'en face ne sert à rien. */
function aDroite(pts, i, p) {
  const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], kx = Math.cos(p[0] * Math.PI / 180);
  return (b[1] - a[1]) * kx * (p[0] - a[0]) - (b[0] - a[0]) * (p[1] - a[1]) * kx <= 0;
}
/**
 * Les stations possibles, de la plus rentable à la moins rentable : `note`, en euros. Elle compte les minutes du détour en euros (`seuil` : minutes par euro). Le gain compte un
 * plein de 40 L face au prix du calcul (`prixRef`), moins le détour (`kmCout`, €/km). `detours` : ceux déjà mesurés (id → {km, min}, null si inconnu),
 * les autres sont estimés. `horaires` : sans automate 24 h/24, à vérifier. Écartées : à plus de 4 km, aire d'en face, et celles du bord d'une section à péage,
 * sauf ses aires : on n'en sort pas là. `arret` (reserve) : le plein se fait entre ces km ; `quand(km)` : l'heure de passage (ms), une station fermée à cette heure est écartée. `sortie` : il faut quitter une voie rapide gratuite. `d` : km à vol d'oiseau de la route.
 */
function possibles(r, stations, { prixRef, kmCout = 0.2, seuil = Infinity, detours = new Map(), litres = PLEIN_L, quand = null, doute = INCERTAINE } = {}) {
  const pts = r.pts, G = grossier(pts), total = G.at(-1)[2], dans = (l, i) => (l || []).some(h => i >= h.i0 && i <= h.i1);
  const euros = s => s.gain - s.min / seuil - (s.horaires ? doute : 0);
  const vues = stations.map(s => {
    const o = situer(G, s.p), dep = dkm(s.p, pts[0]), auto = dans(r.hw, o.i), m = detours.get(s.id), depart = !s.auto && dep <= DEPART_KM && o.km <= DEPART_KM * 2;
    if (detours.has(s.id) && !m) return null;
    const la = s.auto ? (auto && o.d <= AIRE_KM && aDroite(pts, o.i, s.p) ? { d: 0, km: o.km } : null)
      : depart ? { d: Math.min(o.d, dep), km: o.km } : o.d <= PRES_KM && !dans(r.peages, o.i) ? o : null;
    if (!la) return null;
    const sortie = auto && !s.auto && !depart, km = m ? m.km : la.d * DETOUR, min = m ? m.min : la.d * DETOUR / KMH * 60 + (sortie ? SORTIE_MIN : 0), gain = gainPlein(s, km, { prixRef, kmCout, litres }), ouv = s.auto ? { etat: 'ouvert', fin: null } : quand ? ouverture(s, quand(la.km)) : { etat: s.h24 ? 'ouvert' : 'inconnu', fin: null };
    if (ouv.etat === 'ferme') return null;
    return { ...s, km: la.km, d: la.d, min, gain, sortie, note: 0, horaires: ouv.etat === 'inconnu', fin: ouv.fin, loin: !!m && min > Math.max(LOIN_MIN, gain * seuil) };
  }).filter(Boolean);
  for (const s of vues) s.note = euros(s);
  return { total, euros, vues: vues.sort((a, b) => b.note - a.note) };
}
/** Celle qu'on coche d'office quand il faut un plein, au seuil d'économie des trajets (3.140.0, choix de l'auteur ; la moins chère en 3.138.0) : le prix d'un plein, carburant et usure
 *  du détour compris, plus 1 € par `seuil` minutes de détour (Infinity : la moins chère), à `LOIN_MIN` de détour au plus s'il y en a. Là où le réservoir le permet : avant la réserve, et assez loin pour finir. À 20 centimes près, la plus proche (parPrix). */
export function aCocher(l, { arret, km, seuil = Infinity }) {
  if (!arret?.n) return null;
  const min = arret.n === 1 ? arret.min : Math.max(0, km - arret.n * arret.plein), bon = l.filter(s => s.km <= arret.max && s.km >= min), pres = bon.filter(s => Math.round(s.min) <= LOIN_MIN);
  return parPrix(pres.length ? pres : bon, s => (s.horaires ? INCERTAINE : 0) - s.gain + s.min / seuil, s => s.min)[0] || null;
}
/** Les stations à proposer sur un trajet, dans l'ordre de la route : une par portion, trois au moins ; celle à cocher et la moins chère en sont toujours. */
export function stationsUtiles(r, stations, o = {}) {
  const { total, euros, vues } = possibles(r, stations, o), { arret = null, seuil = Infinity } = o;
  if (arret?.n === 1) { const bon = vues.filter(s => s.km <= arret.max && s.km >= arret.min); if (bon.length) vues.splice(0, Infinity, ...sansInutiles(bon, { ouverte: s => !s.horaires, toujours: s => !s.horaires && !s.fin, eur: s => -s.gain, seuil })); }
  const n = Math.max(1, Math.min(MAXI, Math.round(total / PORTION_KM))), pas = total / n, prises = new Map();
  const ecart = s => Math.min(...[...prises].filter(([k]) => k >= 0).map(([, o]) => Math.abs(o.km - s.km)));
  const portion = s => (s.km <= A_SEC_KM ? -1 : Math.min(n - 1, Math.floor(s.km / pas)));
  for (const s of new Set([seuil, Infinity].map(v => aCocher(vues, { arret, km: total, seuil: v })))) if (s) prises.set(prises.has(portion(s)) ? n : portion(s), s);
  for (const s of vues.filter(x => !x.loin)) {
    const k = portion(s);
    if (!prises.has(k) && (k < 0 || ecart(s) >= pas * 0.36)) prises.set(k, s);
  }
  for (const pris = new Set(prises.values()); pris.size < MINI;) {
    const note = s => euros(s) - ([...pris].some(o => Math.abs(o.km - s.km) < total / 5) ? VOISINE : 0);
    const s = vues.filter(x => !pris.has(x)).sort((a, b) => a.loin - b.loin || note(b) - note(a))[0];   // les trop loin en dernier recours
    if (!s) break;
    pris.add(s); prises.set(n + pris.size, s);
  }
  return [...prises.values()].sort((a, b) => a.km - b.km);
}
/**
 * Petit trajet, moins de 100 km (3.130.0, demande de l'auteur) : le meilleur choix, au seuil d'économie (3.141.0), les deux moins chères ensuite, et la plus rapide. `rentable`, `rapide` :
 * leurs étiquettes, parfois sur la même (ranger). `eur` : ce qu'on met dans le réservoir (`litres`) et le carburant et l'usure du
 * détour ; ses minutes s'affichent à côté, à chacun de juger. Les candidates, elles, se choisissent pour un plein habituel (`plein`) : bouger la jauge n'en fait pas mesurer d'autres. Le détour estimé trompe (6 trajets sur 10 seulement montraient la vraie meilleure) : `A_MESURER` stations sont mesurées,
 * un tiers les plus près de la route, les autres au détour le plus court possible. Rien ne se montre avant la fin : le classement changerait sous le doigt.
 * Des horaires inconnus ne coûtent rien ici : l'étiquette dirait faux, et « Horaires à vérifier » est écrit dessous.
 */
export const petitTrajet = r => (r.km ?? cumul(r.pts).at(-1)) < LONG_KM;
const A_MESURER = 20, TRIO = 3;
function stationsPetit(r, lues, { detours, arret, seuil, ...reste }) {
  const o = { ...reste, seuil: Infinity, doute: 0 }, { litres = PLEIN_L, plein = litres, prixRef } = o;
  const voir = (lues, detours) => {
    const { vues } = possibles(r, lues, { ...o, detours }), bon = arret?.n === 1 ? vues.filter(s => s.km <= arret.max && s.km >= arret.min) : [];
    return bon.length ? bon : vues;
  };
  const vues = voir(lues, new Map()), court = s => gainPlein(s, 2 * s.d, { ...o, litres: plein });
  const pres = [...vues].sort((a, b) => a.d - b.d).slice(0, Math.ceil(A_MESURER / 3));
  const utiles = [...new Set([...pres, ...[...vues].sort((a, b) => court(b) - court(a))])].slice(0, A_MESURER);
  if (!litres || !utiles.every(s => detours.has(s.id))) return { utiles, bonnes: [] };   // réservoir plein : rien à mettre
  const l = ranger(voir(lues.filter(s => detours.has(s.id)), detours).map(s => ({ ...s, eur: litres * prixRef - s.gain })), s => s.eur, s => s.min, seuil);
  const rapide = [...l].sort((a, b) => Math.round(a.min) - Math.round(b.min) || a.eur - b.eur)[0];   // à la minute affichée ; à égalité, la plus rentable
  return { utiles, bonnes: [...new Set([...l.slice(0, TRIO), ...(rapide ? [rapide] : [])])].map((s, i) => ({ ...s, rentable: !i, rapide: s === rapide })) };
}
/** Ce que l'appli montre : `utiles`, les candidates, à mesurer ; `bonnes`, celles qui le sont. */
export function stationsProposees(r, lues, { detours = new Map(), ...o } = {}) {
  if (petitTrajet(r)) return stationsPetit(r, lues, { ...o, detours });
  return { utiles: stationsUtiles(r, lues, { ...o, detours }), bonnes: stationsUtiles(r, lues.filter(x => detours.has(x.id)), { ...o, detours }) };
}
/** Les points de passage pour Maps, la station comprise : elle prend la place du plus proche quand il y en a déjà `max`. */
export function passagesAvec(pts, passages, station, max = 3) {
  if (!station) return passages;
  const G = grossier(pts), km = p => situer(G, p).km;
  const l = passages.map(p => ({ p, km: km(p) }));
  while (l.length > max - 1) l.splice(l.reduce((m, x, i) => (Math.abs(x.km - station.km) < Math.abs(l[m].km - station.km) ? i : m), 0), 1);
  return [...l, { p: station.p, km: station.km }].sort((a, b) => a.km - b.km).map(x => x.p);
}
