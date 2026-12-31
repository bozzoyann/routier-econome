// Mon garage : les véhicules types à y faire entrer, la conso d'une voiture dont on ne connaît que le type ou la moyenne. Fonctions pures.
import { PROFILS_TYPES, GABARITS } from './cost.js';

export const CONSOS = ['cville', 'croute', 'cauto'];
const type = nom => PROFILS_TYPES.find(t => t.nom === nom), arrondi = x => Math.round(x * 10) / 10;
/** Les véhicules proposés à l'ajout (3.68.0) : les plus courants, chacun avec sa motorisation la plus courante. */
export const TYPES = ['Citadine essence', 'Compacte essence', 'Compacte turbo 115 ch', 'Compacte diesel', 'SUV essence', 'SUV diesel', 'Hybride essence', 'Électrique (essai)', 'Fourgon diesel'].map(type);
/** Ce que pèse chaque conso dans la moyenne de l'ordinateur de bord : un tiers de ville, un tiers d'autoroute, un peu plus de route. */
export const MELANGE = { cville: 0.3, croute: 0.4, cauto: 0.3 };
export const consoMoyenne = p => CONSOS.reduce((s, k) => s + MELANGE[k] * p[k], 0);

// Essence, par gabarit : les profils types. Le ludospace est entre la compacte et le SUV ; le fourgon n'existe au catalogue qu'en gazole.
const ESSENCE = type('Compacte essence'), GAZOLE = type('Compacte diesel'), ELEC = type('Électrique (essai)');
const milieu = (a, b) => Object.fromEntries([...CONSOS, 'usure'].map(k => [k, (a[k] + b[k]) / 2]));
const BASES = { citadine: type('Citadine essence'), compacte: ESSENCE, suv: type('SUV essence'), ludospace: milieu(ESSENCE, type('SUV essence')) };
// Autres carburants, face à l'essence : gazole et électrique d'après les profils types ; E85 et GPL, moins riches au litre.
const FACTEURS = { E85: () => 1.28, GPL: () => 1.25, Gazole: k => GAZOLE[k] / ESSENCE[k], 'Électrique': k => ELEC[k] / ESSENCE[k] };

/** Consommations et usure d'un véhicule moyen de ce gabarit et de ce carburant. */
export function vehiculeMoyen(gabarit, carbu) {
  const fourgon = gabarit === 'fourgon', b = fourgon ? type('Fourgon diesel') : BASES[gabarit] || ESSENCE;
  const f = k => (FACTEURS[carbu] ? FACTEURS[carbu](k) : 1) / (fourgon ? FACTEURS.Gazole(k) : 1);
  return { ...Object.fromEntries(CONSOS.map(k => [k, arrondi(b[k] * f(k))])), usure: Math.round(b.usure * (carbu === 'Électrique' ? ELEC.usure / ESSENCE.usure : 1) * 1000) / 1000 };
}
/** Le véhicule a-t-il encore les chiffres moyens de son type ? Alors ils suivent un changement de gabarit ou de carburant. */
export const estMoyen = (p, gabarit, carbu, cles = CONSOS) => { const m = vehiculeMoyen(gabarit, carbu); return cles.every(k => Math.abs(p[k] - m[k]) < 1e-6); };

/** Le véhicule type dont ville, route et autoroute gardent le rapport, à l'arrondi près : elles en sont estimées. Aucun : réglées à la main (3.127.0). */
export function estimeDe(p) {
  const m = consoMoyenne(p); let t = null, min = 0.12;
  for (const x of [vehiculeMoyen(p.gabarit || 'compacte', p.carbu), ...TYPES]) { const e = Math.max(...CONSOS.map(k => Math.abs(p[k] - x[k] * m / consoMoyenne(x)))); if (e < min) { min = e; t = x; } }
  return t;
}

