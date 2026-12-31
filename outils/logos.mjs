// Fabrique logos-data.js : le logo des enseignes de stations, à côté de leur nom (3.132.0, demande de l'auteur).
//   NODE_USE_ENV_PROXY=1 node outils/logos.mjs                      (5 s)
//   REVUE=page.html NODE_USE_ENV_PROXY=1 node outils/logos.mjs      (en plus : une page à regarder, chaque logo en grand et en petit, clair et sombre)
// - Sources : simple-icons (CC0), lu dans son paquet npm ; `outils/logos/`, des fichiers pris un par un, adresse notée ci-dessous (Wikimedia Commons
//   refuse les robots sans contact : ne pas l'automatiser).
// - Marques déposées : elles ne servent ici qu'à reconnaître la station (mention en bas de « Méthode de calcul »). Le symbole de TotalEnergies n'est pas
//   libre de droits : montré quand même, choix de l'auteur (31 décembre 2026) ; à retirer si la marque le demande.
// - Pas de pastille à initiales : essayée puis retirée le même jour, « c'est affreux ». Sans vrai logo : la pompe, dans l'appli.
// - Un même nom peut cacher deux marques : le « Netto » de simple-icons est l'enseigne allemande. Regarder la page REVUE avant de valider.
import { readFile, writeFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { ENSEIGNES } from '../enseignes-data.js';

const FICHIER = new URL('../logos-data.js', import.meta.url);
const enUrl = svg => `data:image/svg+xml,${encodeURIComponent(svg).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%2F/g, '/').replace(/%2C/g, ',')}`;
/** Enseignes (noms d'enseignes-data.js) → leur image. `icone` : simple-icons, une couleur par morceau de son tracé (`dessous` : la couleur du contour plein) ; `fichier` : dans outils/logos/ ; `marge` : le vide autour, sur 24 ; `fond` : la couleur de toute la case. */
const LOGOS = [
  [['TotalEnergies', 'TotalEnergies Access', 'Total Contact'], { fichier: 'totalenergies.svg', marge: 1 }],   // paquet npm @thesvg/static, totalenergies-badge
  [['Intermarché'], { icone: 'intermarche', couleurs: ['#fff'], fond: '#e2001a', marge: 0.6 }],   // un mot : en blanc sur rouge, il se voit de loin
  [['Système U'], { icone: 'magasinsu', couleurs: ['#e71b34'], marge: 1 }],
  [['Carrefour', 'Carrefour Market', 'Carrefour Contact', 'Carrefour Express'], { icone: 'carrefour', couleurs: ['#0e5aa7', '#e1000f'] }],
  [['E.Leclerc', 'E.Leclerc Express'], { icone: 'edotleclerc', couleurs: ['#0066cc'], marge: 1 }],
  [['Auchan'], { icone: 'auchan', couleurs: ['#e0001a'], marge: 3 }],
  [['Shell'], { icone: 'shell', couleurs: ['#dd1d21'], dessous: '#fbce07', marge: 3 }],
  [['Monoprix'], { icone: 'monoprix', couleurs: ['#e2001a'] }],
  [['Avia'], { fichier: 'avia.svg', marge: 3 }],            // https://commons.wikimedia.org/wiki/File:AVIA_International_logo.svg
  [['Eni'], { fichier: 'eni.svg', marge: 1.6 }],            // https://commons.wikimedia.org/wiki/File:Eni_wordmark.svg
  [['Dyneff'], { fichier: 'dyneff.svg', marge: 1 }],      // https://commons.wikimedia.org/wiki/File:Logo_Dyneff.svg
  [['Vito'], { fichier: 'vito.svg', marge: 1 }],          // https://commons.wikimedia.org/wiki/File:Logo_Vito.svg
  [['Elan'], { fichier: 'elan.svg', marge: 1 }],          // https://commons.wikimedia.org/wiki/File:Logo_Elan.svg, retracé d'après son image
  [['Match'], { fichier: 'match.svg', marge: 0.6 }],      // https://commons.wikimedia.org/wiki/File:Supermarch%C3%A9_Match_logo_France.png, retracé, sans dégradé
  [['Netto'], { fichier: 'netto.svg', marge: 0.8 }],      // le logo français depuis 2016 (https://en.wikipedia.org/wiki/Netto_(France)), retracé ; celui de Commons et de simple-icons est l'allemand
  [['Esso', 'Esso Express'], { fichier: 'esso.svg', marge: 1 }],   // https://commons.wikimedia.org/wiki/File:Esso_textlogo.svg
];

/** Les tracés de simple-icons, lus dans son paquet npm : {nom: d}. */
let paquet = null;
async function icone(nom) {
  paquet ||= (async () => {
    const { dist } = await (await fetch('https://registry.npmjs.org/simple-icons/latest')).json(), t = gunzipSync(Buffer.from(await (await fetch(dist.tarball)).arrayBuffer())), out = new Map();
    for (let i = 0; i < t.length && t[i];) {   // un fichier tar : 512 octets d'en-tête, puis le fichier
      const n = String(t.subarray(i, i + 100)).replace(/\0.*$/s, ''), l = parseInt(String(t.subarray(i + 124, i + 136)), 8) || 0;
      if (n.startsWith('package/icons/')) out.set(n.slice(14, -4), String(t.subarray(i + 512, i + 512 + l)));
      i += 512 + Math.ceil(l / 512) * 512;
    }
    return out;
  })();
  const t = (await paquet).get(nom); if (!t) throw new Error(`simple-icons n'a plus ${nom}`);
  return t;
}
/** Colorie un tracé d'une seule couleur, morceau par morceau. */
export function colorier(svg, { couleurs, dessous }) {
  const l = morceaux(/ d="([^"]+)"/.exec(svg)[1]), n = couleurs.length;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${n > 1 ? l.map((d, i) => `<path fill="${couleurs[Math.min(i, n - 1)]}" d="${d}"/>`).join('') : `${dessous ? `<path fill="${dessous}" d="${l[0]}"/>` : ''}<path fill="${couleurs[0]}" d="${l.join('')}"/>`}</svg>`;
}
/** Met le dessin au milieu d'un carré, avec sa marge : l'image remplit la case de la liste comme le rond de la carte. */
export function cadrer(svg, { marge = 2, fond } = {}) {
  const [x, y, l, h] = / viewBox="([^"]+)"/.exec(svg)[1].trim().split(/[\s,]+/).map(Number), c = Math.max(l, h) * (1 + marge / 12), n = v => +v.toFixed(2), b = [x - (c - l) / 2, y - (c - h) / 2].map(n);
  return svg.replace(/ viewBox="[^"]+"/, ` viewBox="${b.join(' ')} ${n(c)} ${n(c)}"`).replace(/^<svg[^>]*>/, m => (fond ? `${m}<path fill="${fond}" d="M${b.join(' ')}h${n(c)}v${n(c)}h-${n(c)}z"/>` : m));
}
const NB = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
/** Un tracé → ses morceaux, chacun avec un départ absolu : un « m » relatif part de la fin du précédent. */
export function morceaux(d) {
  const out = []; let x = 0, y = 0, x0 = 0, y0 = 0;
  for (const [, c, args] of d.matchAll(/([a-z])([^a-z]*)/gi)) {
    const k = c.toLowerCase(), rel = c === k, v = []; let s = args;
    for (let i = 0; (s = s.replace(/^[\s,]+/, '')); i++) { const m = (k === 'a' && (i % 7 === 3 || i % 7 === 4) ? /^[01]/ : /^[-+]?(\d*\.\d+|\d+\.?)(e[-+]?\d+)?/i).exec(s); if (!m) throw new Error(`tracé illisible : ${s.slice(0, 20)}`); v.push(+m[0]); s = s.slice(m[0].length); }
    if (k === 'z') { out[out.length - 1] += 'z'; x = x0; y = y0; continue; }
    for (let i = 0; i < v.length; i += NB[k]) {
      const p = v.slice(i, i + NB[k]);
      if (k === 'h') x = (rel ? x : 0) + p[0]; else if (k === 'v') y = (rel ? y : 0) + p[0]; else { x = (rel ? x : 0) + p.at(-2); y = (rel ? y : 0) + p.at(-1); }
      if (k === 'm' && !i) { x0 = x; y0 = y; out.push(`M${+x.toFixed(3)} ${+y.toFixed(3)}`); } else out[out.length - 1] += `${k === 'm' ? (rel ? 'l' : 'L') : c}${p.join(' ')}`;
    }
  }
  return out;
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const compte = new Map(ENSEIGNES.split('\n').map(l => { const [n, i] = l.split('|'); return [n, i.split(' ').length]; })), total = [...compte.values()].reduce((a, b) => a + b, 0), l = [];
  for (const [noms, s] of LOGOS) {
    const url = enUrl(cadrer(s.icone ? colorier(await icone(s.icone), s) : (await readFile(new URL(`logos/${s.fichier}`, import.meta.url), 'utf8')).trim(), s)), la = noms.filter(n => compte.has(n));
    if (!la.length) { console.log(`Plus aucune station : ${noms[0]}`); continue; }
    l.push([la, url]); console.log(`${la.join(', ')} : ${url.length} octets`);
  }
  const avec = new Set(l.flatMap(x => x[0])), part = [...avec].reduce((n, x) => n + compte.get(x), 0) / total;
  console.log(`${l.length} dessins pour ${(100 * part).toFixed(0)} % des stations. Sans logo, 20 stations et plus : ${[...compte].filter(([n, k]) => k >= 20 && !avec.has(n)).map(x => x.join(' ')).join(', ') || 'aucune'}`);
  await writeFile(FICHIER, `// Fichier généré par outils/logos.mjs : ne pas modifier à la main.
// Le logo des enseignes de stations : [[noms d'enseignes-data.js], adresse de l'image, dedans]. Sources : simple-icons (CC0), Wikimedia Commons (domaine public), theSVG (TotalEnergies).
// Marques déposées par leurs propriétaires, montrées seulement pour reconnaître la station.
export const LOGOS = [
${l.map(([n, s]) => `  [${JSON.stringify(n)}, ${JSON.stringify(s)}],`).join('\n')}
];
`);
  if (process.env.REVUE) await writeFile(process.env.REVUE, `<meta charset="utf-8"><body style="margin:0;font:13px sans-serif;display:grid;grid-template-columns:repeat(4,1fr)">${['#fff', '#1b1e24'].map(f => l.map(([n, s]) => { const i = t => `<img alt="" style="width:${t}px;height:${t}px;object-fit:contain;background:#fff;border-radius:${t / 5}px;margin:4px" src="${s}">`; return `<div style="background:${f};color:#888;padding:8px;text-align:center">${i(80)}${i(28)}${i(20)}<br>${n[0]}</div>`; }).join('')).join('')}`);
}
