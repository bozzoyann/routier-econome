// Le trajet lancé dans Maps (3.109.0) : retenu sur l'appareil, il reste le conseil de l'appli quand on recalcule en route. Un autre
// n'est proposé que s'il fait gagner assez. Maps prend tout l'écran, et le téléphone peut fermer l'appli entre-temps : tout ce qu'il
// faut est écrit au moment de l'appui, rien n'est gardé seulement en mémoire. Fonctions pures, testées sous Node (tests/lance.test.js).
import { encode, decode, ecartT } from './cost.js';
import { dkm, cumul, plusProche, reechantillonne, capDeg } from './mixtes.js';

export const GAIN_MIN = 5, GAIN_EUR = 5;   // un autre trajet se propose à partir de 5 min ou 5 € (choix de l'auteur)
export const VIE_MS = 24 * 3600e3;         // au-delà, le trajet lancé est oublié
export const LOIN_KM = 2;                  // plus loin de la route : elle n'est plus suivie
export const PARTI_KM = 1;                 // avant, on n'est pas encore parti : une recherche ordinaire
export const FIN_KM = 2;                   // ce qu'il reste à l'arrivée
export const SUR_ROUTE_KM = 0.06;          // sur la route, à la précision du GPS près : le calcul part de la bonne chaussée
const MEME_KM = 0.5, PRES_KM = 0.1, SUIVI_KM = 1, ESSAIS = 6, REFUS_MAX = 5;

const fin = pts => pts.at(-1), lieu = p => ({ lat: p[0], lon: p[1] });

/** Ce qu'on écrit à l'appui sur « Maps » : `r` le trajet, `etapes` celles du lien, `vers` la destination, `refus` ceux déjà refusés. */
// `lien` : le reste du lien Maps (sans péage, sans bac, station du plein) ; `feuille` : sa feuille de route (app.js donneesFeuille), à rouvrir sans rien recalculer.
export const noter = ({ r, etapes = [], vers, cran, refus = [], lien = {}, feuille = null }, t = Date.now()) => ({
  t, vers: { name: vers.name, lat: vers.lat, lon: vers.lon }, cran, pts: encode(r.pts, 5), etapes: etapes.map(p => [+p[0].toFixed(5), +p[1].toFixed(5)]),
  jumeau: !!r.jumeau, coupe: r.coupe ? r.coupe.gares.map(g => g.nom) : [], refus, lien, feuille
});
const feuilleLue = (d, n) => (d && Array.isArray(d.l) && Array.isArray(d.debuts) && d.debuts.length > 1 && d.debuts.every(i => i >= 0 && i < n) && Array.isArray(d.min) && d.min.length === d.debuts.length && Array.isArray(d.rythme) ? d : null);
/** Le trajet lu dans le navigateur, ou null : abîmé, ou trop vieux. */
export function lire(x, t = Date.now()) {
  try {
    if (!x || !(t - x.t < VIE_MS) || typeof x.vers.name !== 'string' || !isFinite(x.vers.lat) || !isFinite(x.vers.lon)) return null;
    const pts = decode(x.pts, 5);
    return pts.length > 1 && Array.isArray(x.etapes) && Array.isArray(x.refus) && !!x.lien && Array.isArray(x.coupe) ? { ...x, trace: pts, feuille: feuilleLue(x.feuille, pts.length) } : null;
  } catch (e) { return null; }
}

/** Où l'on en est du trajet lancé `l`, depuis la position `ici` vers `vers` ({lat, lon}) : {etat, …}.
 *  'autre' : autre destination ; 'depart' : pas encore parti ; 'fini' : arrivé, ou sorti de la route ;
 *  'route' : {reste : le tracé qui reste, etapes : celles encore devant, a : le départ du calcul}. */
