// Le plan du code, toujours à jour : lire la bonne fonction, pas tout le fichier (app.js seul remplit le quart du contexte d'une conversation).
//   node outils/plan.mjs                     le plan : chaque fichier et son rôle, chaque section d'app.js
//   node outils/plan.mjs station             où ça se passe : fonctions, style, page et documents qui en parlent, une ligne chacun
//   node outils/plan.mjs =montrerSta =jauge  le code de ces fonctions, commentaire compris
//   node outils/plan.mjs @montrerSta         les lignes qui s'en servent, coupées autour du mot
import { readFileSync, readdirSync } from 'node:fs';

const R = new URL('../', import.meta.url), lire = f => readFileSync(new URL(f, R), 'utf8').split('\n');
const CODE = readdirSync(R).filter(f => f.endsWith('.js') && !f.endsWith('-data.js') && !/^(aires-fiches|notes)\.js$/.test(f)).sort();
const DECL = /^(?:export )?(?:default )?(?:async )?(?:function\*? |const |let |class )\s*([\w$]+)/, SECTION = /^\/\/ -{6,} (.+?) -{6,}$/;
const net = s => s.replace(/^\s*(\/\*\*?|\/\/|\*)\s?|\s*\*\/\s*$/g, '').trim(), court = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
/** Autour du mot : une ligne d'app.js peut faire mille caractères. */
const autour = (l, m, n = 150) => { const i = l.toLowerCase().indexOf(m), a = Math.max(0, i - n / 3 | 0); return `${a ? '…' : ''}${court(l.slice(a).trim(), n)}`; };

/** Les morceaux d'un fichier : {nom, de, a (lignes, commentaire compris), dit : son commentaire, section}. Ouverte en fin de ligne : jusqu'à la ligne qui la ferme ; sinon, les lignes décalées qui suivent. */
export function morceaux(l) {
  const out = []; let section = '';
  for (let i = 0; i < l.length; i++) {
    section = l[i].match(SECTION)?.[1] || section;
    const nom = l[i].match(DECL)?.[1]; if (!nom) continue;
    let a = i, de = i;
    if (/[{([]$/.test(l[i]) && !/^\S.*\/\/ /.test(l[i])) { a++; while (a + 1 < l.length && !/^[})\]`]/.test(l[a])) a++; } else while (/^[\s})\]]/.test(l[a + 1] || '')) a++;
    while (de && /^(\/\/|\/\*\*| \*)/.test(l[de - 1]) && !SECTION.test(l[de - 1])) de--;
    out.push({ nom, de: de + 1, a: a + 1, dit: de < i ? net(l[de]) : net(l[i].match(/;\s+(\/\/ .+)$/)?.[1] || ''), section });
  }
  return out;
}
function plan() {
  for (const f of CODE) {
    const l = lire(f), role = l.find(x => /^(\/\/|\/\*\*)/.test(x)) || ''; console.log(`${f} (${l.length} l.) : ${court(net(role), 120)}`);
    if (f !== 'app.js') continue;
    const s = l.flatMap((x, i) => (SECTION.test(x) ? [[i + 1, x.match(SECTION)[1]]] : []));
    s.forEach(([de, t], k) => console.log(`    ${de}-${(s[k + 1]?.[0] || l.length + 1) - 1} ${court(t, 90)}`));
  }
}
function chercher(mot) {
  const m = mot.toLowerCase(), max = (l, n) => { l.slice(0, n).forEach(x => console.log(x)); if (l.length > n) console.log(`  … et ${l.length - n} de plus`); };
  const vus = CODE.flatMap(f => { const l = lire(f); return morceaux(l).map(x => ({ ...x, f, fort: x.nom.toLowerCase().includes(m) ? 0 : x.dit.toLowerCase().includes(m) ? 1 : x.section.toLowerCase().includes(m) ? 2 : 9 })); }).filter(x => x.fort < 9);
  console.log(`# ${mot} : code`); max(vus.sort((a, b) => a.fort - b.fort).map(x => `  ${x.f}:${x.de}-${x.a} ${x.nom}${x.dit ? ` : ${court(x.dit, 110)}` : ''}`), 20);
  for (const [t, fs, n] of [['page et style', ['index.html', 'styles.css'], 12], ['documents', ['docs/BRIEF.md', 'docs/IDEES.md'], 10]])
    { console.log(`# ${t}`); max(fs.flatMap(f => lire(f).flatMap((x, i) => (x.toLowerCase().includes(m) ? [`  ${f}:${i + 1} ${autour(x, m, 150)}`] : []))), n); }
  const titres = ['docs/HISTORIQUE.md', 'docs/archives/HISTORIQUE-3.129.md'].flatMap(f => { const l = []; let t = ''; lire(f).forEach((x, i) => { if (x.startsWith('### ')) t = `  ${f}:${i + 1} ${court(x.slice(4), 80)}`; if (t && x.toLowerCase().includes(m)) { l.push(t); t = ''; } }); return l; });
  console.log('# chantiers'); max(titres, 5);
}
function code(nom) {
  const la = CODE.flatMap(f => { const l = lire(f); return morceaux(l).filter(x => x.nom === nom).map(x => `# ${f}:${x.de}-${x.a}\n${l.slice(x.de - 1, x.a).join('\n')}`); });
  console.log(la.join('\n') || `# ${nom} : aucune fonction de ce nom`);
}
function usages(nom) {
  const re = new RegExp(`(?<![\\w$])${nom.replace(/\$/g, '\\$')}(?![\\w$])`);
  for (const f of [...CODE, 'index.html', 'styles.css', ...readdirSync(new URL('tests/', R)).filter(x => x.endsWith('.js')).map(x => `tests/${x}`)]) lire(f).forEach((x, i) => { if (re.test(x)) console.log(`${f}:${i + 1} ${autour(x.slice(Math.max(0, x.search(re) - 50)), nom.toLowerCase())}`); });
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const l = process.argv.slice(2); if (!l.length) plan();
  for (const x of l) (x[0] === '=' ? code : x[0] === '@' ? usages : chercher)(x.replace(/^[=@]/, ''));
}
