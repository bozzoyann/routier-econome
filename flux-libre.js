// Péages sans barrière, dits en flux libre (3.150.0) : rien ne s'arrête au passage, et l'oubli de payer sous 72 h coûte une indemnité. Où le trajet
// en franchit, chez qui payer, et un rappel dans l'agenda. Fonctions pures, testées sous Node (tests/flux-libre.test.js).
import { dkm, plusProche } from './mixtes.js';
import { PORTIQUES } from './flux-libre-data.js';

/** Où payer, par société (flux-libre-data.js). SAPN se paie chez Sanef. */
export const SOCIETES = { Sanef: 'https://www.sanef.com', Aliaé: 'https://paiement.aliae.com/fr/', Atosca: 'https://paiement.atosca.fr/s/?language=fr' };
export const DELAI_H = 72;
/** Du portique au tracé, en km : il enjambe la route. */
export const PRES_KM = 0.03;
/** Un portique de bretelle est à 16 m de l'autoroute : il ne compte que si le trajet change de route à moins de tant de km. Sans cela, Metz → Strasbourg
 *  payait la sortie de Boulay, qu'il longe. */
export const BRETELLE_KM = 1.5;

/** Les péages sans barrière du trajet `r` (pts, troncons), une ligne par société à payer, dans l'ordre : [{soc, url, autoroutes, i}] (`i` : indice du premier portique franchi). */
export function fluxLibre({ pts, troncons = [] }, portiques = PORTIQUES) {
  const par = new Map(), change = p => troncons.some((t, k) => k && dkm(pts[t.i0], p) <= BRETELLE_KM);
  const vus = portiques.flatMap(([, a, soc, la, lo, bretelle]) => {
    const [d, i] = plusProche(pts, 0, pts.length - 1, [la, lo], PRES_KM);
    return d <= PRES_KM && (!bretelle || change([la, lo])) ? [{ a, soc, i }] : [];
  }).sort((x, y) => x.i - y.i);
  for (const { a, soc, i } of vus) {
    if (!par.has(soc)) par.set(soc, { soc, url: SOCIETES[soc], autoroutes: [], i });
    const p = par.get(soc); if (!p.autoroutes.includes(a)) p.autoroutes.push(a);
  }
  return [...par.values()];
}

/** Les portiques d'un même péage (pleine voie et bretelles) n'en font qu'un sur la carte : [{nom, a, soc, url, p}]. */
export function sites(portiques = PORTIQUES) {
  const par = new Map();
  for (const [nom, a, soc, la, lo] of portiques) if (!par.has(nom)) par.set(nom, { nom, a, soc, url: SOCIETES[soc], p: [la, lo] });
  return [...par.values()];
}

/** Le rappel : le lendemain du passage à 18 h, bien avant la fin des 72 h. `passage` en ms. */
export function rappel({ autoroutes, url }, passage) {
  const d = new Date(passage), debut = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 18), fin = new Date(passage + DELAI_H * 36e5);
  const jour = fin.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return { titre: `Payer le péage ${autoroutes.join(', ')}`, debut, fin, texte: `Péage sans barrière, à payer avant ${jour}, ${fin.getHours()} h ${String(fin.getMinutes()).padStart(2, '0')}.\n${url}` };
}
const utc = d => d.toISOString().replace(/[-:]|\.\d+/g, '');
const QUART_H = 9e5;
/** Le rappel prêt à enregistrer dans Google Agenda : un toucher ouvre l'appli sur Android. Ni départ ni arrivée dedans. */
export const lienAgenda = r => `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: r.titre, dates: `${utc(r.debut)}/${utc(new Date(+r.debut + QUART_H))}`, details: r.texte })}`;
/** Le même en fichier .ics, pour le calendrier d'Apple, avec son alarme. */
export function ics(r, t = Date.now()) {
  const sur = x => x.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Routier econome//FR', 'BEGIN:VEVENT', `UID:${utc(r.debut)}-${t}@routier-econome`, `DTSTAMP:${utc(new Date(t))}`, `DTSTART:${utc(r.debut)}`, `DTEND:${utc(new Date(+r.debut + QUART_H))}`,
    `SUMMARY:${sur(r.titre)}`, `DESCRIPTION:${sur(r.texte)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${sur(r.titre)}`, 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}

/* ---------- Ce qui reste à payer (3.151.0) ---------- */
const MEME_PASSAGE = 6 * 36e5;
/** Un trajet part dans Maps : ses péages `flux` ([{soc, autoroutes, passage}]) rejoignent la liste `l`. Ceux d'un trajet d'avant, pas encore franchis, s'effacent :
 *  la route a changé. Recalculé en chemin, le même péage ne compte pas deux fois. Ni départ, ni arrivée : une société, des autoroutes, une heure. */
export function noterDus(l, flux, t = Date.now()) {
  const garde = lireDus(l, t).filter(x => x.passage <= t && !flux.some(f => f.soc === x.soc && Math.abs(f.passage - x.passage) < MEME_PASSAGE));
  return [...garde, ...flux.map(({ soc, autoroutes, passage }) => ({ soc, autoroutes, passage }))];
}
/** La liste lue dans le navigateur, sans l'abîmé ni ce dont le délai est passé. */
export const lireDus = (l, t = Date.now()) => (Array.isArray(l) ? l.filter(x => x && SOCIETES[x.soc] && Array.isArray(x.autoroutes) && x.passage + DELAI_H * 36e5 > t) : []);
/** À payer maintenant, une ligne par société, le délai le plus court : [{soc, url, autoroutes, fin}]. Un péage pas encore franchi se tait. */
export function aPayer(l, t = Date.now()) {
  const par = new Map();
  for (const x of lireDus(l, t).filter(x => x.passage <= t).sort((a, b) => a.passage - b.passage)) {
    const p = par.get(x.soc) || par.set(x.soc, { soc: x.soc, url: SOCIETES[x.soc], autoroutes: [], fin: x.passage + DELAI_H * 36e5 }).get(x.soc);
    for (const a of x.autoroutes) if (!p.autoroutes.includes(a)) p.autoroutes.push(a);
  }
  return [...par.values()];
}
/** « C'est fait » : les passages de cette société sont réglés ; ceux à venir restent. */
export const regler = (l, soc, t = Date.now()) => lireDus(l, t).filter(x => x.soc !== soc || x.passage > t);
