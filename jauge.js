// La jauge du plein (3.133.0, demande de l'auteur) : un curseur gradué ; à gauche ce qui reste dans le réservoir, à droite ce qu'on met, en litres. La même à trois
// endroits : la fiche du véhicule (où l'on refait le plein), l'onglet Station (le réservoir maintenant) et la pompe d'un trajet (le réservoir au départ).

const PAS = 5;   // % du réservoir ; une graduation plus grande à chaque quart. Le doigt va de cran en cran (cran5), mais un véhicule peut partir entre deux (3.152.3)
export const MOTS = { fiche: ['de réserve', 'à chaque plein'], ici: ['dans le réservoir', 'à mettre'] };

/** [litres qui restent, litres à mettre], à `v` % d'un réservoir de `cuve` litres. */
export function partage(cuve, v) {
  const plein = Math.round(cuve * (100 - v) / 100);
  return [Math.max(0, Math.round(cuve - plein)), plein];
}
const dit = ([reste, plein], mots) => `${reste} L ${mots[0]}, ${plein} L ${mots[1]}`;

export function jauge({ id, titre, cuve, v, mots = MOTS.ici }) {
  const l = partage(cuve, v), n = 100 / PAS;
  return `<div class="jg" style="--v:${v}%"><div class="jg-t" id="${id}-t">${titre}</div><div class="jg-m">${l.map((x, i) => `<span><b>${x} L</b> ${mots[i]}</span>`).join('')}</div>`
    + `<div class="jg-b"><div class="jg-c"></div>${Array.from({ length: n + 1 }, (_, i) => `<s${i * PAS % 25 ? '' : ' class="q"'} style="--i:${i / n}"></s>`).join('')}<div class="jg-h"></div>`
    + `<input type="range" id="${id}" min="0" max="100" step="1" value="${v}" aria-labelledby="${id}-t" aria-valuetext="${dit(l, mots)}"></div></div>`;
}
/** Le curseur a bougé, ou le réservoir : les litres suivent, sans refaire la jauge sous le doigt. */
export function poserJauge(champ, cuve, v, mots = MOTS.ici) {
  const el = champ.closest('.jg'), l = partage(cuve, v);
  champ.value = champ.vu = v;
  el.style.setProperty('--v', `${v}%`); champ.setAttribute('aria-valuetext', dit(l, mots));
  el.querySelectorAll('.jg-m b').forEach((b, i) => { b.textContent = `${l[i]} L`; });
}
/** Le cran sous le doigt, d'après sa place le long de la jauge (0 à 1). */
export const cran5 = f => Math.round(Math.min(1, Math.max(0, f)) * 100 / PAS) * PAS;
/** Un clic sous le doigt à chaque cran, plus fort aux quarts (Android ; l'iPhone ne vibre pas depuis une page), en ms. À 8 et 22 ms, l'auteur ne sentait
 *  rien (3.135.1) : le moteur du téléphone met plusieurs millisecondes à démarrer. Une glissade vive laisse 33 ms entre deux crans : 20 ms y tiennent. */
export const clic = v => (v % 25 ? 20 : 45);
