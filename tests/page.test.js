// La page (index.html) et ce que l'appli y cherche : contrôles sans navigateur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const page = lire('index.html'), app = lire('app.js'), styles = lire('styles.css'), jauge = lire('jauge.js');

test('un lien vers un autre site s\'ouvre à part : sinon un doigt sur « contributeurs OpenStreetMap » quitte l\'appli et ses résultats', () => {
  for (const [nom, texte] of [['index.html', page], ['app.js', app]]) for (const [a] of texte.matchAll(/<a [^>]*href="https?:[^>]*>/g)) assert.ok(/target="_blank"/.test(a) && /rel="noopener/.test(a), `${nom} : ${a}`);
});

test('chaque élément que l\'appli cherche par son nom existe, une seule fois', () => {
  const noms = [...page.matchAll(/\sid="([^"]+)"/g)].map(x => x[1]);
  assert.deepEqual(noms.filter((x, i) => noms.indexOf(x) !== i), []);
  const crees = new Set([...app.matchAll(/\bid="([\w-]+)"/g)].map(x => x[1]).concat([...app.matchAll(/\.id = '([\w-]+)'|\bjauge\(\{ id: '([\w-]+)'/g)].map(x => x[1] || x[2])));   // fabriqués par l'appli
  const cherches = [...new Set([...app.matchAll(/\$\('([\w-]+)'\)/g)].map(x => x[1]))];
  assert.deepEqual(cherches.filter(x => !noms.includes(x) && !crees.has(x)), []);
});

test('une suggestion se choisit au relâchement du doigt : dès l\'appui, la fin du geste tombait sur un trajet récent (3.101.1)', () => {
  const l = [...app.matchAll(/\bul\.addEventListener\('(\w+)'(.*)/g)];
  assert.deepEqual(l.filter(x => x[2].includes('choisir(')).map(x => x[1]), ['click']);
});

test('un bouton sans texte a un nom pour les lecteurs d\'écran', () => {
  for (const [, attributs, dedans] of page.matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)) {
    const id = /id="([^"]+)"/.exec(attributs)?.[1], ecrit = [`$('${id}').setAttribute('aria-label'`, `$('${id}').textContent = `].some(x => app.includes(x));   // nom ou texte écrit par l'appli
    const nom = ecrit || /aria-label="[^"]+"|aria-labelledby=/.test(attributs);
    assert.ok(nom || dedans.replace(/<[^>]*>/g, '').trim(), `<button${attributs}>`);
  }
});

test('chaque jeton de couleur ou de taille utilisé est défini', () => {
  const definis = new Set([...(styles + app + jauge + page).matchAll(/(--[\w-]+)\s*:/g)].map(x => x[1]).concat([...app.matchAll(/setProperty\('(--[\w-]+)'/g)].map(x => x[1])));
  const sans = [...new Set([...(styles + app + page).matchAll(/var\((--[\w-]+)\)/g)].map(x => x[1]))].filter(x => !definis.has(x));
  assert.deepEqual(sans, []);
});

test('app.js : aucune ligne ne calcule un texte sans s\'en servir (3.142.1 : le bas de la liste, perdu trois jours)', () => {
  const l = readFileSync(new URL('../app.js', import.meta.url), 'utf8').split('\n'), perdues = l.filter((x, i) => /^\s*\w+\([^()]*\) \+ /.test(x) && /[;{}]\s*(\/\/.*)?$/.test(l[i - 1]));
  assert.deepEqual(perdues, []);
  assert.match(l.find(x => x.includes("$('list').innerHTML = quot")), /\+ pli \+ .*blocBilan\(\)/, 'la liste finit par « Voir N de plus » et le bilan');
});

test('en route, la prochaine étape se lit d\'un coup d\'œil : 24 px au moins, 32 pour la distance (3.144.0)', () => {
  const px = n => +styles.match(new RegExp(`--${n}:(\\d+)px`))[1];
  assert.ok(styles.includes('.fr .plein .reste{color:#fff}'), 'les km qui restent, sur la bande bleue du plein');
  assert.ok(px('t-xl') >= 24); assert.ok(px('t-route') >= 32);
  assert.match(styles, /\.proch-h b\{[^}]*var\(--t-route\)/); for (const s of ['.proch-q .c', '.proch-q .fr-pan', '.proch-q .fr-so', '.prochaine']) assert.ok(new RegExp(`${s.replace(/\./g, '\\.')}\\{[^}]*font-size:var\\(--t-xl\\)`).test(styles), s);
});

test('la saisie garde l\'ordre de l\'auteur : trajet, astuces, garage (3.145.0)', () => {
  const o = ['class="od"', 'id="from"', 'id="to"', 'id="trajets"', 'id="quand"', 'id="astuces"', 'id="garage"', 'id="go"'].map(x => page.indexOf(x));
  assert.ok(o.every(i => i > 0)); assert.deepEqual(o, [...o].sort((a, b) => a - b));
});

test('à la saisie, les astuces gardent leur titre, et « Sortie-rentrée » dit « au péage » (3.146.1)', () => {
  assert.match(page, /<span id="ast-t">Astuces<\/span>/); assert.match(page, /<b>Sortie-rentrée<\/b><small id="g-coupe"><\/small><span class="ruse-ou">au péage<\/span>/);
  assert.match(styles, /form:not\(\.replie\) \.ruse-ou\{display:block\}/); assert.doesNotMatch(styles, /form:not\(\.replie\)[^{]*(tuiles-t|ast-t)[^{]*\{display:none/);
});

test('les détours des stations : rien de mesuré, rien à redessiner (boucle sans fin jusqu\'à la 3.147.0)', () => {
  const f = app.slice(app.indexOf('async function mesurerDetours('), app.indexOf('async function lirePlein('));
  assert.match(f, /v\.mesure = false;\n  if \(v\.detours\.size > avant && pleinVu === r\.pts\) render\(\);/);
});

test('favoris et historique : un seul logo par ligne, en tête (3.149.0)', () => {
  assert.equal(page.match(/<div class="ligne-p"><svg class="pic"/g).length, 2);
  const f = app.slice(app.indexOf('function majTrajets('), app.indexOf("$('fav').addEventListener"));
  assert.doesNotMatch(f, /HORLOGE|ETOILE/);
});