export function ou(l, ici, vers) {
  if (dkm([l.vers.lat, l.vers.lon], [vers.lat, vers.lon]) > 0.3) return { etat: 'autre' };
  const T = l.trace, p = [ici.lat, ici.lon], [d, i] = plusProche(T, 0, T.length - 1, p), cum = cumul(T);
  if (d > LOIN_KM) return { etat: 'fini' };
  const [u, v] = [T[i], T[i + 1]], k = Math.cos(p[0] * Math.PI / 180), dx = (v[1] - u[1]) * k, dy = v[0] - u[0], n = dx * dx + dy * dy;
  const f = n ? Math.max(0, Math.min(1, ((p[1] - u[1]) * k * dx + (p[0] - u[0]) * dy) / n)) : 0, q = [u[0] + f * dy, u[1] + f * (v[1] - u[1])];
  const fait = cum[i] + dkm(u, q);
  if (cum.at(-1) - fait < FIN_KM) return { etat: 'fini' };
  if (fait < PARTI_KM) return { etat: 'depart' };
  const reste = [q, ...T.slice(i + 1)], au = e => { const [x, j] = plusProche(T, 0, T.length - 1, e); return x > PRES_KM ? -1 : cum[j] + dkm(T[j], e); };
  return { etat: 'route', reste, etapes: l.etapes.filter(e => au(e) > fait + 1), a: d <= SUR_ROUTE_KM ? { ...ici, lat: +q[0].toFixed(5), lon: +q[1].toFixed(5) } : ici };
}

export const A_COTE_KM = 0.3;      // une aire, un parking : encore sur le trajet
/** Maps suit-il le trajet ? `ici` : {lat, lon}. {etat: 'route' | 'hors' | 'arrive', ecart : km jusqu'à la route, passages : les étapes du lien encore devant}. */
export function suivre(l, ici) {
  const T = l.trace, cum = l.cum ||= cumul(T), p = [ici.lat, ici.lon], [ecart, i] = plusProche(T, 0, T.length - 1, p);
  const fait = Math.min(cum[i + 1], cum[i] + dkm(T[i], p)), total = cum.at(-1), au = q => cum[plusProche(T, 0, T.length - 1, q)[1]];
  if (dkm(p, fin(T)) < A_COTE_KM || (ecart <= A_COTE_KM && total - fait < A_COTE_KM)) return { etat: 'arrive', ecart };
  const passages = [...l.etapes, ...(l.lien.station ? [l.lien.station] : [])].map(q => [au(q), q]).filter(x => x[0] > fait + 1).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  return { etat: ecart > A_COTE_KM ? 'hors' : 'route', ecart, passages };
}

export const RYTHME_KM = 2;
/** Les minutes prévues tous les 2 km, et à l'arrivée : `cum` les km du tracé, `min` la minute à chaque point. Une étape de 75 km ne se roule pas à une vitesse constante. */
export function rythme(cum, min) {
  const out = []; let i = 0;
  for (let km = 0; km < cum.at(-1); km += RYTHME_KM) { while (i < cum.length - 1 && cum[i + 1] <= km) i++; const f = i < cum.length - 1 ? (km - cum[i]) / Math.max(1e-6, cum[i + 1] - cum[i]) : 0; out.push(+(min(i) + ((min(i + 1) ?? min(i)) - min(i)) * f).toFixed(2)); }
  return [...out, +min(cum.length - 1).toFixed(2)];
}
/** Où l'on en est sur la feuille `d` ({debuts, min, rythme, depart}), à `km` du départ : {j : la ligne, f : la part de l'étape faite, retard : ms sur le prévu, ou null sans heure de départ}. */
export function surFeuille(d, cum, km, t = Date.now()) {
  const n = d.debuts.length, j = Math.max(0, d.debuts.findLastIndex((i, k) => k < n - 1 && cum[i] <= km)), a = cum[d.debuts[j]], b = cum[d.debuts[j + 1]];
  const k = Math.min(d.rythme.length - 2, Math.floor(km / RYTHME_KM)), pas = Math.max(1e-6, Math.min(RYTHME_KM, cum.at(-1) - k * RYTHME_KM));
  const min = d.rythme[k] + (d.rythme[k + 1] - d.rythme[k]) * Math.min(1, (km - k * RYTHME_KM) / pas);
  return { j, f: Math.min(1, Math.max(0, (km - a) / Math.max(0.01, b - a))), retard: d.depart === null ? null : t - d.depart - min * 6e4 };
}

/** Km de `pts` à plus de 100 m de `autre`, et le milieu du plus long morceau. Les deux bouts comptent : la prochaine sortie est parfois
 *  à 5 km (suivi-maps.js `ecart` les met de côté). */
