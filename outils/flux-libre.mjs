// Fabrique flux-libre-data.js : les portiques des péages sans barrière (flux libre, 3.150.0), à payer soi-même sous 72 h.
//   NODE_USE_ENV_PROXY=1 node outils/flux-libre.mjs        (2 s)
// - Source : « Autoroutes et péages en flux libre », Maxime Lopes, data.gouv.fr, Licence Ouverte 2.0. Le dernier tableau « portiques » du jeu est
//   trouvé tout seul : son nom et son adresse changent à chaque édition.
// - Gardés : les seuls portiques « Flux libre ». « Mixte » (Tours Nord, Tonnay-Charente) : les barrières y sont toujours, rien à payer après coup.
// - La sortie dit ce qui a changé depuis le fichier en place. Société inconnue : l'ajouter à SOCIETES (flux-libre.js), avec sa page de paiement.
import { writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { SOCIETES } from '../flux-libre.js';

const JEU = 'https://www.data.gouv.fr/api/1/datasets/autoroutes-et-peages-en-flux-libre/', FICHIER = new URL('../flux-libre-data.js', import.meta.url);
/** Sur une bretelle : dit par le tableau (observation, « FL E »), ou à la main quand il se tait. Un trajet qui passe tout droit ne les paie pas. */
const BRETELLES = new Set(['Boulay', 'Incarville', 'Quetteville', 'Bourneville-Sainte-Croix', 'Toutainville', 'Bourg-Achard']);
/** Le nom du concessionnaire → la société à payer : SAPN est chez Sanef. */
const societe = n => (/sanef|sapn/i.test(n) ? 'Sanef' : n.trim());

/** Le tableau (point-virgule) → [[nom, autoroute, société, lat, lon, 1 sur une bretelle]], sans doublon. */
export function lirePortiques(csv) {
  const [tete, ...lignes] = csv.trim().split(/\r?\n/).map(l => l.split(';').map(x => x.trim())), col = n => { const i = tete.findIndex(x => x.toLowerCase().startsWith(n)); if (i < 0) throw new Error(`colonne « ${n} » absente : ${tete}`); return i; };
  const gps = col('coordonnées gps'), a = col('autoroute'), type = col('type'), soc = col('concessionnaire'), obs = col('observations'), vus = new Set(), out = [];
  for (const l of lignes) {
    if (!/^flux libre$/i.test(l[type] || '')) continue;
    const [la, lo] = l[gps].split(',').map(x => +(+x).toFixed(5)), cle = `${la},${lo}`;
    if (!(la > 41 && la < 52 && lo > -6 && lo < 10)) throw new Error(`position illisible : ${l}`);
    if (vus.has(cle)) continue;
    vus.add(cle);
    const nom = l[0].replace(/^(portique( flux libre)?|péage( flux libre)?( de | d'))\s*/i, '').replace(/^(de |d'|diffuseur |N°\d+ )/i, '').replace(/ FL\b.*$| - bretelle.*$|[\s-]+$/i, '').trim().replace('Bourg Achard', 'Bourg-Achard');
    const bretelle = BRETELLES.has(nom) || / FL E\b|bretelle/i.test(l[0]) || /bretelle|sortie|entrée/i.test(l[obs] || '');
    out.push([nom, l[a], societe(l[soc]), la, lo, ...(bretelle ? [1] : [])]);
  }
  return out;
}

async function principal() {
  const jeu = await (await fetch(JEU)).json(), r = jeu.resources.filter(x => x.format === 'csv' && /portique/i.test(x.title)).sort((x, y) => y.created_at.localeCompare(x.created_at))[0];
  if (!r) throw new Error('aucun tableau « portiques » dans le jeu');
  const octets = await (await fetch(r.url)).arrayBuffer();
  let csv; try { csv = new TextDecoder('utf-8', { fatal: true }).decode(octets); } catch { csv = new TextDecoder('windows-1252').decode(octets); }
  const l = lirePortiques(csv.replace(/^\uFEFF/, '')), inconnues = [...new Set(l.map(x => x[2]))].filter(x => !SOCIETES[x]);
  if (inconnues.length) throw new Error(`société sans page de paiement (SOCIETES, flux-libre.js) : ${inconnues.join(', ')}`);
  const avant = existsSync(FICHIER) ? (await import(FICHIER)).PORTIQUES : [], cle = x => `${x[1]} ${x[0]}`, noms = t => new Set(t.map(cle));
  const [A, B] = [noms(avant), noms(l)], moins = [...A].filter(x => !B.has(x)), plus = [...B].filter(x => !A.has(x));
  await writeFile(FICHIER, `// Fichier généré par outils/flux-libre.mjs : ne pas modifier à la main.
// Portiques des péages sans barrière. Source : « ${jeu.title} », ${r.title}, data.gouv.fr (Licence Ouverte 2.0).
export const PORTIQUES_LE = '${r.created_at.slice(0, 10)}';
/** [nom, autoroute, société à payer, lat, lon, 1 sur une bretelle]. */
export const PORTIQUES = ${JSON.stringify(l).replace(/\],/g, '],\n')};
`);
  console.log(`${r.title} : ${l.length} portiques dont ${l.filter(x => x[5]).length} de bretelle, ${[...new Set(l.map(x => x[1]))].join(' ')}\nNouveaux : ${plus.join(' · ') || 'aucun'}\nDisparus : ${moins.join(' · ') || 'aucun'}`);
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) await principal();