/** Les trois consommations ramenées à une moyenne lue sur l'ordinateur de bord, sans changer leur rapport. */
export function ramener(p, moyenne) {
  const m = consoMoyenne(p);
  return moyenne > 0 && m > 0 ? Object.fromEntries(CONSOS.map(k => [k, arrondi(p[k] * moyenne / m)])) : Object.fromEntries(CONSOS.map(k => [k, p[k]]));
}

/** Avant la 3.133.0, un seul chiffre, « Un plein » : il reste le même, les quatre cinquièmes du réservoir. */
export function reprendreReservoir(p) {
  if (p.cuve == null && p.litres > 0) { p.cuve = Math.round(p.litres / 0.8); p.reste = 20; }
  delete p.litres;
}

/** La voiture dans un lien privé (3.71.0) : nom, gabarit, énergie, consommations, usure. */
export const lienVoiture = p => `&voiture=${encodeURIComponent(JSON.stringify([p.nom, p.gabarit || 'compacte', p.carbu, ...CONSOS.map(k => p[k]), p.usure]))}`;
/** La voiture reçue, ou null : un lien s'écrit à la main, tout est contrôlé. */
export function voitureDuLien(texte, energies) {
  try {
    const [nom, gabarit, carbu, ...n] = JSON.parse(decodeURIComponent(/[#&]voiture=([^&]*)/.exec(texte)[1]));
    const bon = typeof nom === 'string' && nom.trim() && Object.hasOwn(GABARITS, gabarit) && energies.includes(carbu) && n.length === 4 && n.every(x => typeof x === 'number' && x >= 0 && x <= 100);
    return bon ? { nom: nom.trim().slice(0, 40), gabarit, carbu, ...Object.fromEntries([...CONSOS, 'usure'].map((k, i) => [k, n[i]])) } : null;
  } catch { return null; }
}

/** Les `n` véhicules montrés sur l'accueil : celui qui sert, les derniers utilisés, puis les autres. Dans l'ordre du garage : en choisir
 *  un ne les fait pas changer de place. */
export function raccourcis(liste, actif, recents = [], n = 3) {
  const garde = new Set([...new Set([actif, ...recents, ...liste.map(p => p.id)])].filter(id => liste.some(p => p.id === id)).slice(0, n));
  return liste.filter(p => garde.has(p.id));
}

/** Un nom qui n'est pas déjà dans le garage : « Compacte essence 2 » si le premier existe. */
export function nomLibre(nom, pris = []) {
  const deja = new Set(pris.map(x => String(x).trim().toLowerCase()));
  let essai = nom;
  for (let i = 2; deja.has(essai.toLowerCase()); i++) essai = `${nom} ${i}`;
  return essai;
}

/** Deux façons de donner sa conso (3.129.0, choix de l'auteur) : la moyenne seule, ou le détail ville, route, autoroute. Déplier ou replier la ligne suffit à choisir ;
 *  aucun autre bouton. `detail` : déplié ; à la première lecture, une voiture réglée à la main l'est déjà, et ses chiffres ne bougent pas. */
export const enDetail = p => p.detail ??= !estimeDe(p);
/** Des chiffres réglés à la main, que replier changerait : à confirmer d'abord (3.129.1). */
export const detailRegle = p => enDetail(p) && String(CONSOS.map(k => p[k])) !== String(p.estime);
/** Déplier : on part de l'estimation, ou des chiffres réglés la dernière fois (`regle`). Replier : l'estimation d'avant revient (`estime`), sans perdre ces chiffres. */
export function basculerDetail(p) {
  const lire = () => CONSOS.map(k => p[k]), poser = l => CONSOS.forEach((k, i) => { p[k] = l[i]; });
  if (enDetail(p)) {
    const la = lire(), m = ramener(vehiculeMoyen(p.gabarit || 'compacte', p.carbu), consoMoyenne(p)), est = p.estime || CONSOS.map(k => m[k]);
    if (String(la) === String(est)) delete p.regle; else p.regle = la;
    poser(est); delete p.estime; p.detail = false;
  } else { p.estime = lire(); if (p.regle) poser(p.regle); p.detail = true; }
  return p;
}