export function horsDe(pts, autre) {
  const R = reechantillonne(pts, 0.2), loin = R.map(p => plusProche(autre, 0, autre.length - 1, p, PRES_KM)[0] > PRES_KM);
  let hors = 0, max = 0, p = null;
  for (let i = 0; i < R.length; i++) {
    if (!loin[i]) continue;
    let j = i, km = 0;
    while (j + 1 < R.length && loin[j + 1]) { km += dkm(R[j], R[j + 1]); j++; }
    hors += km;
    if (km >= max) { max = km; p = R[Math.round((i + j) / 2)]; }
    i = j;
  }
  return { hors, p };
}

/** Le même trajet, redemandé au serveur : `demander(lieux)` rend un trajet ({legs: [{shape}]}) ou échoue. On part des étapes du lien et on
 *  en ajoute une là où la réponse quitte la route. Le trajet le plus fidèle, ou null s'il s'écarte encore de plus d'1 km. */
export async function refaire({ reste, etapes }, a, b, demander) {
  const cum = cumul(reste), rang = p => plusProche(reste, 0, reste.length - 1, p)[1], passe = p => { const i = rang(p); return { ...lieu(p), type: 'through', heading: Math.round(capDeg(reste, i)), heading_tolerance: 60 }; };
  let l = etapes, bon = null, mieux = Infinity;
  for (let n = 0; n < ESSAIS; n++) {
    const trip = await demander([{ lat: a.lat, lon: a.lon, type: 'break' }, ...l.map(passe), { lat: b.lat, lon: b.lon, type: 'break' }]);
    if (!trip) break;
    const pts = decode(trip.legs[0].shape), { hors, p } = horsDe(reste, pts), trop = Math.max(0, cumul(pts).at(-1) - cum.at(-1)), cout = hors + trop;
    if (cout < mieux) { mieux = cout; bon = trip; }
    if (cout <= SUIVI_KM || !p || l.some(q => dkm(p, q) < 0.2)) break;
    l = [...l, p].sort((x, y) => rang(x) - rang(y));
  }
  return mieux <= SUIVI_KM ? bon : null;
}

/** Ce que l'autre trajet fait gagner, tel qu'on le lit : {min, eur} (négatif : il perd). `ecartE` : l'écart de prix affiché. */
export const gain = (lance, autre, ecartE = (x, y) => Math.round(x) - Math.round(y)) => ({ min: ecartT(autre.r.min, lance.r.min), eur: ecartE(lance.c.eur, autre.c.eur) });
/** L'autre trajet vaut-il qu'on le propose ? Refusé une fois, il ne revient que si son gain grandit encore d'autant. */
export function aProposer(lance, autre, refus = [], ecartE = undefined) {
  if (horsDe(autre.r.pts, lance.r.pts).hors < MEME_KM) return false;   // la même route, sans une sortie-rentrée ou à une autre allure : rien à changer dans Maps
  const g = gain(lance, autre, ecartE), vu = refus.filter(x => horsDe(autre.r.pts, decode(x.pts, 5)).hors < 3);
  return (g.min >= GAIN_MIN || g.eur >= GAIN_EUR) && vu.every(x => g.min >= x.min + GAIN_MIN || g.eur >= x.eur + GAIN_EUR);
}
/** « Garder » : l'autre trajet et son gain, à ne plus proposer. */
export const refuser = (refus, lance, autre, ecartE = undefined) => [{ ...gain(lance, autre, ecartE), pts: encode(autre.r.pts, 5) }, ...refus].slice(0, REFUS_MAX);

export const REPERES_MAX = 7;   // lignes : au-delà, le téléphone coupe la notification
/** Les étapes en quelques lignes, pour la notification (3.119.0) : `d` la feuille de route, `heure(ms)` l'heure écrite. Le départ est déjà passé : pas de ligne. */
export function reperes(d, heure) {
  const h = k => heure(d.depart + d.min[k] * 6e4), dec = d.tard ? 1 : 0;
  const l = d.l.map((e, j) => { const s = d.l[j - 1]?.sortie; return j + dec === 0 && d.l.length > 1 ? '' : `${h(j + dec)}  ${(e.arret ? ['plein', e.arret.nom] : [s ? `sortie ${s.n}` : '', e.bac ? 'bac' : e.ref || e.rue, e.vers]).filter(Boolean).join(', ')}`; }).filter(Boolean);
  return { corps: (l.length > REPERES_MAX ? [...l.slice(0, REPERES_MAX - 1), '…'] : l).join('\n'), arrivee: h(d.min.length - 1) };
}
