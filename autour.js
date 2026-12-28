// Trouver une station autour d'un lieu (3.115.0) : la plus rentable, détour compris, et la plus rapide. Fonctions pures et adresses des requêtes ;
// l'écran est dans app.js. Trois services : l'État (prix, horaires), Valhalla (tous les détours en une requête), TomTom avec une clé (horaires
// qui manquent, trafic aller et retour).
import { API_CARBU, CHAMPS } from './carburant.js';
import { nomVille } from './stations.js';
import { decode } from './cost.js';
import { dkm } from './mixtes.js';
import { jourOuvre } from './tickets.js';

export const RAYONS = [15, 40];   // km : le second seulement si le premier ne donne presque rien
export const ASSEZ = 3;           // stations, pour s'en tenir au premier
export const MESUREES = 20;       // stations envoyées à Valhalla
export const MONTREES = 6;        // sous la gagnante
const JOURS = 4;                  // prix plus vieux : ignorés
const COURBE = 1.3;               // km de route par km à vol d'oiseau, avant toute mesure

/** Les stations autour de `p` ({lat, lon}) qui vendent ce carburant à un prix récent, sans rupture (l'État en retire alors le prix), hors autoroute. */
export function urlAutour(carbu, p, rayon = RAYONS[0]) {
  const c = CHAMPS[carbu]; if (!c) return null;
  const ici = `geom'POINT(${p.lon.toFixed(4)} ${p.lat.toFixed(4)})'`;
  return `${API_CARBU}?${new URLSearchParams({ select: `id,ville,adresse,geom,horaires,horaires_automate_24_24 as h,${c}_prix as p,${c}_maj as m`,
    where: `${c}_prix > 0 and ${c}_maj >= now(days=-${JOURS}) and pop != 'A' and within_distance(geom, ${ici}, ${rayon}km)`, order_by: `distance(geom, ${ici})`, limit: '100' })}`;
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
/** « 12 RUE DE LA GARE » → « rue de la Gare » : sans numéro, pour départager deux stations de la même ville. */
const rue = s => nomVille(String(s || '').replace(/^\s*\d+[\s,]*(bis|ter)?\s+/i, '')).replace(/^\p{Lu}(?=\p{Ll})/u, x => x.toLowerCase());
/** Une station inscrite deux fois (même prix, à moins de 60 m) ne compte qu'une fois. */
const uniques = l => l.filter((s, i) => !l.slice(0, i).some(o => o.prix === s.prix && dkm(o.p, s.p) < 0.06));
export const lireAutour = json => uniques((Array.isArray(json?.results) ? json.results : []).filter(x => x && x.p > 0 && Number.isFinite(x.geom?.lat) && Number.isFinite(x.geom?.lon))
  .map(x => ({ id: x.id, ville: nomVille(x.ville), rue: rue(x.adresse), prix: x.p, maj: Date.parse(String(x.m).slice(0, 19)) || null, h24: x.h === 'Oui', jours: lireHoraires(x.horaires), p: [x.geom.lat, x.geom.lon] })));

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

/** Celles à mesurer : les moins chères, détour estimé à vol d'oiseau, et les plus proches. Les fermées sont déjà parties. */
export function aMesurer(l, p, { litres, kmCout, t = Date.now(), n = MESUREES } = {}) {
  const v = l.map(s => ({ s, d: dkm(s.p, [p.lat, p.lon]) })).filter(({ s, d }) => ouverture(s, t + d * 2 * 6e4).etat !== 'ferme');
  const pres = [...v].sort((a, b) => a.d - b.d).slice(0, Math.ceil(n / 3)), cout = x => litres * x.s.prix + 2 * COURBE * x.d * kmCout;
  return [...new Set([...pres, ...v.sort((a, b) => cout(a) - cout(b))])].slice(0, n).map(x => x.s);
}
/** Corps des deux requêtes Valhalla `sources_to_targets` : du lieu à chaque station, puis de chaque station au lieu (le serveur refuse au-delà de 100
 *  couples : tout en un seul tableau n'en laisserait que neuf). Sans péage : on n'en paie pas un pour un plein. */
export function corpsTemps(p, l) {
  const f = x => +x.toFixed(5), ici = [{ lat: f(p.lat), lon: f(p.lon) }], st = l.map(s => ({ lat: f(s.p[0]), lon: f(s.p[1]), search_filter: { min_road_class: 'residential' } }));
  return [[ici, st], [st, ici]].map(([sources, targets]) => JSON.stringify({ sources, targets, costing: 'auto', costing_options: { auto: { use_tolls: 0, use_highways: 1 } }, units: 'kilometers' }));
}
/** Aller et retour de chaque station, dans l'ordre : {aller, retour (min), km}, ou null si on n'y va pas. Null sans les deux réponses. */
export function lireTemps(allers, retours, n) {
  const A = allers?.sources_to_targets?.[0], R = retours?.sources_to_targets; if (!A || !R) return null;
  return Array.from({ length: n }, (_, i) => { const a = A[i], r = R[i]?.[0]; return a?.time > 0 && r?.time > 0 ? { aller: a.time / 60, retour: r.time / 60, km: a.distance + r.distance } : null; });
}

/** Horaires des stations autour d'un lieu, chez TomTom : une requête pour toutes. Il faut la recherche de lieux sur la clé. */
export const urlHoraires = (p, km) => `https://api.tomtom.com/maps/orbis/places/nearbySearch/.json?apiVersion=1&lat=${p.lat.toFixed(4)}&lon=${p.lon.toFixed(4)}&radius=${Math.ceil(km) * 1000}&limit=100&categorySet=7311&openingHours=nextSevenDays`;
const quand = x => { const [a, m, j] = x.date.split('-').map(Number); return +new Date(a, m - 1, j, x.hour, x.minute); };
export const lireLieux = json => (json?.results || []).filter(x => x.position && x.poi?.openingHours?.timeRanges?.length)
  .map(x => ({ p: [x.position.lat, x.position.lon], plages: x.poi.openingHours.timeRanges.map(r => [quand(r.startTime), quand(r.endTime)]) }));
const MEME_KM = 0.15;   // plus loin : une autre station
/** Donne à chaque station les horaires du lieu TomTom le plus proche ; un lieu ne sert qu'à la station dont il est le plus près. */
export function poserHoraires(l, lieux) {
  for (const x of lieux) {
    const s = l.reduce((m, o) => (!m || dkm(o.p, x.p) < dkm(m.p, x.p) ? o : m), null), d = s ? dkm(s.p, x.p) : Infinity;
    if (d < MEME_KM && !(s.dPlages <= d)) { s.plages = x.plages; s.dPlages = d; }
  }
}
/** TomTom, lieu → station → lieu en une requête : {aller, retour, km, trace de l'aller}, ou null. */
export function lireAllerRetour(json) {
  const [a, r] = json?.routes?.[0]?.legs || [], s = x => x?.summary?.travelTimeInSeconds / 60;
  if (!(s(a) > 0) || !(s(r) > 0)) return null;
  return { aller: s(a), retour: s(r), km: (a.summary.lengthInMeters + r.summary.lengthInMeters) / 1000, trace: a.encodedPolyline ? decode(a.encodedPolyline, a.encodedPolylinePrecision || 5) : null };
}

/** Ce que coûte le plein, détour compris : `eur`, `min` (aller et retour), `ouv` à l'arrivée. `trafic` : les mesures de TomTom sont `vrai` ; les autres
 *  stations suivent le même ralentissement, pour rester comparables. */
export function chiffrer(l, { litres, kmCout, t = Date.now() }) {
  const vus = l.filter(s => s.vrai && s.temps), som = (k) => vus.reduce((n, s) => n + s[k].aller + s[k].retour, 0), f = vus.length ? som('vrai') / som('temps') : 1;
  return l.filter(s => s.temps).map(s => {
    const x = s.vrai || { aller: s.temps.aller * f, retour: s.temps.retour * f, km: s.temps.km };
    return { s, aller: x.aller, retour: x.retour, min: x.aller + x.retour, eur: litres * s.prix + x.km * kmCout, ouv: ouverture(s, t + x.aller * 6e4) };
  }).filter(x => x.ouv.etat !== 'ferme');
}
export const MODES = { rapide: 'La plus rapide', rentable: 'La plus rentable' };
/** De la meilleure à la moins bonne. Une station aux horaires inconnus n'est jamais la première, sauf s'il n'y a que ça. */
export function classer(l, mode) {
  const k = mode === 'rapide' ? ['min', 'eur'] : ['eur', 'min'], t = [...l].sort((a, b) => a[k[0]] - b[k[0]] || a[k[1]] - b[k[1]]);
  const i = t.findIndex(x => x.ouv.etat === 'ouvert');
  return i > 0 ? [t[i], ...t.slice(0, i), ...t.slice(i + 1)] : t;
}
/** La prochaine à mesurer avec le trafic : la première de chaque mode, puis les deuxièmes. null : c'est fini. */
export function aSuivre(l, vues) {
  const r = classer(l, 'rentable'), v = classer(l, 'rapide');
  return [r[0], v[0], r[1], v[1]].find(x => x && !vues.has(x.s.id))?.s || null;
}
