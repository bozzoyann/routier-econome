// Interface : saisie, réglages, liste des trajets, carte schématique, exports.
import { DEF, versChamp, depuisChamp, PROFILS_TYPES_VERSION, vehiculePerso, majProfilsTypes, majAssistants, assistantPour, usureParKm, sansJumeaux, enLice, petitesKm, cost, along, classer, classerCran, classerCrans, replierMax, maxCache, zonesDetour, lignesListe, ecartT, parts, LIMITE_DEF, CRANS, CRAN_DEF, detourAuto, lignesDetour, MIN_PAR_EURO, SEUIL_MAX, SEUILS, PRES, PRES_DEF, margePro, jumeau110, a110Limites, segmentsTrace, peagesExacts, refsExactes, decoupe, encode, MIN_KM_110, ventKm, V_110, classerRefs, GABARITS, gabaritDe, minutesBouchon, MEME_TEMPS, estQuotidien, QUOTIDIEN_MAX, estPetit, dureeRef, regles, auMois, villeLimites, SEUIL_QUOTIDIEN, JOURS_MOIS, PEAGE_CLASSE2, decode, auCentime } from './cost.js';
import { fetchDelai, traceSegments, geocode, route, routeLieux, routePar, detourPar, detoursPar, LOT_DETOURS, suggest, lienMaps, lireTrajet, parseLatLon, PROFILES, LIBRE, DELAI_VALHALLA, VALHALLA_TEMPS } from './routing.js';
import { pointsDePassage, auCalme, toutesAuCalme, libreDevant, DEGAGE_KM, plusProche, dkm, cumul } from './mixtes.js';
import { lireAires, attenteDe } from './aires.js';
import { lireAutoroutes, attributs } from './autoroutes.js';
import { villesProches, villesDistinctives, routesDistinctives, nomsTrajets } from './villes.js';
import { VILLES } from './villes-data.js';
import { placerPrix, compteTxt, legendeNuage } from './etiquettes.js';
import { table, repeindre, composantes } from './fond.js';
import { fluxLibre, sites, noterDus, aPayer, regler, rappel as rappelPeage, lienAgenda, ics } from './flux-libre.js';
import { villesCarte, feuilleRoute, feuilleRues, poserArrets, memeCap, villesEtape, minutesA, routesLues, peagesPlaces, lirePanneaux, lireBourgs, nomPeage } from './etapes.js';
import { cleMorceau } from './explore.js';
import { avancement, recherche } from './recherche.js';
import { ouvragesTraverses, VIGNETTE } from './ouvrages.js';
import { reseau, ticketsTrajet, coupesTrajet, choisirCoupes, appuis, lireBoucle, jumeauCoupe, RISQUE_COUPE, offrir, jourOuvre, abonnement } from './tickets.js';
import { prixDuJour, prixSaisis } from './carburant.js';
import { TYPES, vehiculeMoyen, estMoyen, estimeDe, enDetail, detailRegle, basculerDetail, ramener, consoMoyenne, raccourcis, nomLibre, reprendreReservoir, lienVoiture, voitureDuLien, CONSOS } from './garage.js';
import { silhouette } from './silhouettes.js';
import { chercherStations, stationsProposees, petitTrajet, lireEnseignes, lirePlaces, passagesAvec, autour, nbPleins, reserve, aCocher, PLEIN_MIN, PLEIN_MINS, resteA, dixieme, ouverture } from './stations.js';
import { jauge, partage, poserJauge, cran5, clic, MOTS } from './jauge.js';
import { RAYONS, ASSEZ, MONTREES, MODES, urlAutour, lireAutour, aMesurer, corpsTemps, lireTemps, urlHoraires, lireLieux, poserHoraires, lireAllerRetour, chiffrer as chiffrerStations, classer as classerStations, aSuivre, utiles as stationsUtiles, toujours } from './autour.js';
import { ICI, ICI_A_LIRE, lireTrajets, noterTrajet, historique, nommerPosition, lireFavoris, rangFavori, basculerFavori, renommerFavori, nomAffiche, duGps, memeLieu, MAX_NOM, lieuxRecents, nomCourt, lireDeparts, noterDepartConnu, departConnu } from './trajets.js';
import { ventPrevu, lireVent } from './meteo.js';
import { garde, viderGarde, compterGarde } from './garde.js';
import { COMPTEUR, adresseCompte, endroit, rapport } from './mesure.js';
import { completer, alleger, toleree, fidele, urlGps, lireGps, ETAPES_MAX } from './suivi-maps.js';
import * as lance from './lance.js';
import { heureProposee, PAS_H, requete, lireReponse, sommer, suivi, refus, morceaux as morceauxTT, cleValide, cleDuLien, lienCle, cleTrace, aRecalculer, horsTrace, plusFidele, MAX_ECARTES, BUDGET, PAUSE_MS, ENSEMBLE, vieTrafic, MORCEAU_KM, compo, ratiosTT, tempsEstime, lireHeure, arriveeISO, isoLocal, nomJour, joursDepart, departChoisi, PLUS_TOT, MAX_RETIRES, BOUT_LIBRE } from './trafic.js';

/** Version affichée en bas de la page : à augmenter à chaque modification publiée. */
export const VERSION = '3.156.0';

const $ = id => document.getElementById(id);
// Couleur d'un jeton CSS, résolue (light-dark compris) : Leaflet a besoin d'une vraie couleur.
const sonde = document.createElement('i');
sonde.hidden = true; document.body.appendChild(sonde);
const couleursLues = new Map();   // lues une fois par thème : la carte en demande douze à chaque dessin
const couleurCSS = jeton => {
  if (!couleursLues.has(jeton)) { sonde.style.color = `var(${jeton})`; couleursLues.set(jeton, getComputedStyle(sonde).color); }
  return couleursLues.get(jeton);
};
// Le téléphone passe en sombre (ou en clair) : les tracés de la carte aussi (3.67.0 ; ils gardaient les couleurs d'avant).
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { couleursLues.clear(); if (carte && routes.length) draw(); });
$('ver').textContent = `v${VERSION}`;
// Notes de version : tout l'historique, en plein écran au clic sur le numéro. notes.js n'est chargé qu'à ce moment (3.67.5) : 12 Ko de moins à chaque ouverture.
$('ver').addEventListener('click', () => {
  $('notes').open = true; $('notes').scrollTop = 0;
  if (!$('notes-corps').innerHTML) charger('notes.js').then(m => { $('notes-corps').innerHTML = m.notesHtml(); }).catch(() => {});
});
// Gabarits du véhicule (cost.js GABARITS) : la liste avant le premier affichage d'un profil.
$('gabarit').innerHTML = Object.entries(GABARITS).map(([k, g]) => `<option value="${k}">${g.nom}</option>`).join('');
// ---------- État de la page : réglages, icônes, petits outils ----------
const FUEL_DEF = { 'SP95-E10': 1.95, 'SP98': 2.05, 'Gazole': 2.05, 'E85': 0.95, 'GPL': 1.1, 'Électrique': 0.25 };   // repli : moyenne nationale de décembre 2026 avec un peu de marge (E85 et GPL au prix de l'essence avant la 3.67.7)
// Voiture électrique (prototype) : le « carburant » est le kWh, la conso en kWh/100 km ; pas de prix du jour.
const ELEC = 'Électrique';
const unite = c => (c === ELEC ? 'kWh' : 'L');
function majLibelles(c) {
  $('consot').textContent = `${unite(c)}/100 km`;
}
const PKEY = 'rr-profils', CKEY = 'rr-reglages';
// Champs du formulaire. Le tarif de péage de repli (9 €/100 km) n'est plus un réglage (3.23.0 : 99 % des km payants
// au prix officiel, il ne sert qu'aux restes) : sa valeur, DEF.peage, est donnée dans « Méthode de calcul ».
const KEYS = Object.keys(DEF).filter(k => k !== 'peage' && k !== 'prix');
const PROF_KEYS = ['usure', 'cville', 'croute', 'cauto', 'cuve', 'reste'];   // propres à chaque voiture
const CRIT_KEYS = ['ik'];                                 // propres à l'utilisateur
let prices = {};               // prix saisis à la main, par carburant ; les autres suivent le prix du jour (3.67.7)
let profils = null, provisoire = null;   // {list: [{id, nom, carbu, usure, cville, croute, cauto, wiz}], actif} ; garage encore vide : une compacte essence, le temps de choisir
let choix = { from: null, to: null };   // lieux choisis dans les suggestions
const suggTimer = {};                   // délais de frappe en cours, par champ
let routes = [], ends = null, voirDomines = false;
let moteur = null;                // recherche en cours (recherche.js) : ses trajets, son plan d'exploration
const trouves = () => (moteur ? moteur.trouves : []);   // tous les trajets calculés pour la recherche en cours
let expl = { etat: 'aucun' };     // exploration approfondie : aucun, pret, encours, fini
let rech = { etat: 'aucune' };    // recherche normale : aucune, encours (fait, total), fini (echecs)
let vent = null, ventN = 0;      // vent prévu (meteo.js) : prévision de la recherche en cours ({json, t0}), et son numéro
let defileAppli = 0;              // fin d'un défilement lancé par l'appli (defilerDoux) : la liste n'est pas recalée pendant
let limite = LIMITE_DEF;   // temps en plus accepté (minutes), Infinity : peu importe
let grandAngle = false;    // pastille contenant Max touchée : tous les trajets sur le graphique
let cran = CRAN_DEF;       // détour accepté : Pressé, Équilibré, Économe, Max (cost.js CRANS)
let sansMax = false;       // Max caché sur ce trajet (replierMax) : qui l'avait choisi voit Économe, et le retrouve au trajet suivant (3.142.0)
const cranVu = () => (cran === 3 && sansMax ? 2 : cran);
let limiteAuto = true;     // détour choisi par l'appli (detourAuto) tant qu'aucun trajet n'est choisi à la main
// Le trajet lancé dans Maps (3.109.0, lance.js) : `lancee`, ce qui en est gardé sur l'appareil ; `lanceR`, le trajet de cette recherche qui le suit ;
// `enRoute` : cette recherche part de la route (il reste alors le conseil de sa pastille) ; `autreMieux` : le trajet proposé à la place.
let lancee = null, lanceR = null, enRoute = false, autreMieux = null;
let niveau = null;   // réservoir au départ, en % (3.116.0, la jauge depuis la 3.133.0) ; null, à chaque recherche : à moitié, ou la réserve pour un petit trajet (niveauDe)
let choixMain = -1, recoId = -1;   // trajet choisi à la main (graphique, carte ou liste ; -1 : aucun) ; trajet recommandé
let limiteLien = false;    // détour reçu par un lien de partage : il vaut pour la recherche suivante
let pleinMin = PLEIN_MIN;  // minutes comptées par plein en route, attente comprise (3.117.0)
let pres = PRES_DEF;       // « Favoriser l'autoroute » : à ce prix près (€), le trajet où l'on croise une aire le plus souvent
let seuil = MIN_PAR_EURO;  // seuil d'économie : chaque marche fait gagner 1 € toutes les `seuil` min au moins
// Trajet quotidien (bêta, 3.28.0) : sous 30 min, montants au mois (20 trajets, l'aller seul) ; `mois` : mode actif au dernier
// affichage ; `seuilVu` : seuil de ce classement.
let mois = false, seuilVu = MIN_PAR_EURO;
let court = false;   // plus rapide sous 30 min au dernier affichage : trajet quotidien possible
let petit = false, cents = false;   // sous une heure (3.92.0) : tout le tracé est lu ; `cents` : prix au centime, trajet unique à moins de 10 € (cost.js auCentime, 3.124.0)
// Trajet quotidien (3.30.0) : heure d'arrivée voulue (minutes depuis minuit, mémorisée ; null : pas d'heure, trafic du
// moment) ; `maintenant` : « Partir maintenant » touché pour la recherche en cours (trajet unique, prix d'un trajet).
let arrivee = null, maintenant = false;
let parti = Date.now();   // l'heure de la recherche (3.108.0) : le départ des heures de passage quand on part maintenant ; elle ne bouge pas en route
let depart = null;   // heure de départ choisie (3.62.0) pour les résultats affichés (Date) ; null : maintenant
let pour = null, quandVu = '';   // heure d'arrivée voulue (3.147.0, Date) : `depart` n'est alors qu'une estimation (vent, vignette), chaque trajet a le sien (departDe) ; ce qui est affiché
// Jours de travail par mois (3.32.0, réglable) : 20 par défaut ; un trajet par jour, sans le retour (3.90.0).
let jours = JOURS_MOIS;
const lireJours = v => { const n = Math.round(nombre(v)); return n >= 1 && n <= 31 ? n : JOURS_MOIS; };
let affiches = [];         // trajets du dernier affichage : les trajets calculés et leurs jumeaux « à 110 »
const J110 = 100000;       // identifiant d'un jumeau « à 110 » : celui de son trajet + J110
const COUPE = 200000;      // ticket coupé (2.19.0) : celui du trajet (ou de son jumeau « à 110 ») + COUPE × rang de la coupe
// Panneau 110 du jumeau « à 110 » : rond rouge sur blanc (jetons --panneau, styles.css).
const PANNEAU = (t = 20) => `<svg class="p110" viewBox="0 0 24 24" width="${t}" height="${t}" aria-hidden="true"><circle cx="12" cy="12" r="10"/><text x="12" y="15.4">110</text></svg>`;
// Ciseaux du ticket coupé.
const CISEAUX = (t = 20) => `<svg class="ciseaux" viewBox="0 0 24 24" width="${t}" height="${t}" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1 20 20M8.1 15.9 20 4"/></svg>`;
// Allure et ticket du trajet, devant ses routes : panneau 110, ciseaux.
// Bateau d'un bac, étiquette de la vignette suisse (3.67.2) : même trait que les ciseaux.
const BATEAU = (t = 20) => `<svg class="ciseaux" viewBox="0 0 24 24" width="${t}" height="${t}" aria-hidden="true"><path d="M3.5 13.5 12 11l8.5 2.5-2.3 5H5.8zM7 12.3V7h10v5.3M12 7V3.5M3 21.3c1.5 0 1.5-.8 3-.8s1.5.8 3 .8 1.5-.8 3-.8 1.5.8 3 .8 1.5-.8 3-.8 1.5.8 3 .8"/></svg>`;
const BADGE = (t = 20) => `<svg class="ciseaux" viewBox="0 0 24 24" width="${t}" height="${t}" aria-hidden="true"><rect x="3" y="11" width="18" height="9" rx="2.5"/><path d="M7 15.5h4M8.5 7.5a5 5 0 0 1 7 0M6 4.8a8.6 8.6 0 0 1 12 0"/></svg>`;   // badge de télépéage
const PORTIQUE = (t = 20) => `<svg class="ciseaux" viewBox="0 0 24 24" width="${t}" height="${t}" aria-hidden="true"><path d="M3.5 20V5h17v15M8 5v3.5M16 5v3.5M8 19.5v-3l1.3-3h5.4l1.3 3v3zM8 16.5h8"/></svg>`;   // péage sans barrière
const ETIQUETTE = (t = 20) => `<svg class="ciseaux" viewBox="0 0 24 24" width="${t}" height="${t}" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/></svg>`;
const PICTOS = (r, t) => `${r.jumeau ? PANNEAU(t) : ''}${r.coupe ? CISEAUX(t) : ''}${(r.bacs || []).length ? BATEAU(t) : ''}`;
// Nom d'une gare de la grille pour l'écran, le même que sur la feuille de route (3.82.1). Sans l'autoroute de la grille : un nom couvre
// parfois deux échangeurs voisins, sur deux autoroutes (le lien Maps, lui, passe par le bon).
const nomGare = g => nomPeage(g.nom);
// Gare de coupe : son nom et, s'il est connu, le numéro de la sortie lu dans le détour vérifié (« Joigny (sortie 18) »).
const nomCoupe = g => `${nomGare(g)}${g.sortie ? ` (sortie\u00a0${g.sortie})` : ''}`;
const garesTxt = gs => gs.map(g => `<b>${esc(nomCoupe(g))}</b>`).join(' puis à ');

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  ecrit: new Map(),   // dernier texte écrit par clé : render() mémorise à chaque affichage, on n'écrit que ce qui change
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) {
    const t = JSON.stringify(v);
    if (this.ecrit.get(k) === t) return;
    try { localStorage.setItem(k, t); this.ecrit.set(k, t); } catch (e) { /* stockage indisponible */ }
  }
};
const nombre = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : NaN; };   // saisie : virgule ou point ; NaN si illisible
const num = id => { const v = nombre($(id).value); return v >= 0 ? depuisChamp(id, v) : DEF[id]; };   // usure et péage : champ en €/100 km, valeur en €/km
$('rsv-j').innerHTML = jauge({ id: 'reste', titre: 'Je refais le plein quand il reste', cuve: DEF.cuve, v: DEF.reste, mots: MOTS.fiche });
const heureTxt = (ms = Date.now()) => { const d = new Date(ms); return `${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}`; };   // « 17 h 03 »
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TRANCHE = 30;   // ms : au-delà, un long calcul rend la main à l'écran (3.58.0)
const pluriel = (n, s = 's') => (n > 1 ? s : '');
/** Trajets du plus rapide au plus lent (doublons compris : chiffrer les départage au vrai prix) ; ceux qu'un autre bat de loin n'y sont pas (cost.js enLice ; points gris du graphique, 3.91.0). La recherche les
 *  garde tous (trouves) : une voiture ou un péage remboursé changés, et le tri est refait (render). Jugés sur l'estimation d'arrivée
 *  (`brut`, sans trafic ni vrais péages), la même pour tous. Un trajet choisi à la main reste. */
/** Trajet quotidien ? Une fois reconnu à son temps TomTom, il le reste pour toute la recherche : redemandé à l'heure de pointe, il repassait
 *  au-dessus de 30 min et perdait son heure d'arrivée (3.92.0). */
const estCourt = liste => (rech.quotidien ||= liste.some(r => r.trafic && estQuotidien(dureeRef(r)))) || estQuotidien(Math.min(...liste.map(dureeRef)));
let triVu = '';   // réglages du dernier tri
// ---------- Classement, trafic estimé, file des requêtes Valhalla ----------
function ranger(liste) {
  const s = settings(), cle = triVu = JSON.stringify(s);
  if (sansBac && !liste.every(r => r.bacKm)) liste = liste.filter(r => !r.bacKm);
  const items = liste.map(r => {
    r.brut ??= { ...r };
    if (r.brut.cle !== cle) { r.brut.cle = cle; const c = cost(r.brut, s); r.brut.eur = c.eur; r.brut.pause = pauseDe(r, c.litres, s); }
    return { min: (r.min0 ?? brutMin(r)) + r.brut.pause, eur: r.brut.eur };
  });
  const court = items.length && estCourt(liste);   // petit trajet : peu de pistes, et les bouchons changent tout
  const la = new Set(court ? items.keys() : enLice(items)), garde = liste.filter((r, i) => la.has(i) || r === lanceR || (choixMain >= 0 && choixMain % J110 === r.id));
  estimerTT(garde);
  return garde.sort((x, y) => x.min - y.min);
}

/** Trafic (avec une clé) : les trajets pas (encore) recalculés par TomTom prennent un temps estimé d'après ceux qui
 *  le sont (trafic.js ratiosTT : un rapport par type de route), pour que tous se comparent sur la même base pendant et
 *  après le recalcul ; avant le premier recalcul, d'après l'écart mémorisé des recherches précédentes. */
const MEMO_TT = 'rr-ratios-tt-3';   // nouveau nom à chaque recalage des durées (cost.js K_ROUTE) : l'ancien écart corrigerait deux fois
function estimerTT(liste) {
  if (!cleTT) return;
  const eau = r => (r.bacs || []).reduce((t, b) => t + b.min, 0);   // un bac ne connaît pas les bouchons (3.67.2)
  const fait = liste.filter(r => r.trafic && !eau(r)).map(r => ({ m: compo(r, r.min0), trafic: r.trafic }));
  if (!('memo0' in tt)) tt.memo0 = store.get(MEMO_TT);   // mémoire lue une fois par recherche : moyenne sans cumul
  const { ratios, source, memo } = ratiosTT(fait, tt.memo0);
  if (source === 'trafic' && fait.length !== tt.memorises) { tt.memorises = fait.length; store.set(MEMO_TT, memo); }
  const cle = ratios ? `${source} ${ratios.map(x => x.toFixed(3)).join()}` : '';
  for (const r of liste) {
    if (r.trafic || (r.estime || '') === cle) continue;
    poserPause(r, 0); r.min0 ??= r.min;
    r.min = ratios ? tempsEstime(compo(r, r.min0 - eau(r)), ratios) + eau(r) : r.min0;
    if (ratios) { r.estime = cle; r.estimeDe = source; } else { delete r.estime; delete r.estimeDe; }
    delete r.j110;   // jumeau « à 110 » refait sur le nouveau temps
  }
}

// Serveur Valhalla public et partagé : les requêtes passent une par une ; garde.js laisse au moins DELAI_VALHALLA entre
// la fin d'une vraie requête et la suivante (routing.js), et rend sans attente une réponse déjà reçue dans l'onglet.
let fileValhalla = Promise.resolve();
function valhalla(appel) {
  const tour = fileValhalla.then(appel);
  fileValhalla = tour.catch(() => {});
  return tour;
}
// Morceaux de trajet déjà demandés pour la recherche en cours (explore.js cleMorceau → réponses du serveur) : la
// recherche par étapes et l'exploration demandent les mêmes (départ → ville étape, ville étape → arrivée).
let morceaux = new Map();
function morceau(de, vers, prof) {
  const k = cleMorceau(de, vers, prof);
  if (!morceaux.has(k)) {
    const p = valhalla(() => route(de, vers, prof));
    morceaux.set(k, p);
    p.catch(() => { if (morceaux.get(k) === p) morceaux.delete(k); });   // échec : redemandé la fois suivante
  }
  return morceaux.get(k);
}
const fmtT = min => { const m = Math.round(min), h = Math.floor(m / 60), r = m % 60; return h ? `${h} h ${String(r).padStart(2, '0')}` : `${r} min`; };
const nb1 = x => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',');   // « 6,3 »
const fmtE = e => `${Math.round(e)} €`;

// ---------- Réglages lus, plein compté dans la durée ----------
// Voyage pro (péage remboursé) : un seul état, basculé par l'interrupteur des réglages
// (la case des réglages a disparu en v1.58.0 ; les indemnités km s'y affichent quand le mode est actif).
let pro = false;
function settings() { const s = { rembourse: pro, carbu: $('carbu').value, gabarit: $('gabarit').value }; for (const k of KEYS) s[k] = num(k); s.litres = Math.max(1, partage(s.cuve, s.reste)[1]); s.prix = prixPour(s.carbu); s.peage = DEF.peage; return { ...s, jour: Math.floor(+(depart || Date.now()) / 864e5), vignette: vignetteAJour(), sansBac, niveau, sansPlein: enRoute }; }
// Le plein en route (3.116.0) : `pleinMin` par arrêt, comprises dans `r.min` tant que `r.pause` les dit. Repris de la route, le réservoir est inconnu : rien n'est compté.
const sous100 = r => petitTrajet(r.src || r);
const AU_DEPART = 50;   // % : personne ne part toujours le plein fait (3.137.0, demande de l'auteur ; plein avant)
const niveauDe = (r, s) => s.niveau ?? (sous100(r) ? s.reste : AU_DEPART);
/** Le réservoir au départ, en litres : sa taille, la réserve, ce qu'il contient. */
const cuveDe = (r, s) => ({ cuve: s.cuve, bas: Math.max(0, s.cuve - s.litres), la: Math.max(0, s.cuve - partage(s.cuve, niveauDe(r, s))[1]) });
// Petit trajet : la jauge part de la réserve pour chiffrer le plein, pas pour imposer un arrêt (3.133.0).
const pauseDe = (r, litres, s) => (s.carbu === ELEC || s.sansPlein || sous100(r) ? 0 : pleinMin * nbPleins(litres, cuveDe(r, s)));
const poserPause = (r, min) => { r.min += min - (r.pause || 0); r.pause = min; };
const brutMin = r => r.min - (r.pause || 0);
/** L'arrêt au plein du trajet affiché, en minutes (3.139.0, demande de l'auteur) : le détour jusqu'à la station cochée, et le plein, même sans besoin (petit trajet) si on en a coché
 *  une. Dans la durée, l'arrivée et les étapes ; pas dans le classement ni les écarts : les stations des autres trajets ne sont pas mesurées. */
const halte = r => { const s = mois ? null : stationPrise(r); return { plein: r.pause || (s ? pleinMin : 0), detour: s ? Math.round(s.min) : 0 }; };
const tempsDe = r => { const h = halte(r); return brutMin(r) + h.plein + h.detour; };
// La vignette suisse déjà au pare-brise (3.67.2), retenue jusqu'à la fin de sa validité, le 31 janvier ; les bacs à éviter, le temps d'une recherche.
const VKEY = 'rr-vignette', vignetteAJour = () => +(depart || Date.now()) < vignetteFin;
let vignetteFin = +store.get(VKEY) || 0, sansBac = false;
const actif = () => profils.list.find(p => p.id === profils.actif) || profils.list[0] || provisoire;

/** Recopie les champs dans le profil actif et les critères, puis mémorise. */
function save() {
  const s = settings(), p = actif();
  for (const k of PROF_KEYS) p[k] = s[k];
  p.carbu = $('carbu').value; p.gabarit = $('gabarit').value;
  const essaye = $('calcul').open && enEssai();   // rien ne s'écrit pendant un essai : même la page rechargée, il s'oublie (3.107.0)
  if (!essaye) store.set(PKEY, profils);
  majGarage();
  $('pro').hidden = !s.rembourse;
  $('proChk').checked = s.rembourse;
  if (!essaye) store.set(CKEY, { ik: s.ik, ikDef: DEF.ik, rembourse: s.rembourse, seuil, pres, pleinMin, cran, arrivee, jours, prix: prices, a110: $('a110').checked, coupe: $('coupe').checked });
  $('rsv').hidden = s.carbu === ELEC; poserJauge($('reste'), s.cuve, s.reste, MOTS.fiche);
  if (document.activeElement !== $('cmoy')) $('cmoy').value = nb1(consoMoyenne(s)).replace(',', '.');
  $('conso-l').textContent = `Ville ${nb1(s.cville)} · Route ${nb1(s.croute)} · Autoroute ${nb1(s.cauto)}`; 
  const detail = enDetail(p);   // déplié : la moyenne s'efface, chacune se règle
  $('consod').open = detail; $('cmoy-l').hidden = detail; $('conso-de').textContent = detail ? `Conso détaillée (${unite(p.carbu)}/100 km)` : 'Estimation d\'après la moyenne';
  $('rsv-l').textContent = (([reste]) => `${String(s.cuve).replace('.', ',')} L, plein à ${reste} L restants`)(partage(s.cuve, s.reste));
  $('plus-l').textContent = `${s.carbu}, usure ${String(versChamp('usure', s.usure)).replace('.', ',')} €/100 km`;
  majPrix();
}

// Le milieu d'une ligne, entre deux de ses points s'il le faut : une traversée n'en a parfois que deux.
const milieu = pts => { const c = cumul(pts), m = c.at(-1) / 2, i = Math.max(1, c.findIndex(x => x >= m)), f = (m - c[i - 1]) / (c[i] - c[i - 1] || 1); return pts[i].map((x, k) => pts[i - 1][k] + (x - pts[i - 1][k]) * f); };
const avecBac = () => trouves().some(r => r.bacKm > 0);
const passagesVus = new WeakMap();
// ---------- Lien Maps et ses étapes ----------
function etapesMaps({ r, c }, ref) {
  // 3 points de passage là où le trajet s'écarte du plus rapide `ref` (mixtes.js pointsDePassage) : le GPS est
  // obligé de suivre le détour au lieu de reprendre l'autoroute.
  // Gardés par tracé : le double à 110 d'un trajet, refait à chaque prix, a les mêmes (3.58.0).
  // Le plus rapide : aucun, le GPS le prend de lui-même (3.156.0).
  const cle = ref ? ref.pts : null, seul = cle === r.pts;
  let passage = passagesVus.get(r.pts);
  if (!passage || passage.cle !== cle) passagesVus.set(r.pts, passage = { cle, pts: seul ? [] : toutesAuCalme(r, cle ? pointsDePassage(r.pts, cle) : along(r.pts, [0.25, 0.5, 0.75]), cle) });
  // Départ « Ma position » : on ne l'envoie pas, Maps part du téléphone (bouton « Démarrer » direct).
  const ici = ends && ends.a && ends.a.name === 'Ma position';
  // La station choisie pour le plein, puis le point gratuit de chaque coupe (après le péage), avec les points de passage : trois en tout,
  // dans l'ordre du tracé.
  const n = r.coupe ? r.coupe.n : 0;
  const auSec = p => { const b = (r.bacs || []).find(b => plusProche(r.pts, b.i0, b.i1, p, 0.5)[0] <= 0.5); return b ? r.pts[b.i1] : p; };   // jamais en pleine eau
  const base = passage.pts.slice(0, 3 - n).map(auSec), station = stationPrise(r);
  const complet = l => {
    if (!r.coupe) return l;
    const rang = p => r.pts.reduce((m, q, i) => (Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) < m[0] ? [Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]), i] : m), [Infinity, 0])[1];
    return [...r.coupe.gares.map(g => g.p), ...l].map(p => [rang(p), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  };
  // Le moins possible (3.156.0) : une étape, là où l'on quitte le plus longtemps le plus rapide ; aucune s'il y a déjà une sortie-rentrée. suivreMaps en ajoute s'il en manque.
  const mini = () => complet(seul || n ? [] : cle ? toutesAuCalme(r, pointsDePassage(r.pts, cle, { n: 1 }), cle).map(auSec) : base);
  return { mini, de: ici ? null : r.pts[0], a: r.pts.at(-1), passages: complet(passagesAvec(r.pts, base, station, 3 - n)), sansPlein: complet(base), station, sansPeage: c.toll < 0.5 && !r.bacKm && !(r.suisse || []).length, sansBac: !r.bacKm && avecBac(), auSec };
}
// Étapes ajoutées là où le GPS quitterait la route (suivi-maps.js, 3.72.0), par tracé, tant que le lien de départ ne change pas.
// Cherchées sans la station du plein : la choisir l'ajoute aux étapes déjà trouvées, sans attendre (3.72.1).
const etapesPlus = new WeakMap(), cleEtapes = m => JSON.stringify([m.sansPlein, m.sansPeage, m.sansBac]);
function gmaps(x, ref) {
  const m = etapesMaps(x, ref), plus = etapesPlus.get(x.r.pts);
  return lienMaps(plus && plus.passages && plus.cle === cleEtapes(m) ? { ...m, passages: passagesAvec(x.r.pts, plus.passages, m.station, ETAPES_MAX) } : m);
}
/** Le trajet en tête, la recherche finie : son lien Maps garde le moins d'étapes possible (3.156.0), chacune demandant un « Prochain arrêt » en roulant. Une au départ, et une de
 *  plus tant que le GPS quitte la route : TomTom avec une clé, sinon le serveur d'itinéraires. Touché avant la fin, ou sans réponse, le bouton garde ses trois étapes. */
async function suivreMaps(moi, tete = enTete) {
  const tomtom = cleTT && !moi.arret, lieux = ends;
  if (!tete || moi !== tt || rech.etat !== 'fini' || !tomtom && ['encours', 'pret'].includes(expl.etat)) return;
  if (tete === enTete && autreMieux) suivreMaps(moi, { x: autreMieux, ref: enTete.ref });
  const { x, ref } = tete, m = etapesMaps(x, ref), cle = cleEtapes(m), pts = x.r.pts;
  if ((etapesPlus.get(pts) || {}).cle === cle) return;
  const etat = { cle, passages: null, suit: null }, vus = new Map();
  etapesPlus.set(pts, etat);
  try {
    const debut = m.mini(), sortie = p => !!x.r.coupe && x.r.coupe.gares.some(g => g.p === p), suivre = async l => {
      const k = JSON.stringify(l); if (vus.get(k)) return vus.get(k);
      if (moi !== tt || ends !== lieux || tomtom && moi.requetes >= BUDGET || etapesPlus.get(pts) !== etat) return null;
      if (!tomtom) {
        const trip = await valhalla(() => routeLieux([pts[0], ...l, pts.at(-1)].map(([lat, lon]) => ({ lat: +lat.toFixed(5), lon: +lon.toFixed(5) })), { auto: m.sansPeage ? { use_tolls: 0 } : {} }));
        const gps = trip.legs.flatMap(x => decode(x.shape)); vus.set(JSON.stringify(l), gps);
        return gps;
      }
      moi.requetes++;
      const rep = await fetchTT(urlGps([pts[0], ...l, pts.at(-1)], m), { headers: { 'TomTom-Api-Key': cleTT } });
      const gps = rep.ok ? lireGps(await rep.json()) : null; vus.set(JSON.stringify(l), gps);
      return gps;
    };
    const l = await alleger(pts, await completer(pts, debut, suivre, { poser: (p, gps) => m.auSec(auCalme(x.r, p, gps)), max: ETAPES_MAX - 1, assez: toleree(x.r.km),   // une place gardée pour la station
      gene: p => !sortie(p) && libreDevant(x.r, p) < DEGAGE_KM }), suivre, { garde: sortie, mini: Math.min(1, debut.length) });
    const gps = vus.get(JSON.stringify(l)); if (!gps) return;   // pas vérifié : trois étapes
    etat.passages = l; if (tomtom) etat.suit = fidele(pts, gps);
  } catch (e) { return; }   // réseau : le lien garde ses trois étapes
  for (const e of document.querySelectorAll('.suit')) if (e.dataset.suit === String(x.r.id)) e.innerHTML = suitHtml(x, ref);
  for (const t of [enTete, autreMieux && { x: autreMieux, ref: enTete.ref }]) if (t && t.x.r.pts === pts) for (const a of document.querySelectorAll(`.maps[data-parti="${t.x.r.id}"]`)) a.href = gmaps(t.x, t.ref);
}

/** Avant de partir : Maps devrait-il suivre la route (3.118.0, choix de l'auteur) ? La réponse de TomTom sur les étapes du lien ; sans elle, rien ne s'affiche. */
function suitHtml(x, ref) {
  const plus = etapesPlus.get(x.r.pts), v = plus && plus.cle === cleEtapes(etapesMaps(x, ref)) && plus.suit; if (!v) return '';
  if (v.ok) return '<svg class="pic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Maps devrait suivre cette route';
  const [ville, d] = v.p ? VILLES.reduce((m, o) => { const k = dkm([o[1], o[2]], v.p); return k < m[1] ? [o[0], k] : m; }, ['', 30]) : ['', 0];
  return `<svg class="pic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5L21 20H3zM12 10.5v4M12 17v.2"/></svg>Maps : écart possible${ville ? ` vers ${esc(ville)}` : ''}, ${Math.round(v.km)} km`;
}

const fmtEur = v => `${v.toFixed(2).replace('.', ',')} €`;
// Écart entre deux prix tel qu'on le lit à l'écran (prix arrondis) : 91 € − 70 € fait bien 21 €.
const ecartE = (a, b) => (cents ? (Math.round(a * 100) - Math.round(b * 100)) / 100 : Math.round(a) - Math.round(b));
// Sous 10 € : au centime, sinon « 4 € » et « 3 € » cachaient un gain de 79 centimes (3.92.0). `UN()` : le plus petit écart qui se lit.
const nbE = v => (cents ? v.toFixed(2).replace('.', ',') : `${Math.round(v)}`), prixE = v => `${nbE(v)} €`, UN = () => (cents ? 0.01 : 1);
// Ce que rapporte une marche, en minutes perdues par euro gagné : « 1 € toutes les 2,7 min ».
// Un écart entre deux trajets s'écrit partout de la même façon : « −63 € pour +54 min » (marches, synthèse, graphique,
// total du détail ; décision du 11 décembre 2026).
// Trajet quotidien : « −9 €/mois pour +3 min » (euros du mois, minutes d'un trajet).
const ecartTxt = (de, dt) => { const e = mois ? '€/mois' : '€'; return de <= -UN() ? `+${nbE(-de)} ${e}${dt >= 1 ? ` pour +${fmtT(dt)}` : ', même durée'}`   // plus cher
  : de >= UN() && dt >= 1 ? `−${nbE(de)} ${e} pour +${fmtT(dt)}` : de >= UN() ? `−${nbE(de)} ${e}, même durée` : dt >= 1 ? `même prix, +${fmtT(dt)}` : 'même prix, même durée'; };
// Toujours sous cette forme (2.15.0, demande de l'auteur : « 2,1 € par minute » et « gain négligeable » retirés) ;
// sous la minute, en secondes (2.16.1) : « 1 € toutes les 29 s » plutôt que « 0,5 min ».

/** Ce que rapporte chaque ruse sur la recherche en cours (3.35.0) : le recommandé avec elle, comparé au recommandé sans
 *  elle, l'autre ruse restant comme réglée. `trajets(a110, coupe)` : les trajets avec ou sans ; `reco(trajets)` : leur
 *  recommandé. Sans recherche, ou tant que les échangeurs ne sont pas vérifiés (`coupesSures`) : ce que fait la ruse. */
function majRuses(trajets, reco, coupesSures) {
  const actives = [$('a110').checked, $('coupe').checked];
  for (const [i, id, repos] of [[0, 'a110', 'sur autoroute'], [1, 'coupe', 'au péage']]) {
    let t = repos;
    if (trajets && court) t = 'sans effet ici';
    else if (trajets && (id !== 'coupe' || coupesSures)) {
      const [sans, avec] = [false, true].map(v => reco(trajets(...actives.map((x, j) => (j === i ? v : x)))));
      const de = ecartE(sans.c.eur, avec.c.eur), dt = ecartT(sans.r.min, avec.r.min);
      t = de < UN() ? 'aucun gain ici' : `−${prixE(de)}${Math.abs(dt) < 1 ? '' : ` · ${dt > 0 ? '+' : '−'}${fmtT(Math.abs(dt))}`}`;
    }
    $(`g-${id}`).textContent = t;
  }
}
/** Un fichier de données, à la demande. Le réseau peut manquer : trois essais, chacun sous un nom neuf (un échec reste en mémoire sous le sien). */
let ratages = 0;
// ---------- Fichiers chargés à la demande : gares, aires, villes, panneaux ----------
async function charger(f) {
  for (let k = 1; ; k++) {
    try { return await import(`./${f}${ratages ? `?${ratages}` : ''}`); }
    catch (e) { ratages++; if (k === 3) throw e; await new Promise(r => setTimeout(r, 1000 * k)); }
  }
}
// Grilles des tickets de gare à gare (gares-data.js, environ 110 Ko compressé) : chargées à la demande, au premier
// trajet à péage ; l'affichage est refait à l'arrivée. En cas d'échec, le tarif au km sert en attendant, et l'affichage suivant les redemande.
let reseauGares = null, grillesDemandees = false;
function grilles() {
  if (!reseauGares && !grillesDemandees) {
    grillesDemandees = true;
    charger('gares-data.js').then(m => { reseauGares = reseau(m.GARES, m.TICKETS, m.BARRIERES, m.RAMPES, m.TRANSITS); render(); }).catch(() => { grillesDemandees = false; });
  }
  return reseauGares;
}
// Aires de repos et de service (aires-data.js), chargées au premier résultat : elles départagent un match nul. Sans elles, rien ne change.
let lesAires = null, airesDemandees = false;
function attenteAire(r) {
  if (!lesAires && !airesDemandees) {
    airesDemandees = true;
    charger('aires-data.js').then(m => { lesAires = lireAires(m); render(); }).catch(() => { airesDemandees = false; });
  }
  return lesAires ? attenteDe(r, lesAires) : 0;
}
// Bourgs (bourgs-data.js), chargés au premier trajet dessiné : ils nomment les longs bouts de carte sans grande ville. Sans eux, les villes seules.
let lesBourgs = null, bourgsDemandes = false;
const nommees = new WeakMap();   // tracé → {bourgs : la liste qui a servi, l : villes à nommer sur la carte}
function villesDe(r) {
  if (!lesBourgs && !bourgsDemandes) {
    bourgsDemandes = true;
    charger('bourgs-data.js').then(m => { lesBourgs = m.BOURGS; lireBourgs(lesBourgs); render(); }).catch(() => { bourgsDemandes = false; });
  }
  let v = nommees.get(r.pts);
  if (!v || v.bourgs !== lesBourgs) nommees.set(r.pts, v = { bourgs: lesBourgs, l: villesCarte(r, { bourgs: lesBourgs || [] }) });
  return v.l;
}
// Couleur des panneaux de direction et cap des autoroutes (panneaux-data.js, caps-data.js), chargés à la première feuille de route ouverte. Sans eux, bleu ou blanc.
let panneaux = null, panneauxDemandes = false;
function couleurs() {
  if (!panneaux && !panneauxDemandes) {
    panneauxDemandes = true;
    Promise.all([charger('panneaux-data.js'), charger('caps-data.js')]).then(([m, caps]) => { panneaux = lirePanneaux({ ...m, ...caps }); render(); }).catch(() => { panneauxDemandes = false; });
  }
  return panneaux;
}
// ---------- Coût des trajets ----------
/** Les trajets en lice et leurs prix, pour des réglages `s`. */
function chiffrer(s, liste) {
  // Trajet quotidien (sous 30 min) : ni « à 110 » ni ticket coupé, même cochés (3.29.1, décision de l'auteur : sans
  // intérêt sur un court trajet, et du calcul en moins).
  // Durée de l'appli, sans trafic : le détour accepté ne bouge pas quand les bouchons arrivent. Sauf si elle cache un trajet quotidien (3.92.0).
  const appli = Math.min(...liste.map(r => r.min0 ?? brutMin(r))), vu = Math.min(...liste.map(dureeRef)), court = estCourt(liste), petit = estPetit(vu);
  const minRapide = court && !estQuotidien(appli) ? Math.min(vu, QUOTIDIEN_MAX - 0.1) : appli;
  const mois = court && !maintenant && !depart;   // trajet quotidien : chaque coût passe au mois (cost.js auMois, 20 trajets) ; la vignette suisse, à l'année, n'y compte pas
  // Ponts, tunnels, bacs, vignette : prix fixes au jour du départ, relus si le jour change ou si la vignette est achetée (3.67.2).
  const auj = depart || new Date(), vignette = mois || s.vignette, quand = `${s.jour} ${vignette}`;
  const ouvre = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate()); while (mois && !jourOuvre(ouvre)) ouvre.setDate(ouvre.getDate() + 1);   // le trajet quotidien : un jour de travail
  for (const r of liste) {
    if (r.id == null) r.id = seq++;   // identifiant stable : couleur et sélection ne bougent pas quand la liste se réordonne
    if (!r.ouvrages || r.ouvragesDe !== quand) { r.ouvrages = ouvragesTraverses(r, auj, { vignette }); r.ouvragesDe = quand; delete r.j110; }
    // Tickets de gare à gare (2.18.0) : grilles chargées au premier trajet à péage, puis calculés une fois par trajet.
    if (!r.tickets && r.tollKm >= 1) {
      const res = grilles();
      if (res) { r.tickets = r.grille = ticketsTrajet(r, res, new Set(r.ouvrages.map(o => o.i))); delete r.ticketsDu; delete r.coupes; delete r.j110; }
    }
    // Barrière gratuite ce jour-là (3.100.0) : relu quand le jour change.
    if (r.tickets && r.ticketsDu !== +ouvre) { const t = offrir(r, r.grille, ouvre); r.ticketsDu = +ouvre; if (t !== r.tickets) { r.tickets = t; delete r.j110; } }
    // Jumeau « à 110 » (cost.js jumeau110) : même tracé, limiteur à 110 sur l'autoroute ; un trajet à part entière.
    if (!('j110' in r)) { r.j110 = jumeau110(r); if (r.j110) r.j110.id = r.id + J110; r.coupesT = null; }
    // Tickets coupés (2.19.0, couperTickets) : une ou deux coupes, sur le trajet et sur son jumeau « à 110 ».
    if (!r.coupesT) r.coupesT = (r.coupes || []).flatMap((o, i) => [r, r.j110].filter(Boolean).map(b => Object.assign(jumeauCoupe(b, o), { id: b.id + COUPE * (i + 1) })).map(x => Object.assign(x, { tickets: offrir(x, x.tickets, ouvre) })));
  }
  const a110 = $('a110').checked && !court, coupe = $('coupe').checked && !court;   // options des réglages (3.0.0 : ticket coupé)
  const tous = liste.flatMap(r => [r, ...(r.j110 ? [r.j110] : []), ...r.coupesT]);
  // Vent prévu : effet sur la conso, calculé une fois par trajet et par champ de vent (le jumeau, à 110 sur l'autoroute).
  // À l'heure de passage (2.13.0) : départ au moment de la recherche, milieu et arrivée selon la durée du plus rapide
  // (durée de l'appli, sans trafic) ; le même vent pour tous les trajets, comparés ainsi à armes égales.
  const champ = vent ? lireVent(vent.json, minRapide, vent.t0) : null;
  const cleVent = champ ? `${ventN} ${champ.cle} ${s.gabarit}` : 0;   // le gabarit change la part de l'air
  const effet = r => (champ ? ventKm(r, champ, r.jumeau ? V_110 : Infinity, (GABARITS[s.gabarit] || GABARITS.compacte).aSurB) : null);
  for (const r of tous) if (r.ventVu !== cleVent) { r.vent = effet(r); r.ventVu = cleVent; }
  const cout = r => { const c = cost(r, s); poserPause(r, mois ? 0 : pauseDe(r, c.litres, s)); return mois ? auMois(c, jours) : c; };
  const lignes = new Map(tous.map(r => [r, { r, id: r.id, c: cout(r) }]));
  // Second tri, prix et temps connus, doubles à 110 et sorties-rentrées compris : le graphique ne rend touchable que ce qui est en lice.
  // Deux presque jumeaux, départagés au vrai prix, gares de péage comprises (3.67.0) ; un trajet choisi à la main reste.
  const uniques = new Set(sansJumeaux(liste, r => lignes.get(r).c.eur));
  if (choixMain >= 0) for (const r of liste) if (r.id === choixMain % J110) uniques.add(r);
  if (lanceR && liste.includes(lanceR)) uniques.add(lanceR);
  const trajets = (a, c) => tous.filter(r => uniques.has(r.src || r) && (a || !r.jumeau) && (c || !r.coupe));   // avec ou sans les deux ruses
  const montrables = trajets(a110, coupe), la = court ? null : new Set(enLice(montrables.map(r => ({ min: r.min, eur: lignes.get(r).c.eur }))));
  const rows = montrables.filter((r, i) => !la || la.has(i) || r.id === choixMain || (r.src || r) === lanceR).map(r => lignes.get(r));
  const seuilVu = mois ? SEUIL_QUOTIDIEN : seuil, rapide = rows.reduce((a, x) => (a && a.r.min <= x.r.min ? a : x), null), cents = auCentime(rapide?.c.eur, mois), g = regles({ mois, cents, seuil, pres });   // quotidien : 4 €/mois pour 3 min de plus par trajet ; Max, 1,60 €
  const points = l => l.map(x => ({ min: x.r.min + RISQUE_COUPE * (x.r.coupe?.n || 0), eur: x.c.eur * g.ech, get attente() { return mois ? 0 : attenteAire(x.r.src || x.r); }, petites: mois ? 0 : petitesKm(x.r.src || x.r) }));
  const ranges = l => { const p = points(l); return cran === 2 ? classerCran(p, minRapide, cran, g.n, g.nMax, g.pres) : replierMax(classerCrans(p, minRapide, g.n, g.nMax, g.pres), p)[cran]; };   // Pressé, Équilibré et Max dépendent des autres
  return { minRapide, court, petit, mois, cents, trajets, montrables, cout, lignes, rows, seuilVu, regle: g, points, ranges };
}
// Rien n'est refait sous un doigt ou une souris posés : l'élément visé disparaissait, et le clic avec lui (3.67.1 : 22 % des clics
// de souris perdus pendant une recherche). Une seconde et demie au plus : un relâchement hors de la fenêtre ne se voit pas.
let appui = 0;
addEventListener('pointerdown', () => { appui = performance.now(); }, true);
for (const t of ['pointerup', 'pointercancel', 'click', 'change']) addEventListener(t, () => { appui = 0; }, true);
const appuye = () => appui > 0 && performance.now() - appui < 1500;
/** Le bouton visé au clavier dans la liste ou le graphique : une fonction qui le retrouve une fois l'écran refait (3.67.1). */
function garderVise() {
  const a = document.activeElement, ou = a && a.closest('#list, #v-graph');
  if (!ou) return () => {};
  const d = [...a.attributes].find(x => x.name.startsWith('data-')), css = a.id ? `#${CSS.escape(a.id)}` : `${a.tagName}${d ? `[${d.name}="${CSS.escape(d.value)}"]` : ''}`;
  const n = [...ou.querySelectorAll(css)].indexOf(a);
  return () => { if (!a.isConnected) ou.querySelectorAll(css)[n]?.focus({ preventScroll: true }); };
}
// ---------- Trajet lancé dans Maps (3.109.0, lance.js) ----------
/** La ligne du trajet lancé dans Maps, avec ses ruses (à 110, sortie-rentrée) si elles existent encore ; -1 sinon. */
function rangLance(rows) {
  if (!lanceR || !lancee) return -1;
  const l = rows.map((x, j) => [x, j]).filter(([x]) => (x.r.src || x.r) === lanceR), gares = r => (r.coupe ? r.coupe.gares.map(g => g.nom).join() : '');
  const note = r => (gares(r) === lancee.coupe.join() ? 2 : gares(r) ? -2 : 0) + (!!r.jumeau === lancee.jumeau ? 1 : 0);
  return l.length ? l.reduce((m, x) => (note(x[0].r) > note(m[0].r) ? x : m))[1] : -1;
}
/** L'appui sur « Maps » : tout est écrit tout de suite, l'appli passe à l'arrière-plan et le téléphone peut la fermer. */
const LKEY = 'rr-lance';
function lancer(x) {
  const r = x.r.src || x.r, m = etapesMaps(x, enTete && enTete.ref), plus = etapesPlus.get(x.r.pts);
  noterPeages(x.r);
  if (depart || mois || !ends) return;
  const etapes = plus && plus.passages && plus.cle === cleEtapes(m) ? plus.passages : m.sansPlein;
  let feuille = null; try { feuille = donneesFeuille(x, Date.now()); } catch (e) { reportError(e); }   // sans ses étapes, le trajet lancé reste noté
  store.set(LKEY, lance.noter({ r: x.r, etapes, vers: ends.b, cran: cranVu(), refus: r === lanceR && lancee ? lancee.refus : [], lien: { sansPeage: m.sansPeage, sansBac: m.sansBac, station: m.station ? m.station.p : null }, feuille }));
  lancee = lance.lire(store.get(LKEY)); lanceR = lancee && r;
  majReprise();
  if (lancee) rappeler(lancee);
  setTimeout(render, 300);   // après l'ouverture du lien : la carte du résultat dit que ce trajet est lancé
}
// Maps cache l'appli : les étapes se lisent dans une notification, muette, posée à l'appui (3.119.0). Éteinte d'office, et toujours désactivable (demande de l'auteur).
const NKEY = 'rr-rappel', NTAG = 'trajet', peutNotifier = 'Notification' in window && 'serviceWorker' in navigator;
const rappelle = () => peutNotifier && store.get(NKEY) === true && Notification.permission === 'granted';
async function rappeler(l) {
  if (!rappelle() || !l.feuille) return;
  const { corps, arrivee } = lance.reperes(l.feuille, heureTxt);
  try { (await navigator.serviceWorker.ready).showNotification(`Vers ${nomCourt(l.vers.name)}, arrivée ${arrivee}`, { body: corps, tag: NTAG, silent: true, icon: 'icones/icone-192.png' }); } catch (e) { /* refusée par le téléphone */ }
}
async function taireRappel() { if (peutNotifier) try { for (const n of await (await navigator.serviceWorker.getRegistration())?.getNotifications({ tag: NTAG }) || []) n.close(); } catch (e) { /* rien à retirer */ } }
function majRappel() {
  $('rappel-l').hidden = !peutNotifier; if (!peutNotifier) return;
  $('rappel').checked = rappelle();
  $('rappel-t').textContent = Notification.permission === 'denied' ? 'Bloquées par le navigateur, dans ses réglages du site.' : "À l'appui sur Maps. Sans son.";
}
$('rappel').addEventListener('change', async () => {
  const oui = $('rappel').checked;
  if (!oui) taireRappel(); else if (Notification.permission === 'default') try { await Notification.requestPermission(); } catch (e) { /* refusée */ }
  store.set(NKEY, oui && Notification.permission === 'granted');   // refusée : elle ne s'allume pas plus tard toute seule
  majRappel();
});
/** « Recalculer d'ici » (demande de l'auteur : un seul geste) : à l'accueil si le téléphone a fermé l'appli, en tête des résultats au retour de Maps. */
let revenu = false;
const CIBLE = '<svg class="pic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/></svg>';
let suiviVu = null, veille = null;   // le dernier « Maps suit-il le trajet ? » (lance.js suivre) ; la position suivie, seulement tant que l'appli est à l'écran
const kmTxt = k => (k < 1 ? `${Math.max(50, Math.round(k * 20) * 50)} m` : `${k < 10 ? nb1(k) : Math.round(k)} km`);
/** La feuille gardée, à l'accueil : jusqu'à 3 h après l'arrivée prévue ; ensuite, le bouton seul. */
const feuilleLancee = () => { const d = lancee?.feuille; return d && Date.now() < d.depart + d.min.at(-1) * 6e4 + 3 * 3600e3 ? d : null; };   // jusqu'à 3 h après l'arrivée prévue
const feuilleGardee = () => (routes.length ? null : feuilleLancee());
/** Hors du trajet : à combien, et comment repartir. Sinon, ou sans position, le bouton seul : le point bleu suffit (3.111.0, choix de l'auteur). */
function repriseHtml(accueil, seul = false) {
  const v = suiviVu, vers = nomCourt(lancee.vers.name), hors = !seul && v?.etat === 'hors';
  // Les résultats sont perdus (le téléphone a fermé l'appli) : la feuille de route gardée se rouvre, sans rien recalculer (3.113.0).
  const d = accueil ? feuilleGardee() : null, nu = hors || !accueil || d;
  const bouton = `<button type="button" class="reprise${seul ? ' pale' : ''}" data-ici>${CIBLE}${nu ? "<b>Recalculer d'ici</b>" : `<span><small>Vers ${esc(vers)}</small><b>Recalculer d'ici</b></span>`}</button>`;
  if (!hors && !d) return bouton;
  const { lien, vers: a } = lancee, maps = (cls, mot) => (v ? `<a class="maps${cls}" href="${lienMaps({ de: null, a: [a.lat, a.lon], passages: v.passages, sansPeage: lien.sansPeage, sansBac: lien.sansBac })}" target="_blank" rel="noopener">${mot}</a>` : '');   // sans position, Maps ferait repasser par les étapes déjà faites
  const alerte = hors ? `<div class="sv-etat" role="status"><i></i><span><b>Hors du trajet</b><small>${accueil && !d ? `${esc(vers)}, ` : ''}à ${kmTxt(v.ecart)} de la route prévue</small></span></div>` : '';
  const actions = `<div class="sv-b">${d && !hors ? repriseHtml(false, true) : bouton}${hors ? maps(' pale', 'Reprendre dans Maps') : maps('', 'Maps')}</div>`;
  return d ? `${alerte}${hors ? actions : ''}<div class="sv-vers"><b>Vers ${esc(vers)}</b><button type="button" data-oublier aria-label="Oublier ce trajet"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${feuilleHtml(d, true)}${hors ? '' : actions}` : alerte + actions;
}
const serrer = racine => racine.querySelector('.fr')?.classList.toggle('court', [...racine.querySelectorAll('.fr-p')].some(p => p.lastElementChild.offsetTop > p.firstElementChild.offsetTop + 12));
function majReprise() {
  if (lancee && !lance.lire(store.get(LKEY))) oublierLance();   // un jour est passé
  $('reprise').hidden = !lancee;
  const tete = $('list').querySelector('.suivi'); if (tete) tete.hidden = !lancee || (feuilleOuverte && suiviVu?.etat !== 'hors');
  if (lancee && !appuye()) for (const [b, accueil] of [[$('reprise'), true], [tete, false]]) if (b) { const h = repriseHtml(accueil); if (b.vu !== h) { b.innerHTML = b.vu = h; serrer(b); } }
  majEveil();
}
/** Suit la position tant que l'appli est à l'écran. Jamais de première demande d'accord ici : « Ma position » ou le bouton s'en chargent (`rr-place` : déjà donné ; Firefox répond « à demander » même après). */
async function situer() {
  if (veille !== null || !lancee || document.hidden || !navigator.geolocation) return;
  veille = 0;
  const droit = await navigator.permissions?.query({ name: 'geolocation' }).catch(() => null);
  if (veille !== 0) return;
  if (!(droit?.state === 'granted' || droit?.state !== 'denied' && store.get('rr-place')) || document.hidden || !lancee) { veille = null; return; }
  veille = navigator.geolocation.watchPosition(p => {
    if (!lancee) return finSuivi();
    if (p.coords.accuracy > 500) return;   // trop vague pour trancher
    const v = lance.suivre(lancee, { lat: p.coords.latitude, lon: p.coords.longitude });
    if (v.etat === 'arrive') { finSuivi(); oublierLance(); majReprise(); if (routes.length && !enCours()) render(); return; }
    suiviVu = { ...v, p: [p.coords.latitude, p.coords.longitude] }; majReprise(); montrerIci();
  }, () => {}, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
}
function finSuivi() { if (veille) navigator.geolocation.clearWatch(veille); veille = null; suiviVu = null; faitesVues = false; montrerIci(); }
/** La position, un même point sur la carte et sur le trait de la feuille de route (demande de l'auteur : pas de navigation, juste « où en est-on ? »). */
let faitesVues = false;   // les étapes déjà faites, dépliées à la main
/** En route (3.144.0, choix de l'auteur : se lire d'un coup d'œil, sans guidage) : la prochaine étape en grand, les km qui restent sur celle en cours, les étapes
 *  faites repliées. `j` : l'étape en cours, -1 sans position sur le trajet ; `f` : la part déjà faite ; `heure` : celle de la prochaine. Rien n'est recréé : un doigt posé garde son bouton. */
function surLaRoute(fr, j, f, heure) {
  const li = [...fr.children], pose = c => fr.parentElement.querySelector(`:scope > .${c}`);
  li.forEach((x, k) => {
    x.hidden = k < j && !faitesVues;
    const e = x.querySelector('[data-km]'); if (e) { e.textContent = kmEntier(e.dataset.km * (k === j ? 1 - f : 1)); e.classList.toggle('reste', k === j); }
  });
  let pro = pose('prochaine'), faites = pose('faites');
  if (j < 0) { pro?.remove(); faites?.remove(); return null; }
  if (!pro) {
    fr.insertAdjacentHTML('beforebegin', `<div class="prochaine" role="group" aria-label="Prochaine étape"></div><button type="button" class="faites" data-faites>${trace('<path d="M6 9l6 6 6-6"/>')}<span></span></button>`);
    pro = pose('prochaine'); faites = pose('faites');
  }
  const quoi = li[j + 1].querySelector('.fr-p').cloneNode(true), un = quoi.firstElementChild, sta = li[j + 1].querySelector('.fr-sta b');
  for (const x of quoi.querySelectorAll('.fr-dir')) x.remove();
  if (un.textContent === 'Prendre' && un.nextElementSibling) un.remove();   // la route et le panneau suffisent
  const h = `<div class="proch-h"><b>dans ${kmEntier(li[j].querySelector('[data-km]').dataset.km * (1 - f))}</b><span>${heure}</span></div><div class="proch-q">${quoi.innerHTML}${sta ? `<span>${esc(sta.textContent)}</span>` : ''}</div>`;
  if (pro.vu !== h) pro.innerHTML = pro.vu = h;
  faites.hidden = !j; faites.setAttribute('aria-expanded', faitesVues); faites.lastChild.textContent = `${j} étape${pluriel(j)} faite${pluriel(j)}`;
  return pro;
}
document.addEventListener('click', e => { if (e.target.closest('[data-faites]')) { faitesVues = !faitesVues; montrerIci(); } });
let iciCarte = null, aMontrer = false;   // `aMontrer` : au retour de Maps, une seule fois, le point vient à l'écran
let retard = null;   // {pts, j, ms, min : la minute prévue là où l'on est} : le dernier retard lu, pour quel trajet ; gardé quand la position se tait
function montrerIci() {
  const accueil = !routes.length, p = suiviVu?.p, r = accueil ? null : affiches.find(x => x.id === choixId), pts = accueil ? lancee?.trace : r?.pts;
  iciCarte?.remove(); iciCarte = null;
  if (sta) return;
  if (accueil && carte && $('res').hidden) {   // le trajet gardé, sur la carte de l'accueil
    const cadrer = zone => { dernierCadrage = { zone }; carte.fitBounds(zone, marges()); };
    if (!pts) { if (calque.getLayers().length) { calque.clearLayers(); cadrer(L.latLngBounds(FRANCE)); } }
    else if (feuilleGardee() && !calque.getLayers().length) {
      for (const [color, weight] of [['--carte-terre', 14], ['--bord-0', 9.5], ['--cran-0', 6.5]]) L.polyline(allege(pts), { color: couleurCSS(color), weight, interactive: false, lineJoin: 'round' }).addTo(calque);
      cadrer(L.latLngBounds(pts));
    }
  }
  if (p && carte && pts) iciCarte = L.marker(p, { interactive: false, keyboard: false, zIndexOffset: 2000, icon: L.divIcon({ className: 'ici-pt', iconSize: [22, 22] }) }).addTo(carte);
  const racine = $(accueil ? 'reprise' : 'list'), d = accueil ? feuilleGardee() : feuilleOuverte ? feuilleVue : null;
  racine.querySelector('.fr .ici-pt')?.remove();
  if (!pts) return;
  let li = d ? [...racine.querySelectorAll('.fr > li')] : [];
  if (li.length !== d?.debuts.length) li = [];
  // Au retour de Maps, une seule fois : le point au milieu de ce qui se voit de la liste, ou le bandeau « Hors du trajet ».
  const montrer = (e, part) => {
    if (!aMontrer || !e) return;
    aMontrer = false;
    const haut = Math.max(0, ...[$('epingle'), $('poignee')].filter(x => x.getClientRects().length).map(x => x.getBoundingClientRect().bottom)), q = e.getBoundingClientRect();
    if (accueil && q.top > haut && q.bottom < innerHeight - 120) return;   // déjà sous les yeux
    scrollBy(0, q.top - haut - (part ? (innerHeight - haut - q.height) * part : 12));
  };
  let ou = null, pt = null;   // où l'on en est sur la feuille
  if (p && li.length) {
    const cum = accueil ? lancee.cum ||= cumul(pts) : cumul(pts), [ecart, i] = plusProche(pts, 0, pts.length - 1, p);
    if (ecart > lance.A_COTE_KM) montrer(accueil ? racine : racine.querySelector('.suivi:not([hidden])'), 0);   // hors de ce trajet : le point seulement sur la carte
    else {
      const s = ou = lance.surFeuille(d, cum, Math.min(cum[i + 1], cum[i] + dkm(pts[i], p)));
      if (s.retard !== null && (accueil || !depart && !mois)) retard = { pts, j: s.j, ms: s.retard, min: (Date.now() - d.depart - s.retard) / 6e4 };
      li[s.j].insertAdjacentHTML('beforeend', `<i class="ici-pt" role="img" aria-label="Position actuelle" style="--f:${(s.f * 100).toFixed(1)}%"></i>`);
      pt = li[s.j].querySelector('.ici-pt');
    }
  }
  // Le trajet lancé, lui seul : la prochaine étape en grand vient en haut, sinon le point au milieu.
  const roule = ou && (accueil || traceDe(choixId) === lanceR), ecart = retard?.pts === pts ? retard.ms : 0;
  const pro = li.length ? surLaRoute(li[0].parentElement, roule ? ou.j : -1, ou?.f, roule && d.depart !== null ? heureTxt(d.depart + d.min[ou.j + 1] * 6e4 + ecart) : '') : null;
  if (pro) montrer(pro, 0); else montrer(pt, 0.45);
  // Les étapes à venir, à l'heure vraie : décalées du retard (ou de l'avance) ; celles déjà faites gardent l'heure prévue, en gris (demande de l'auteur).
  if (retard?.pts !== pts) return;
  li.forEach((x, k) => { const h = x.querySelector('.fr-h'), faite = k <= retard.j; h.classList.toggle('faite', faite); h.textContent = heureTxt(d.depart + d.min[k] * 6e4 + (faite ? 0 : retard.ms));
    for (const v of x.querySelectorAll('.fr-vi b')) { const vue = +v.dataset.min <= retard.min; v.parentElement.classList.toggle('faite', vue); v.textContent = heureTxt(d.depart + v.dataset.min * 6e4 + (vue ? 0 : retard.ms)); }
  });
  if (!accueil) for (const x of racine.querySelectorAll('.tr .duree[data-t]')) x.textContent = `arrivée ${heureTxt(+x.dataset.t + retard.ms)}`;
  const arr = accueil ? null : racine.querySelector('.synth .arr');
  if (arr) arr.textContent = `arrivée ${heureTxt(arriveeDe(r) + retard.ms)}`;
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return finSuivi();   // au retour, l'ancienne réponse ne doit pas se lire
  if (!lancee) return;
  revenu = aMontrer = true; majReprise(); situer();
  if (traceDe(choixId) === lanceR && routes.length) { feuilleOuverte = true; pleinOuvert = detailOuvert = false; }   // le point se lit sur la feuille de route (demande de l'auteur)
  if (routes.length && !enCours()) render();
});
document.addEventListener('click', e => { if (e.target.closest('[data-oublier]')) { oublierLance(); finSuivi(); majReprise(); } });
document.addEventListener('click', async e => {
  if (!e.target.closest('[data-ici]') || !lancee || $('go').disabled) return;
  const l = await localiser(); if (!l || !lancee || $('go').disabled) return;
  const { name, lat, lon } = lancee.vers;
  choix = { from: l, to: { name, lat, lon } }; $('from').value = l.name; $('to').value = name; $('jour').value = '';
  $('f').requestSubmit($('go'));
});
function garderLance() {
  const { rows } = dernierClassement, L = rows[rangLance(rows)];
  if (!L || !autreMieux) return;
  const { trace, cum, ...x } = lancee;
  store.set(LKEY, { ...x, refus: lance.refuser(lancee.refus, L, autreMieux, ecartE) }); lancee = lance.lire(store.get(LKEY)) || lancee;
  render();
}
// ---------- Résultats : carte du trajet choisi, liste ----------
/** Tout l'écran : le classement, puis le dessin. `dessin` à faux : le classement seul (renderEnCours). */
function render(dessin = true) {
  if (dessin && appuye()) { clearTimeout(renderBientot.t); renderBientot.t = 0; renderBientot(false, 100); return render(false); }
  let lu;
  if (dessin) {
    clearTimeout(renderBientot.t); renderBientot.t = 0; render.vu = performance.now();
    lu = reperesLecture(); depenses.l = $('list').clientWidth;   // lus avant d'écrire quoi que ce soit : chaque lecture après une écriture refait toute la mise en page
    save();
    // Les animations reprennent où elles en étaient, malgré la liste refaite. Pas sur toute la page : son style entier serait recalculé.
    for (const id of ['list', 'carte', 'vignette']) $(id).style.setProperty('--h', `${-Math.round(render.vu)}ms`);
    majSeuil();
  }
  if (!routes.length) { nuageArgs = null; $('vignette').hidden = true; majRuses(); majMethode(); return; }
  const s = settings();
  if (JSON.stringify(s) !== triVu) routes = ranger(trouves());
  const x = chiffrer(s, routes), { minRapide, trajets, cout, lignes, rows, regle, points, ranges } = x;
  ({ court, petit, mois, cents, seuilVu } = x);
  affiches = rows.map(x => x.r);
  // Le rangement (escalier, variantes, trajets écartés, choix) : cost.js classer, testé sous Node.
  // Détour accepté : selon le cran choisi et la durée du plus rapide. L'escalier est toujours celui de ce détour : choisir un trajet à la main (graphique, carte, liste) déplace le choix, jamais les marches (3.35.0).
  const pts = points(rows), parCran = replierMax(classerCrans(pts, minRapide, regle.n, regle.nMax, regle.pres), pts, cran !== 3 && etatResultat() !== 'fini'), iLance = rangLance(rows), avantLance = enRoute && iLance >= 0 ? parCran[lancee.cran].choix : -1;
  if (avantLance >= 0) {
    const c = parCran[lancee.cran], sans = l => l.filter(j => j !== iLance), suit = lancee.cran === 2 && maxCache(parCran);
    parCran[lancee.cran] = { ...c, choix: iLance, ...(c.escalier.includes(iLance) || c.variantes.includes(iLance) ? {} : { variantes: [...c.variantes, iLance], masques: sans(c.masques), retires: sans(c.retires), front: c.front.includes(iLance) ? c.front : [...c.front, iLance] }) };
    if (suit) parCran[3] = parCran[2];   // Max caché suit Économe
  }
  sansMax = maxCache(parCran);
  const detour = detourAuto(minRapide, cranVu()), k = parCran[cranVu()];
  recoId = rows[k.choix].id; k.minRapide = minRapide;
  const recos = parCran.map(x => rows[x.choix]);
  proposes = recos.map(x => x.id);
  k.crans = recos.map(x => rows.indexOf(x));   // leurs prix, écrits en priorité sur le graphique
  // Max ouvre le graphique sur tous les trajets, au lieu de le resserrer sur les marches (3.39.0, retour de l'auteur) ; l'étendue
  // suit la pastille, pas le trajet touché. Fondu dans une autre pastille, il l'ouvre quand on la touche, et la retoucher resserre.
  k.tout = cranVu() === 3 || (grandAngle && recos[cran] === recos[3]);
  k.detour = k.tout ? detourAuto(minRapide, 2) : detour;
  const plus = j => rows[j].r.min - rows[k.rapide].r.min;
  k.zones = zonesDetour(parCran, minRapide, plus);
  if (limiteAuto) limite = k.tout ? Infinity : k.casse ? plus(k.choix) : Math.max(detour, plus(k.choix));
  else {
    const main = [...k.escalier, ...k.variantes].find(j => rows[j].id === choixMain);
    // Trajet choisi disparu (temps recalculés, doublon) ou détour reçu par un lien : la dernière marche dans ce détour.
    k.choix = main ?? classer(points(rows), limite + 0.5, regle.n, regle.nMax, 0).choix;
    if (main !== undefined) limite = plus(main);
  }
  // Tout le reste de la recherche, en gris sur le graphique, même plus cher que le plus rapide (3.91.0, demande de l'auteur : montrer que l'appli
  // a vraiment essayé). Une piste sortie du classement garde son prix estimé, et son temps suit l'écart de trafic du plus rapide. La carte n'en montre rien.
  if (dessin) {
    const a = rows[k.rapide], f = brutMin(a.r) / (a.r.min0 ?? brutMin(a.r)), vus = new Set([...k.escalier, ...k.variantes, ...k.masques].map(j => rows[j].r));
    k.gris = trouves().filter(r => !vus.has(r) && !(sansBac && r.bacKm)).map(r => {
      const x = lignes.get(r); return { m: (x ? r.min : (r.min0 ?? brutMin(r)) * f + (r.brut.pause || 0)) - a.r.min, e: x ? x.c.eur : r.brut.eur, r };
    });
  }
  dernierClassement = { rows, k };
  // Un autre trajet, choisi par la même pastille : proposé une fois tout calculé, s'il fait gagner assez.
  const autre = avantLance >= 0 && avantLance !== iLance ? rows[avantLance] : null, L = rows[iLance];
  autreMieux = autre && !mois && !enCours() && (!cleTT || tt.arret || !resteTT(tt).length) && !!L.r.trafic === !!autre.r.trafic && lance.aProposer(L, autre, lancee.refus, ecartE) ? autre : null;
  if (!dessin) return;
  majRuses(trajets, l => { const x = l.map(r => lignes.get(r)); return x[ranges(x).choix]; },
    (reseauGares || !rows.some(x => x.r.tollKm >= 1)) && !aRecalculer(rows, k, coupesVues, 3).length);
  const refKm = rapide0 => (rapide0.r.km - (rapide0.r.bacKm || 0)) * (mois ? jours : 1);   // IK du mode pro, sur le mois aussi
  const unMois = mois ? '<small class="mois">/mois</small>' : '';
  const unTrajet = c => (mois ? `${fmtEur(c.trajet)} le trajet` : '');
  const utiles = k.escalier.map(j => rows[j]), autres = k.variantes.map(j => rows[j]);
  for (const x of autres) x.dom = true;
  masques = new Set(k.masques.map(j => rows[j].id));
  const rapide = rows[k.rapide], best = rows[k.choix], t0 = rapide.r.min;
  choixId = best.id;
  const numero = new Map([...k.numeros].map(([j, n]) => [rows[j].id, n]));   // ne change pas avec le détour choisi
  // Les trajets montrés se nomment par leurs villes (« par Albi · Mende ») ; « Trajet N » sinon.
  // Un jumeau « à 110 » prend le nom de son tracé, suivi de « · à 110 » ; un ticket coupé, de « · ticket coupé à » et du nom
  // de la gare où sortir (3.1.0 : « ticket coupé » seul ne disait pas où).
  const montres = [...utiles, ...autres];
  const traces = [...new Set([best, ...montres].map(x => x.r.src || x.r))];   // le trajet choisi d'abord : à villes égales, il garde le nom simple
  // Les villes qui distinguent un trajet se jugent face à tous les trajets non dominés, pas aux seuls montrés : les noms ne
  // changent ni avec la pastille, ni avec le seuil (3.38.0).
  const rivaux = [...new Set(k.front.map(j => rows[j].r.src || rows[j].r))];
  for (const o of rivaux) o.proches ??= villesProches(o.pts);   // calculé une fois par tracé
  villesDistinctives(rivaux.map(o => o.proches)).forEach((v, j) => { rivaux[j].villes = v; });
  routesDistinctives(rivaux).forEach((v, j) => { rivaux[j].routes = v; });
  for (const x of montres) x.r.villes = (x.r.src || x.r).villes;
  const nomsT = new Map(nomsTrajets(traces.map(o => o.villes), traces.map(o => (o.refs.length ? o.refs : classerRefs(o.refsKm || {}, 1)))).map((n, j) => [traces[j], n]));
  // Le trajet de la pastille Max reste affiché (3.38.0), même s'il ne fait pas une marche.
  const maxId = rows[k.max].id;
  domMap = new Set(autres.filter(x => x.id !== maxId && x !== best).map(x => x.id));
  const base = x => nomsT.get(x.r.src || x.r) || `Trajet ${numero.get(x.id)}`;   // sans l'allure ni la coupe : leurs pictogrammes les disent
  const nom = x => `${base(x)}${x.r.jumeau ? '\u00a0· à\u00a0110' : ''}${x.r.coupe ? `\u00a0· sortie-rentrée à\u00a0${x.r.coupe.gares.map(nomGare).join(' et ')}` : ''}`;

  // Tout se fait dans la carte du résultat, l'escalier ne sert qu'à comparer (3.86.0, demande de l'auteur : les mêmes boutons étaient en haut et
  // en bas). Trois boutons, « Étapes », la pompe et « Maps » (3.102.0 : au bout des étapes, un testeur ne la trouvait pas) ; un volet déplié,
  // Maps passe dessous : jamais deux à l'écran.
  const fleche = '<svg class="pic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  const boutonMaps = x => { const arret = stationPrise(x.r); return `<a class="maps" data-parti="${x.r.id}" href="${gmaps(x, rapide.r)}" target="_blank" rel="noopener" aria-label="Ouvrir dans Maps${arret ? `, avec la station ${esc(arret.enseigne || arret.ville)}` : ''}">${arret ? POMPE : ''}Maps</a>`; };
  const boutonEtapes = (attributs = '') => `<button type="button" class="feuille-b" id="feuille" aria-expanded="${feuilleOuverte}"${attributs}>Étapes${fleche}</button>`;
  enTete = { x: best, ref: rapide.r };
  clearTimeout(suitT); suitT = setTimeout(() => { if (tt && !tt.encours) suivreMaps(tt); }, 800);   // un autre trajet choisi : son lien Maps se complète aussi (3.118.0)
  const pleins = plein(best.r, s, best.c);   // le plein sur la route, une fois la recherche finie

  // Distinctions d'un trajet, en pastilles : le recommandé, puis sa place (la dernière marche : une variante dépliée peut
  // coûter moins, sans valoir le temps perdu).
  // « Recommandé » : dans la liste et sur le graphique ; la carte du résultat, elle, est le détail de la pastille choisie (3.53.0). Au tout début de la recherche
  // (`attente`), la liste ne le montre pas encore ; un trajet choisi à la main se montre toujours.
  const attente = etatResultat() === 'noms' && best === recos[cran];
  const deRetour = revenu && lancee && !enCours();   // de retour de Maps : « Recalculer d'ici », à côté de « Maps » sous les étapes, sinon en tête
  const volet = attente ? '' : feuilleOuverte ? feuille(best, mois) : pleinOuvert && (pleins || best.r.pause || niveau !== null) ? listePlein(pleins || [], best.r, best.c) : '';
  const roles = ({ id, c, r }, enLigne = false) => (enLigne && id === recoId && !attente ? '<span class="pil pil-rec">Recommandé</span>' : '')
    + (id === rapide.id ? (enLigne || (recos[cran] === rapide && !attente) ? '' : '<span class="pil">Le plus rapide</span>') : id === maxId && id !== recoId ? '<span class="pil">Le plus économique</span>' : '');

  // Un trajet : une ligne de l'escalier. Prix, durée et écart avec la ligne du dessus (`haut`) ; routes et villes. La toucher la choisit ; le reste est dans la carte du résultat (3.86.0).
  const carte = (x, haut) => {
    const { r, id, c, dom: estDomine } = x;
    // Des emplacements qui ne changent jamais de nature (décision du 11 décembre 2026) : 0. distinctions en pastilles, s'il y
    // en a ; 1. chiffres (prix, durée, écart) ; 2. itinéraire : allure (panneau 110), routes, villes.
    const dist = roles(x, true);
    // Écart lu sur les valeurs affichées (minutes et euros arrondis) : il tombe juste avec les deux lignes. Le seul écart de la ligne (3.83.0) : celui avec le plus rapide est sur les pastilles.
    // Vert jusqu'au trajet choisi, gris ensuite, ou si le trajet coûte plus que celui du dessus.
    const dt = haut ? ecartT(haut.r.min, r.min) : 0, de = haut ? ecartE(haut.c.eur, c.eur) : 0;
    const face = haut ? `<span class="face${de >= UN() && r.min <= best.r.min ? '' : ' apres'}">${ecartTxt(de, dt).replace('/mois', '')}</span>` : id === rapide.id ? '<span class="face apres">Le plus rapide</span>' : '';
    // Les mêmes villes que la ligne du dessus ne se répètent pas : les routes font la différence. En entier dans le détail.
    const villes = r.villes.map((v, i) => `<span>${esc(v)}${i < r.villes.length - 1 ? '\u00a0·' : ''}</span>`).join(' ');
    const memes = !!haut && !!r.villes.length && r.villes.join() === haut.r.villes.join();
    const via = villes && `<span class="via">${memes ? 'mêmes villes' : villes}</span>`;
    const refs = ((r.src || r).routes || r.refs.slice(0, 3)).map(x => `<span class="c c${esc(x[0])}">${esc(x)}</span>`).join('');
    const cls = ['tr', best.id === id && !attente ? 'choisi' : '', estDomine ? 'variante' : ''].filter(Boolean).join(' ');
    return `<li class="${cls}" data-i="${id}">
<div class="corps">
${dist ? `<div class="dist">${dist}</div>` : ''}<div class="tete-tr"><span class="point"></span><span class="prix">${prixE(c.eur)}${unMois}</span>${heureLigne(r)}${face}</div>
<div class="refs${r.coupe ? ' coupe' : ''}" aria-label="${esc(nom(x))}">${PICTOS(r, 18)}${r.coupe ? `<span class="coupe-nom">${esc(r.coupe.gares.map(nomCoupe).join(', '))}</span>` : ''}${refs}${via}</div>
</div>
</li>`;
  };

  // Relief, vent, bouchons et limiteur : ce qu'ils ajoutent au carburant, sous sa ligne.
  const u = unite(s.carbu), dec = x => String(Math.round(x * 10) / 10).replace('.', ',').replace('-', '−');
  const signe = x => (x >= 0 ? '+' : '') + dec(x);
  const effets = (r, c) => [
    r.relief && r.relief.plus >= 50 && Math.abs(c.relief) >= 0.1 && ['Relief', `${signe(c.relief)} ${u}`],
    Math.abs(c.vent) >= 0.1 && [`Vent ${c.vent > 0 ? 'de face' : 'de dos'}`, `${signe(c.vent)} ${u}`],
    c.bouchon >= 0.1 && ['Bouchons', `+${dec(c.bouchon)} ${u}`],
    r.jumeau && [`Limiteur à 110, +${fmtT(ecartT(brutMin(r.src), brutMin(r)))}`, `${signe(c.litres - cost(r.src, s).litres)} ${u}`, true]
  ];
  // Ce qu'il faut faire en route (limiteur, sortie-rentrée) : aussi important que par où on passe, donc sous le nom, avant les coûts (3.88.0, demande
  // de l'auteur). Ce que ça rapporte est dans le détail, sur la ligne de son coût, avec le même fond gris (3.89.1).
  const astuce = (pic, txt) => `<div class="note110">${pic}<span>${txt}</span></div>`;
  // Trajet quotidien à péage : l'abonnement, s'il rapporte. Hors du prix et du classement : il faut l'avoir pris (3.101.0).
  const abo = r => (mois && !s.rembourse && (GABARITS[s.gabarit] || GABARITS.compacte).classe !== 2 ? abonnement(r, reseauGares, jours) : 0);
  const astuces = r => (r.jumeau ? astuce(PANNEAU(24), `<b>Limiteur à 110</b> sur ${Math.round(r.a110.km)} km d'autoroute`) : '')
    + (r.coupe ? astuce(CISEAUX(24), `Sortir à ${garesTxt(r.coupe.gares)}, payer, reprendre un ticket`) : '')
    + (abo(r) ? astuce(BADGE(24), `<b>Avec un abonnement</b> : −${Math.round(abo(r))}\u00a0€/mois de péage`) : '');
  // Le détail du coût, sous la barre des dépenses : un toucher sur elle l'ouvre (3.86.0 ; avant, sur chaque ligne de l'escalier). Un relevé, sans
  // phrase (3.88.0) : le nom à gauche, la valeur et son unité à droite. Seulement ce qui explique : les montants, le total et les couleurs sont dans la barre.
  // Au quotidien, tout y est pour un trajet : des litres du mois à côté des km d'un trajet ne se comparaient pas (3.89.1).
  const detailSur = x => { try { return detail(x); } catch (e) { reportError(e); return '<p class="hint">Détail indisponible pour ce trajet.</p>'; } };   // comme la feuille de route : il ne coule pas la recherche (3.122.0)
  const detail = ({ r }) => {
    const c = cost(r, s);
    const km = v => `${Math.round(v)} km`, seg = r.peages || [], classe = c.classe;
    // Chaque section payante et son prix (3.89.0) : les tickets de gare à gare, les ouvrages, puis le reste, au tarif de l'autoroute. 
    const { peages } = peagesPlaces(r, { toll: c.toll, classe, facteur: classe === 2 ? PEAGE_CLASSE2 : 1 }), reste = peages.reduce((t, x) => t + (x.environ ? x.prix : 0), 0);
    const pris = new Set([...(r.tickets || []).flatMap(t => t.troncons), ...r.ouvrages.map(o => o.i)]), libres = [...new Set(seg.filter((x, k) => !pris.has(k)).map(x => x.ref || 'Autre section'))];
    const n = r.coupe ? r.coupe.gares.length : 0;
    const peage = [
      ...(r.tickets || []).flatMap(t => t.billets).map(([de, vers, p1, p2]) => [de === vers ? nomPeage(vers) : `${nomPeage(de)} → ${nomPeage(vers)}`, p1 ? fmtEur(classe === 2 ? p2 : p1) : 'gratuit en semaine']),
      reste >= 0.5 && [`${libres.join(', ')} (estimé)`, `≈ ${Math.round(reste)} €`],
      ...r.ouvrages.map(o => [`${o.nom}${o.verifier ? ' (à vérifier)' : ''}`, o.inconnu ? 'billet en plus' : !o.gratuit ? fmtEur(o.prix) : o.bac ? 'gratuit' : o.vignette ? 'déjà achetée' : 'gratuit dans ce sens']),
      n > 0 && [`Gain ${n > 1 ? 'des sorties-rentrées' : 'de la sortie-rentrée'}, +${fmtT(ecartT(r.min - r.coupe.min, r.min))}`, fmtEur(r.coupe.gain), true],
      abo(r) > 0 && ['Abonnement, dès 20 passages par mois', '−30 %', true]];
    const arrets = (r.src || r).arrets || {};
    const groupe = (mot, valeur, l) => { const suite = l.filter(Boolean); return suite.length || valeur ? `<li><b>${mot}</b>${valeur && `<b>${valeur}</b>`}</li>${suite.map(([m, v, gris]) => `<li class="dt-s${gris ? ' dt-a' : ''}"><span>${esc(m)}</span><span>${esc(v)}</span></li>`).join('')}` : ''; };
    return `<ul class="dt">${mois ? groupe('Par trajet', `× ${jours} par mois`, []) : ''}${groupe('Carburant', `${dec(c.litres)} ${u} à ${prixLitre(s.prix)}/${u}`, effets(r, c))}${groupe('Péage', '', peage)}${groupe('Distance', km(r.km), [
      ...[['Autoroute', r.hwKm], ['Route', r.routeKm], ['Ville', r.villeKm]].filter(([, k]) => Math.round(k) >= 1).map(([t, k]) => [t, km(k)]),
      arrets.feux > 0 && ['Feux', `${arrets.feux}`], arrets.ronds > 0 && ['Ronds-points', `${arrets.ronds}`]])}</ul>`;
  };
  // L'escalier : une ligne par trajet montré, du plus rapide au plus lent, chacune comparée à la ligne juste au-dessus
  // (3.39.0 ; avant, des bulles entre les cartes, et la marche qui suivait une variante se comparait à la marche d'avant).
  // Dix lignes au plus, les autres dans « Voir N trajets de plus » (3.46.0) ; les pastilles et le trajet choisi y sont toujours.
  const rang = new Map(rows.map((x, j) => [x, j])), tenus = [rapide, best, ...recos, ...montres.filter(garde)].map(x => rang.get(x));
  const lignesVues = new Set(lignesListe(rows.map(x => ({ min: x.r.min, eur: x.c.eur * regle.ech })), montres.filter(x => !domMap.has(x.id)).map(x => rang.get(x)), tenus).map(j => rows[j]));
  const suite = montres.filter(x => voirDomines || lignesVues.has(x)).sort((a, b) => a.r.min - b.r.min || b.c.eur - a.c.eur);
  let html = suite.length > 1 ? '<li class="tr-note">Écart avec la ligne du dessus</li>' : '';
  suite.forEach((x, j) => { html += carte(x, suite[j - 1]); });
  // Les marches trop serrées et les variantes (trajets montrables mais pas dans l'escalier) : repliées. Les trajets écartés, eux,
  // ne sont que comptés dans le bilan et dessinés en gris sur le graphique.
  const replies = montres.length - lignesVues.size;
  const pli = replies ? `<li class="plus"><button type="button" id="vdom" aria-expanded="${voirDomines}"><svg class="pic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>${voirDomines ? (replies > 1 ? 'Masquer ces trajets' : 'Masquer ce trajet') : replies > 1 ? `Voir ${replies} trajets de plus` : 'Voir 1 trajet de plus'}</button></li>` : '';

  // Synthèse : en tête du panneau, le trajet choisi.
  // Les trouvailles de l'exploration se comptent sur l'escalier sans limite de temps (pluie de billets retirée en 2.10.0) ;
  // annoncées seulement dans l'avancement (« · 2 nouveaux ») : la ligne « Nouveau » de la synthèse est retirée en 3.2.1.
  let synth = '';
  const pb = parts(best.c, cents), eco = ecartE(rapide.c.eur, best.c.eur);
  // Une seule ligne sous le nom : prix, durée, heure du trafic (3.39.1). L'écart est déjà dans la pastille : il ne s'écrit que
  // pour un trajet choisi à la main.
  const ecart = best !== rapide ? best === recos[cran] ? '' : `<div class="ecart">${ecartTxt(eco, ecartT(t0, best.r.min))}</div>` : '';
  const mp = s.rembourse ? margePro(best.c, s.ik, refKm(rapide)) : null;   // déplacement pro : note de frais − coût réel
  // Mode pro : la note de frais comme un ticket (sur téléphone, en une seule ligne, intitulés courts : « IK », « Coût »). Le péage, remboursé, est hors du coût (pb.tot) : marge = IK − coût.
  // Son montant s'affiche en tampon sur le bord du ticket, à la place de « Péage remboursé » dans la légende (plus clair, et une ligne de moins).
  const remb = s.rembourse && best.c.toll >= 0.5;
  const ticket = mp ? `<div class="note-frais" role="group" aria-label="Note de frais">${remb ? `<span class="tampon">${motPeage(best.r, best.c)} <b>${prixE(best.c.toll)}</b> remboursé${motPeage(best.r, best.c) === 'Vignette' ? 'e' : ''}, hors coût</span>` : ''}<span><small><span class="long">Indemnités km</span><span class="court">IK</span></small><b>${mp.ik} €</b></span><i aria-hidden="true">−</i>`
    + `<span><small><span class="long">Coût du trajet</span><span class="court">Coût</span></small><b>${fmtE(best.c.eur)}</b></span><i aria-hidden="true">=</i>`
    + `<span class="m"><small>Marge</small><b>${mp.marge >= 0 ? '+' : '−'}${Math.abs(mp.marge)} €</b></span></div>` : '';
  // « Limiteur à 110 » : la consigne que Maps ne sait pas donner, à côté de « Recommandé », le 110 dans son panneau (3.46.1 ; avant, le panneau seul ici et une ligne sous Maps).
  // Prix, barre, Maps, puis le graphique sur téléphone (3.43.0) : partir ne demande pas de défiler, même pliant fermé.
  // Au tout début, la place du résultat, sans les chiffres (3.52.0).
  const h = halte(best.r), estLance = iLance >= 0 && best === rows[iLance], choisir2 = autreMieux && estLance;
  if (attente) synth += `<div class="dist"><span class="vide v-nom"></span></div>
<div class="ligne"><span class="prix vide">&nbsp;</span><span class="duree vide">&nbsp;</span></div><div class="vide v-barre"></div>
<div class="actions">${boutonEtapes(' disabled')}${boutonPlein(null, pleinAttendu(best.r, s))}<button type="button" class="maps" disabled>Maps</button></div>`;
  else synth += `<div class="dist">${estLance ? '<span class="pil pil-rec">Trajet lancé dans Maps</span>' : roles(best)}<span class="titre">${esc(base(best))}</span></div>${astuces(best.r)}
<div class="ligne"><span class="prix">${nbE(pb.tot)} €${unMois}${best.r.ouvrages.some(o => o.inconnu) ? '<small class="mois">+ bac</small>' : ''}</span><span class="duree">${fmtT(tempsDe(best.r))}</span>${mois ? '' : heureHtml(best.r)}${h.plein ? '' : bouchonsTxt(best.r)}${ecart}</div>${faitHtml(best.r, h.plein ? `<div class="trafic-h">${bouchonsTxt(best.r) ? `${bouchonsTxt(best.r).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()}${h.detour ? ',' : ' et'}` : 'dont'} ${h.plein} min de plein${h.detour ? ` et ${h.detour} min de détour` : ''}</div>` : '')}${autreTrajet(best)}${mois ? `<div class="trafic-h">${unTrajet(best.c)}</div>` : ''}${best.r.trafic?.arrivee != null ? `<div class="trafic-h">${departTxt(best.r.trafic)}</div>${plusTotTxt(best.r.src || best.r)}` : ''}
<button type="button" class="cout-b" id="detail" aria-expanded="${detailOuvert}">${depenses(best.c, rapide.c.eur, remb, motPeage(best.r, best.c))}${fleche}</button>${detailOuvert ? detailSur(best) : ''}${ticket}
<div class="actions">${boutonEtapes()}${boutonPlein(pleins, pleinAttendu(best.r, s), h.plein / pleinMin)}${volet ? '' : boutonMaps(best)}</div>${volet ? `${volet}<div class="actions">${deRetour && feuilleOuverte ? repriseHtml(false, true) : ''}${boutonMaps(best)}</div>` : ''}<div class="suit" data-suit="${best.r.id}" role="status">${suitHtml(best, rapide.r)}</div>`;
  // Un bac et ses horaires ; la vignette suisse, dès qu'un trajet en lice en demande une (3.67.2).
  if (!attente) synth += fixesTxt(best.r, rows) + fluxTxt(best.r);
  // La pastille choisie s'ouvre sur cette carte, comme un onglet (3.53.0) ; un trajet choisi à la main n'en a pas.
  synth = `<div class="cadre${best === recos[cran] ? ' lie' : ''}">${synth}</div><figure class="nuage" id="nuage"></figure>`;
  compte = trouves().length;
  // Avancement (recherche, exploration + Arrêter) au-dessus de la carte du résultat (demande des utilisateurs, 01/12/2026) ; le bilan en bas de liste.
  // Le graphique : sous le prix sur téléphone (3.35.0 ; du 9 au 22 décembre 2026, après l'escalier), sur la carte en écran large.
  // Bandeau du trajet quotidien (bêta) : sous 30 min (bouton « Un seul trajet » retiré en 3.29.0 : pas compris).
  // 3.30.0 : heure d'arrivée (avec une clé TomTom) et « Partir maintenant » (trajet unique, prix d'un trajet, trafic du moment).
  const hh = arrivee != null ? `${String(Math.floor(arrivee / 60)).padStart(2, '0')}:${String(arrivee % 60).padStart(2, '0')}` : '';
  // Choix segmenté (4.0 bêta) : seul le mode actif est en bleu. Sans clé TomTom, pas d'heure d'arrivée : « Chaque jour ».
  const gauche = cleTT ? `<span>Arriver à</span><input type="time" id="arrivee" value="${hh}">` : '<span>Chaque jour</span>';
  const quot = !court ? '' : `<li class="quot-li"><div class="quot-l"><span class="pil pil-beta">Bêta</span><span>${mois ? `Trajet quotidien · ${jours} aller${jours > 1 ? 's' : ''} par mois` : 'Trajet unique'}</span></div>`
    + `<div class="quot-seg" role="group" aria-label="Moment du trajet"><label class="qs${mois ? ' on' : ''}" data-q="mois">${gauche}</label>`
    + `<button type="button" class="qs${mois ? '' : ' on'}" data-q="maint" aria-pressed="${!mois}">${pour ? `Arriver ${quandTxt(pour)}` : depart ? `Départ ${quandTxt(depart)}` : 'Partir maintenant'}</button></div></li>`;
  // En route, un autre trajet fait gagner assez : le garder ou changer (3.109.0). Au-dessus de tout, seulement quand c'est sûr.
  // Leurs noms : ce qui les distingue l'un de l'autre, pas de tous les autres.
  const deux = choisir2 ? [best, autreMieux].map(x => x.r.src || x.r) : [];
  for (const o of deux) o.proches ??= villesProches(o.pts);
  const nomsDeux = choisir2 ? nomsTrajets(villesDistinctives(deux.map(o => o.proches)), deux.map((o, i) => classerRefs(Object.fromEntries(Object.entries(o.refsKm || {}).map(([ref, v]) => [ref, v - (deux[1 - i].refsKm?.[ref] || 0)])), 1))) : [];
  const seule = i => villesDe(deux[i]).find(v => plusProche(deux[1 - i].pts, 0, deux[1 - i].pts.length - 1, v.ps[0], 3)[0] > 3)?.nom;   // une ville traversée par lui seul
  const sorties = deux.map(o => feuilleRoute({ pts: o.pts, troncons: o.troncons }).flatMap(e => (e.sortie ? [e.sortie.n] : []))), sortieDe = i => sorties[i].find(n => !sorties[1 - i].includes(n));   // mêmes villes : la sortie change
  const ce = i => { const v = [0, 1].map(seule), n = [0, 1].map(sortieDe); return v[i] ? `par ${v[i]}` : !v[1 - i] && n[i] ? `sortie\u00a0${n[i]}` : nomsDeux[i]; };
  const face = (x, mot, action) => `<div class="face"><small>${mot}</small><b>${prixE(x.c.eur)}</b><span>${heureTxt(parti + x.r.min * 6e4)}, ${esc(ce(x === best ? 0 : 1))}</span>${action}</div>`;
  const duel = !choisir2 ? '' : `<li class="duel" role="group" aria-label="Un meilleur trajet existe">${face(best, 'Trajet lancé', '<button type="button" id="garder-l">Garder</button>')}${face(autreMieux, 'Autre trajet', boutonMaps(autreMieux).replace(/Maps<\/a>$/, 'Changer</a>').replace('Ouvrir dans Maps', 'Changer : ouvrir dans Maps'))}</li>`;
  const reprise = deRetour ? `<li class="suivi"${feuilleOuverte && suiviVu?.etat !== 'hors' ? ' hidden' : ''}>${repriseHtml(false)}</li>` : '';
  // Les pastilles, au-dessus et hors de la carte du trajet : on choisit, puis on lit le résultat (3.40.1, demande de l'auteur).
  const reprendre = garderVise();
  $('list').innerHTML = quot + reprise + duel + `<li class="crans-li">${etatResultat() === 'fini' && recos.every(x => x === rapide) ? '' : faceTxt(rapide, mois)}${pastilles(recos, rapide, best, minRapide)}</li><li class="synth">${synth}</li>` + html + pli + `<li class="bilan-li">${blocBilan()}</li>`;
  montrerIci();
  // Écran étroit : dès qu'une étape passe à la ligne, le mot « direction » disparaît partout, le panneau suffit (choix de l'auteur, 3.108.0).
  serrer($('list'));
  if (!enCours()) couleurs();   // les couleurs des panneaux, prêtes avant l'appui sur « Maps » (donneesFeuille)
  majAvancement(false);
  nuage(rows, k, nom); majMethode(); reprendre();
  if (etapeVue !== null && !$('list').querySelector('[data-etape]')) toutLeTrajet();   // plus de feuille à l'écran
  recaler(lu);
  draw();
  render.duree = performance.now() - render.vu;
  majTrafic();   // sans clé, vérifie seulement le lien Maps ; sans effet pendant la recherche, ou si le recalcul tourne déjà
}

// ---------- Paliers, pastilles, détail du coût ----------
// « Méthode de calcul » : le seuil d'économie (barre segmentée, comme le détour acceptable) et sa valeur dans le schéma.
const seuilTxt = v => (v < 1 ? `${v * 60}\u00a0s` : `${v}\u00a0min`), regleMois = () => `${3 / SEUIL_QUOTIDIEN}\u00a0€/mois pour 3\u00a0min`;   // le même seuil, dit comme l'auteur l'a choisi
function majSeuil() {
  const txt = seuilTxt, segs = SEUILS.map(v => `<button type="button" data-s="${v}" aria-pressed="${v === seuil}">${txt(v)}</button>`).join('');
  $('seuil').innerHTML = segs;
  $('plein-min').innerHTML = PLEIN_MINS.map(v => `<button type="button" data-m="${v}" aria-pressed="${v === pleinMin}">${v} min</button>`).join('');
  $('pres').innerHTML = PRES.map(v => `<button type="button" data-p="${v}" aria-pressed="${v === pres}">${v ? `${v} €` : 'Non'}</button>`).join('');
  for (const e of document.querySelectorAll('.seuil-n')) e.textContent = txt(seuil);
}

// Où en est le résultat : rien de chiffré avant MONTANTS_PC % (pastilles 3.51.0, résultat principal 3.52.0), des montants
// provisoires, puis les définitifs. MONTANTS_PC est le seul réglage : les pastilles et le résultat principal le suivent.
const MONTANTS_PC = 20;
const etatResultat = () => (!enCours() ? 'fini' : rech.etat === 'encours' && (course ? course.pc : 0) < MONTANTS_PC ? 'noms' : 'provisoire');

/** Le détour accepté : quatre pastilles en tête des résultats (3.38.0 ; avant, dans les réglages), chacune avec ce qu'elle rapporte
 *  sur la recherche en cours, face au plus rapide. `recos` : le recommandé de chaque cran ; `vu` : le trajet affiché (choisi
 *  à la main, aucune pastille n'est active). Des crans voisins qui donnent le même trajet n'en font qu'une, large comme eux
 *  tous : « Pressé (idem Équilibré et Économe) » (3.40.0). Max, seulement s'il fait gagner 5 € de plus qu'Économe
 *  (3.142.0, replierMax), et une fois la recherche finie, sauf si on l'avait choisi. La toucher garde le cran en cours s'il en fait partie, sinon celui par défaut.
 *  Tant que ça cherche, les quatre restent séparées : fusionnées, elles passaient pour un résultat définitif (3.50.0). Au tout
 *  début, leurs noms seuls : les premiers montants bougent trop (3.51.0). */
const pastilles = (recos, rapide, vu, minRapide) => {
  const groupes = [], etat = etatResultat(), prov = etat !== 'fini';
  const cache = recos[3] === recos[2], ici = cran === 3 && cache ? 2 : cran;   // Max caché : trois pastilles (3.142.0)
  recos.slice(0, cache ? 3 : 4).forEach((x, i) => { if (!prov && i && x === recos[i - 1]) groupes.at(-1).push(i); else groupes.push([i]); });
  return `<div class="crans${cache ? ' trois' : ''}" id="crans" data-etat="${etat}" role="group" aria-label="${prov ? 'Provisoire. ' : ''}Détour accepté : gain${mois ? ' par mois' : ''} et temps en plus sur le trajet le plus rapide">${groupes.map(g => {
    const x = recos[g[0]], c = [ici, CRAN_DEF].find(i => g.includes(i)) ?? g[0], n = g.length;
    // Sans détour utile : « Rien sous 30 min » si le suivant est plus loin, « Aucun détour rentable » s'il est là, mais rapporte trop peu (3.67.1).
    const sous = detourAuto(minRapide, g.at(-1)), apres = recos[g.at(-1) + 1], rien = apres && ecartT(rapide.r.min, apres.r.min) > sous ? `Rien sous ${fmtT(sous)}` : 'Aucun détour rentable';
    const trait = g.map((i, j) => `var(--cran-${i}) ${j / n * 100}% ${(j + 1) / n * 100}%`).join(',');
    return `<button type="button" data-c="${c}"${g.includes(cache ? 2 : 3) ? ' data-max' : ''} style="--trait:${trait};--teinte:var(--cran-${g[0]});grid-column:span ${n}" aria-pressed="${g.includes(ici) && x === vu}"><span>${CRANS[g[0]]}${n > 1 ? ` <i>(idem ${g.slice(1).map(i => CRANS[i]).join(', ').replace(/, ([^,]*)$/, ' et $1')})</i>` : ''}</span>${etat === 'noms' ? '<b class="vide">&nbsp;</b><small class="vide">&nbsp;</small>' : x === rapide ? `<b class="mot">Le plus rapide</b>${n > 1 ? `<small>${rien}</small>` : ''}` : `<b>−${prixE(ecartE(rapide.c.eur, x.c.eur))}${mois ? '<small class="mois">/mois</small>' : ''}</b><small>+${fmtT(ecartT(rapide.r.min, x.r.min))}</small>`}</button>`;
  }).join('')}</div>`;
};

/** Au-dessus des pastilles (3.154.0) : tant que ça cherche, que le résultat sert déjà ; ensuite, à quoi les gains se comparent. */
const faceTxt = (rapide, mois) => `<p class="reper">${etatResultat() === 'noms' ? 'Premiers trajets en cours' : etatResultat() !== 'fini' ? 'Déjà utilisable, le calcul s\'affine' : `Face au plus rapide : ${prixE(rapide.c.eur)}${mois ? ' par mois' : ''}, ${fmtT(tempsDe(rapide.r))}`}</p>`;

/** Où part l'argent : une seule barre, le poste et son montant dans chaque bloc (3.40.0). Sa longueur entière est le prix du plus
 *  rapide, le bloc vert ce qui est économisé. Chaque bloc garde la place de son texte (BLOC_MIN), même pour un péage de 4 € : écrit à
 *  côté, dans le vide, on croyait que le vide était le péage (3.41.0). */
const BLOC_MIN = 44;   // px, comme .depenses b dans styles.css, où un prix plus large élargit son bloc (3.121.1 : « −2,03 € » débordait)
/** Le mot du bloc jaune : « Bac » ou « Vignette » quand c'est l'essentiel de ce qu'on y paie (3.67.2). */
function motPeage(r, c) {
  const f = r.ouvrages.filter(o => o.fixe).sort((a, b) => b.prix - a.prix)[0];
  return !f || f.prix * 2 < c.toll ? 'Péage' : f.vignette ? 'Vignette' : 'Bac';
}
/** Péages sans barrière du trajet (3.150.0, demande de l'auteur) : à payer soi-même, où, et un rappel pour l'agenda. Rien avec un badge. */
const AKEY = 'rr-badge', fluxDe = new WeakMap(), APPLE = /iPhone|iPad|Macintosh/.test(navigator.userAgent);
const peagesLibres = r => { const o = r.src || r; if (!fluxDe.has(o.pts)) fluxDe.set(o.pts, fluxLibre(o)); return fluxDe.get(o.pts); };
let fluxVu = null;   // le trajet de l'alerte affichée
function fluxTxt(r) {
  fluxVu = r;
  if (store.get(AKEY)) return '';
  return peagesLibres(r).map((f, k) => `<div class="note110 flux">${PORTIQUE(24)}<span><b>${f.autoroutes.join(', ')} sans barrière</b><br>À payer en ligne sous 72\u00a0h</span><div class="flux-b"><a href="${f.url}" target="_blank" rel="noopener">Payer</a>`
    + `${mois ? '' : `<button type="button" data-rappel="${k}">Rappel agenda</button>`}<button type="button" data-badge>J'ai un badge</button></div></div>`).join('');
}
/** Le rappel, à l'heure où l'on passe sous le premier portique. Google Agenda s'ouvre prêt à enregistrer ; chez Apple, un fichier pour Calendrier. */
function rappelerPeage(r, k) {
  const f = peagesLibres(r)[k], x = rappelPeage(f, departDe(r) + minutesA(r)(f.i) * 6e4);
  if (!APPLE) { window.open(lienAgenda(x), '_blank', 'noopener'); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics(x)], { type: 'text/calendar' })); a.download = 'peage.ics'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
}
// Le trajet lancé dans Maps laisse ses péages à payer, et l'accueil le redit jusqu'à la fin des 72 h (3.151.0, demande de l'auteur).
const PEKEY = 'rr-peages-dus';
function noterPeages(r) {
  if (mois || store.get(AKEY)) return;
  const a = departDe(r), min = minutesA(r);
  store.set(PEKEY, noterDus(store.get(PEKEY), peagesLibres(r).map(f => ({ ...f, passage: Math.round(a + min(f.i) * 6e4) }))));
}
function majDus() {
  const l = store.get(AKEY) ? [] : aPayer(store.get(PEKEY));
  $('dus').hidden = !l.length;
  $('dus').innerHTML = l.map(f => `<div class="note110 flux">${PORTIQUE(24)}<span><b>Péage ${f.autoroutes.join(', ')} à payer</b><br>Avant ${nomJour(new Date(f.fin))}, ${heureTxt(f.fin)}</span><div class="flux-b"><a href="${f.url}" target="_blank" rel="noopener">Payer</a><button type="button" data-regle="${esc(f.soc)}">C'est fait</button></div></div>`).join('');
}
$('dus').addEventListener('click', e => { const b = e.target.closest('[data-regle]'); if (b) { store.set(PEKEY, regler(store.get(PEKEY), b.dataset.regle)); majDus(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) majDus(); });
const poserBadge = oui => { store.set(AKEY, oui); $('badge').checked = oui; majDus(); render(); };
$('badge').checked = !!store.get(AKEY);
$('badge').addEventListener('change', () => poserBadge($('badge').checked));
/** Ce que le trajet demande en plus de la route (3.67.2) : un bac et ses horaires, avec de quoi l'éviter ; la vignette suisse, dès qu'un
 *  trajet en lice en demande une. */
function fixesTxt(r, rows) {
  const l = trouves(), note = (pic, txt, id, on, mot) => `<div class="note110">${pic}<span>${txt}</span>${mot ? `<button type="button" id="${id}" aria-pressed="${on}">${mot}</button>` : ''}</div>`;
  const evitable = avecBac() && !l.every(x => x.bacKm > 0) ? 'Éviter' : '', bacs = r.ouvrages.filter(o => o.bac);
  const deja = mois || vignetteAJour(), par = r.ouvrages.some(o => o.vignette), bac = bacs.map(o => `${esc(o.nom)}${o.inconnu ? ' : <b>billet en plus</b>' : o.gratuit ? ', gratuit' : `, <b>${o.prix}\u00a0€</b> ${pro ? 'remboursés' : 'comptés'}`}`).join('<br>');
  return (bacs.length ? note(BATEAU(22), `${bac}<br>Horaires à vérifier`, 'sansbac', false, evitable) : sansBac ? note(BATEAU(22), 'Trajets sans bac', 'sansbac', true, 'Éviter') : '')
    + (rows.some(x => x.r.ouvrages.some(o => o.vignette)) ? note(ETIQUETTE(22), `${par ? 'Vignette suisse' : 'Par la Suisse, vignette'}${deja ? ' non comptée' : par ? `, <b>${VIGNETTE}\u00a0€</b> ${pro ? 'remboursés' : 'comptés'}` : ` à <b>${VIGNETTE}\u00a0€</b>`}`, 'suisse', deja, mois ? '' : 'Déjà achetée') : '');
}
$('list').addEventListener('click', e => {
  const b = e.target.closest('#suisse, #sansbac'); if (!b) return;
  if (b.id === 'sansbac') sansBac = !sansBac;
  else {
    const d = depart || new Date();
    vignetteFin = vignetteAJour() ? 0 : +new Date(d.getFullYear() + (d.getMonth() ? 1 : 0), 1, 1);
    store.set(VKEY, vignetteFin);
  }
  choixMain = -1; limiteAuto = true; render();
  // Les trajets qui entrent dans le classement ont droit aux vrais péages, eux aussi.
  if (!enCours()) { const lieux = ends; (async () => { for (const f of FINITIONS) await f(() => ends === lieux, () => {}); })(); }
});
// ---------- Graphique ----------
function depenses(c, ref, remb, motP = 'Péage') {
  const W = (depenses.l || 360) - (ecranLarge() ? 32 : 24) - 24;   // moins le cadre et la flèche (styles.css .cadre, .cout-b)
  const p = parts(c, cents), eco = Math.max(0, ecartE(ref, p.tot)), px = v => v / Math.max(1, p.tot + eco) * (W - 6);
  const tient = (texte, place) => largeurEtiquette(texte, 13) - 14 <= place;
  const bloc = (k, mot, v) => (v < UN() ? '' : `<span class="b-${k}" style="flex:${v * 100}">${tient(mot, Math.max(px(v), BLOC_MIN)) ? `<i>${mot}</i>` : ''}<b>${prixE(v)}</b></span>`);
  // L'économie, dans son bloc vert (3.46.0) ; plus étroit, « Pas de péage, −28 € » (3.50.0) ; trop étroit pour un mot, « −8 € », comme dans la pastille.
  const mot = [...(p.peage < UN() && !remb ? ['Économie, pas de péage', 'Pas de péage'] : []), 'Économie'].find(x => tient(x, px(eco)));
  const gain = mot ? `<i>${mot}</i><b>${mot === 'Pas de péage' ? '−' : ''}${prixE(eco)}</b>` : `<b>−${prixE(eco)}</b>`;   // sa place est gardée, comme aux autres (3.62.3 : « −17 € » laissait un bloc vide)
  return `<div class="depenses" role="img" aria-label="Carburant ${prixE(p.conso)}, usure ${prixE(p.usure)}, ${p.peage >= UN() ? `${motP.toLowerCase()} ${prixE(p.peage)}` : 'pas de péage'}${eco >= UN() ? `, ${prixE(eco)} économisés sur le plus rapide` : ''}">`
    + bloc('conso', 'Carburant', p.conso) + bloc('usure', 'Usure', p.usure) + bloc('peage', motP, p.peage)
    + (eco >= UN() ? `<span class="b-eco" style="flex:${eco * 100}">${gain}</span>` : '') + '</div>';
}

// Le graphique, toujours visible : sur téléphone sous le prix, en écran large en vignette sur la carte, réductible en
// pilule. Chaque trajet selon son temps en plus (→) et son prix (↑), l'escalier avec ses prix, les zones des quatre pastilles
// et, depuis chaque marche, la ligne du seuil. Toucher un point choisit le trajet (3.35.0 : il remplace les pilules de
// « Détour acceptable »). Dessiné à la taille de sa place (texte à taille fixe), redessiné au redimensionnement.
let nuageArgs = null;
let dejaVus = new Set();   // points déjà dessinés : les nouvelles pistes apparaissent une à une pendant la recherche
let grisVus = new Map();   // trajet → heure de son premier point gris : en bleu la première seconde (3.143.0, l'auteur : rendre visible le travail de l'appli)
const NEUVE_MS = 1200;
/** `n` : le seuil ; `reco` : identifiant du recommandé ; `zone` : la pastille choisie, -1 pour un trajet choisi à la main. */
function svgNuage(rows, k, nom, W, H, { n = seuilVu, reco = recoId, zone = limiteAuto ? cranVu() : -1 } = {}) {
  const G = 38, HT = 16, B = 26;   // marges (gauche, haut, bas)
  const rapide = rows[k.rapide], t0 = rapide.r.min, p0 = rapide.c.eur;
  const montres = [...k.escalier, ...k.variantes], choix = rows[k.choix], gris = k.gris || [], seul = k.escalier.length === 1;
  const xmax = Math.max(10, ...(k.tout ? [...montres, ...k.masques] : montres).map(j => rows[j].r.min - t0), ...k.zones.filter(Number.isFinite), ...(seul ? gris.map(g => Math.min(g.m, t0)) : [])) * 1.08;
  // Toutes les pistes y sont : celles qui dépassent le cadre se serrent dans une bande à droite, sans quadrillage, qui finit à la plus longue.
  const loin = Math.max(0, ...gris.map(g => g.m)), bande = loin > xmax ? 34 : 0, D = 14 + bande;
  const ys = montres.map(j => rows[j].c.eur), etendue = p0 - Math.min(...ys);
  // Au-dessus du plus rapide, les points gris n'écrasent pas les marches : un tiers de la hauteur au plus, puis la marge du haut. Sans marche, ils prennent la place.
  const ymin = Math.min(...ys) - Math.max(etendue * 0.3, 2), noms0 = 38 / (H - HT - B);   // en bas, la place des étiquettes ; en haut, celle du nom des zones et du prix du plus rapide
  const cher = Math.max(p0, ...gris.map(g => g.e)), marge = Math.max(etendue * 0.18, 2, noms0 / (1 - noms0) * (p0 - ymin)), plafond = seul ? p0 : etendue / 2;
  const ymax = p0 + Math.max(marge, Math.min(plafond, (cher - p0) * 1.08));
  const X = m => G + m / xmax * (W - G - D), Y = e => HT + (ymax - e) / (ymax - ymin) * (H - HT - B);
  const pas = (e, choix, n) => choix.find(v => e / v <= n) || choix.at(-1);
  const px = pas(xmax, [5, 10, 15, 30, 60, 120, 240], Math.max(3, Math.floor(W / 110)));
  const py = pas(ymax - ymin, [1, 2, 5, 10, 20, 50, 100], Math.max(3, Math.floor(H / 60)));
  const fx = v => (v ? `+${fmtT(v).replace(' h 00', ' h')}` : '0');
  let svg = '';
  // Les zones des quatre pastilles, toujours toutes là (3.106.0, demande de l'auteur ; avant, la choisie seule) : un voile de la couleur de chacune,
  // un trait plein en haut, comme sur la pastille. La choisie ressort. Deux pastilles au même détour n'en font qu'une.
  const zones = [];
  k.zones.forEach((z, i) => { const de = zones.at(-1)?.a ?? 0, a = Math.min(z, xmax); if (a > de) zones.push({ de, a, crans: [i] }); else zones.at(-1)?.crans.push(i); });
  let noms = '';   // écrits par-dessus les points gris
  for (const { de, a, crans } of zones) {
    const x = X(de), w = X(a) - x, on = crans.includes(zone) ? ' on' : '', c = on ? zone : crans[0], g = `<g class="n-zone${on}" style="--z:var(--cran-${c})">`;
    svg += `${g}<rect${c === 3 ? ' class="n-zm"' : ''} x="${x}" y="${HT}" width="${w}" height="${H - HT - B}"/></g>`;
    noms += `${g}<rect class="n-zt" x="${x + 1}" y="${HT - 4}" width="${Math.max(1, w - 2)}" height="4" rx="2"/>${w > CRANS[c].length * 6.2 + 4 ? `<text x="${x + w / 2}" y="${HT + 14}" text-anchor="middle">${CRANS[c]}</text>` : ''}</g>`;
  }
  for (let v = 0; v <= xmax; v += px) svg += `<line class="n-grille" x1="${X(v)}" x2="${X(v)}" y1="${HT}" y2="${H - B}"/><text class="n-axe" x="${X(v)}" y="${H - B + 16}" text-anchor="${v ? 'middle' : 'start'}">${fx(v)}</text>`;
  for (let v = Math.ceil(ymin / py) * py; v <= ymax; v += py) svg += `<line class="n-grille" x1="${G}" x2="${W - D}" y1="${Y(v)}" y2="${Y(v)}"/><text class="n-axe" x="${G - 5}" y="${Y(v) + 4}" text-anchor="end">${v} €</text>`;
  const der = Math.floor(xmax / px) * px;
  if (bande && X(der) + fx(der).length * 3.3 + 8 < W - fx(loin).length * 6.6) svg += `<text class="n-axe" x="${W - 2}" y="${H - B + 16}" text-anchor="end">${fx(loin)}</text>`;
  // Ligne du seuil depuis chaque marche : 1 € de moins toutes les `n` min. La marche suivante passe dessous (elle
  // rapporte assez ; un trait fin montre l'écart) ; la ligne de la dernière marche va jusqu'au bord.
  const marches = k.escalier.map(j => rows[j]), fins = [];
  // La courbe passe par tous les trajets que rien ne bat, pas seulement les marches (3.54.0, remarque de l'auteur : des ronds
  // creux passaient dessous, et semblaient meilleurs qu'elle).
  const courbe = k.ligne.map(j => ({ m: rows[j].r.min - t0, e: rows[j].c.eur })).filter(p => p.m <= xmax && p.e >= ymin).map(p => ({ x: X(p.m), y: Y(p.e) }));
  {
    marches.forEach((a, i) => {
      const m0 = a.r.min - t0, b = marches[i + 1];
      const m1 = b ? b.r.min - t0 : Math.min(xmax, m0 + (a.c.eur - ymin) * n), e1 = a.c.eur - (m1 - m0) / n;
      fins.push([X(m0), Y(a.c.eur), X(m1), Y(e1)]); if (b) fins.push([X(m1), Y(e1), X(m1), Y(b.c.eur)]);
      if (m1 > m0) svg += `<line class="n-seuil" x1="${X(m0)}" y1="${Y(a.c.eur)}" x2="${X(m1)}" y2="${Y(e1)}"/>`;
      if (b && Y(b.c.eur) - Y(e1) > 2) svg += `<line class="n-ecart" x1="${X(m1)}" y1="${Y(e1)}" x2="${X(m1)}" y2="${Y(b.c.eur)}"/>`;
    });
    svg += `<polyline class="n-esc" points="${courbe.map(p => `${p.x},${p.y}`).join(' ')}"/>`;
  }
  const point = (j, cls, r) => {
    const x = rows[j], m = x.r.min - t0;
    if (m > xmax || x.c.eur > ymax || x.c.eur < ymin) return '';
    const cx = X(m).toFixed(1), cy = Y(x.c.eur).toFixed(1), titre = `<title>${esc(`${nom(x)} · ${prixE(x.c.eur)} · ${fmtT(x.r.min)}`)}</title>`;
    const neuf = !dejaVus.has(x.id) ? ` n-neuf" style="animation-delay:${j * 37 % 400}ms` : '';
    dejaVus.add(x.id); if (!grisVus.has(x.r)) grisVus.set(x.r, -NEUVE_MS);
    return cls === 'n-ecarte' ? `<circle class="${cls}${neuf}" cx="${cx}" cy="${cy}" r="${r}">${titre}</circle>`
      : `<g class="n-pt" data-n="${x.id}" role="button" tabindex="0" aria-pressed="${x === choix}" aria-label="${esc(`${nom(x)} · ${prixE(x.c.eur)} · ${fmtT(x.r.min)}`)}">${titre}<circle class="n-cible" cx="${cx}" cy="${cy}" r="12"/><circle class="${cls}${neuf}" cx="${cx}" cy="${cy}" r="${r}"/></g>`;
  };
  const choisi = j => j === k.choix;
  svg += `<circle class="n-onde" cx="${X(rows[k.choix].r.min - t0).toFixed(1)}" cy="${Y(rows[k.choix].c.eur).toFixed(1)}" r="8"/>`;   // tant que ça cherche
  // Un seul tracé pour tous (des traits de longueur nulle, à bouts ronds) : 700 pistes ne pèsent rien.
  const Xg = m => (m <= xmax ? X(m) : W - D + 6 + (m - xmax) / (loin - xmax) * bande), Yg = e => (e <= ymax ? Math.min(Y(e), H - B - 4) : HT - (e - ymax) / (cher - ymax) * (HT - 4));
  const trait = l => l.map(g => `M${Xg(g.m).toFixed(1)} ${Yg(g.e).toFixed(1)}h0`).join(''), t = performance.now(), lots = new Map();   // un lot par affichage : son âge cale l'animation, reprise à chaque dessin
  for (const g of gris) { const t0 = grisVus.get(g.r) ?? t; grisVus.set(g.r, t0); if (t - t0 < NEUVE_MS) lots.set(t0, [...(lots.get(t0) || []), g]); }
  if (gris.length) svg += `<path class="n-gris" d="${trait(gris)}"/>${[...lots].map(([t0, l]) => `<path class="n-gris n-neuves" style="animation-delay:${Math.round(t0 - t)}ms" d="${trait(l)}"/>`).join('')}`;
  svg += k.masques.map(j => point(j, 'n-ecarte', 2.5)).join('') + noms;
  svg += k.variantes.filter(j => !choisi(j)).map(j => point(j, 'n-var', 4.5)).join('');
  svg += k.escalier.filter(j => !choisi(j)).map(j => point(j, 'n-marche', 5.5)).join('');
  svg += point(k.choix, 'n-choix', 8);
  // Les prix, du plus important au moins important : le choix, le recommandé, les deux bouts, les quatre détours, puis les
  // autres marches. Celui qui toucherait un autre prix, un point ou la courbe est omis (3.38.2, voir placerPrix).
  const ici = j => ({ x: X(rows[j].r.min - t0), y: Y(rows[j].c.eur), r: choisi(j) ? 8 : 5.5 });
  const prix = [...new Set([k.choix, k.escalier.find(j => rows[j].id === reco), k.escalier[0], k.escalier.at(-1), ...(k.crans || []), ...k.escalier])]
    .filter(j => j !== undefined).map(j => {
      const gros = choisi(j), l1 = prixE(rows[j].c.eur), l2 = rows[j].id === reco ? 'Recommandé' : '';
      return { ...ici(j), gros, l1, l2, w: Math.max(l1.length * (gros ? 9.4 : 8), l2.length * 8), h: l2 ? 30 : 15, force: gros };
    });
  placerPrix(prix, { points: montres.map(ici), traits: courbe.slice(1).map((b, i) => [courbe[i].x, courbe[i].y, b.x, b.y]), fins, cadre: [G, HT + 17, W, H - B] }).forEach((p, i) => {
    if (!p) return;
    const { gros, l1, l2, w } = prix[i], tx = (p.x + { start: 0, middle: w / 2, end: w }[p.ancre]).toFixed(1);
    svg += `<text class="n-prix${gros ? ' n-gros' : ''}" x="${tx}" y="${(p.y + 13).toFixed(1)}" text-anchor="${p.ancre}">${l1}${l2 ? `<tspan class="n-reco" x="${tx}" dy="15">${l2}</tspan>` : ''}</text>`;
  });
  const q = (n, un, plusieurs) => `${n} ${n > 1 ? plusieurs : un}`;
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="group" aria-label="Trajets selon le temps en plus et le prix : ${q(k.escalier.length, 'trajet rentable', 'trajets rentables')}, ${q(k.variantes.length, 'autre trajet', 'autres trajets')}, ${q(k.masques.length + gris.length, 'écarté', 'écartés')}">${svg}</svg>`;
}
const legende = k => legendeNuage(k.escalier.length, k.variantes.length, trouves().length).map(([c, mot]) => `<li><i class="n-l-${c}"></i>${mot}</li>`).join('');
/** Le nombre de trajets comparés, en titre du graphique : il monte pendant la recherche (3.143.0), et la légende avec lui, sans attendre le prochain dessin (3.143.1). */
function titrerNuage() {
  const mot = compteTxt(trouves().length); if (!mot) return;
  for (const e of [$('v-ouvrir').querySelector('span'), document.querySelector('.n-tit')]) if (e && e.textContent !== mot) e.textContent = mot;
  $('v-ouvrir').setAttribute('aria-label', `Graphique : ${mot}`);
  const l = nuageArgs && document.querySelector('.n-leg'), h = l && legende(nuageArgs[1]); if (l && l.innerHTML !== h) l.innerHTML = h;
}
function nuage(rows, k, nom) {
  nuageArgs = [rows, k, nom]; titrerNuage();
  const large = ecranLarge(), v = $('vignette'), cible = large ? $('v-graph') : $('nuage'), autre = large ? $('nuage') : $('v-graph');
  if (autre) autre.innerHTML = '';   // un seul graphique à la fois (points touchables)
  v.hidden = !large;
  v.classList.toggle('reduite', !vignetteOuverte); v.classList.toggle('grande', vignetteOuverte && vignetteGrande);
  $('v-taille').setAttribute('aria-pressed', vignetteGrande);
  $('v-taille').setAttribute('aria-label', vignetteGrande ? 'Réduire le graphique' : 'Agrandir le graphique');
  $('v-ouvrir').setAttribute('aria-expanded', vignetteOuverte);
  if (!cible || (large && !vignetteOuverte)) { if (cible) cible.innerHTML = ''; return; }
  const W = Math.max(260, Math.round(cible.clientWidth || 340));
  // Agrandi, il prend toute la largeur à droite du panneau ; en hauteur, il laisse 230 px à la carte, recadrée au-dessus.
  const H = Math.round(large ? vignetteGrande ? Math.max(210, Math.min(W * 0.75, innerHeight - 350)) : Math.min(Math.max(W * 0.56, 160), 210)
    : Math.max(240, Math.min(W * 1.1, innerHeight * 0.6 - 140)));   // téléphone : toujours grand, il tient sous la carte (3.44.0)
  cible.innerHTML = (large ? '' : `<figcaption class="n-tit">${compteTxt(trouves().length)}</figcaption>`) + svgNuage(rows, k, nom, W, H)
    + `<ul class="n-leg">${legende(k)}</ul>`;
}
// « Méthode de calcul » (3.106.0, idée de l'auteur) : un terrain de jeu. Le résultat et le graphique en haut, les réglages dessous, sur la
// dernière recherche ; sans recherche, un exemple.
const EXEMPLE = [[180, 74], [196, 61], [228, 44], [214, 58], [270, 41], [189, 73], [205, 66], [219, 63], [236, 52], [242, 47], [252, 55], [201, 70], [231, 60], [262, 49], [247, 64]];
// Les limites de détour, tirées de la règle elle-même (cost.js TRANCHES) : une ligne par durée du plus rapide, une colonne par
// pastille. `min` : durée du plus rapide de la recherche en cours, sa ligne est surlignée et dit la limite exacte (3.59.0).
function tableauDetour(min) {
  const t = m => (m < 60 ? `${m}\u00a0min` : m % 60 ? fmtT(m) : `${m / 60}\u00a0h`);   // le nombre et son unité ne se séparent pas
  const plage = (a, b) => (a === b ? t(a) : `${(a < 60) === (b < 60) ? parseInt(t(a)) : t(a)} à ${t(b)}`);   // « 1 à 2 h », « 30 min à 1 h »
  // Deux modes, deux seuils (3.93.0, demande de l'auteur) : au quotidien, des euros par mois ; sinon, des euros par trajet. Sous 30 min, les deux
  // existent (« Partir maintenant ») : la ligne surlignée est celle du mode en cours.
  const lignes = (l, duMode) => l.map(({ de, a, max }) => {
    const ici = duMode && min != null && min >= de && min < a, nom = !de ? `sous ${t(a)}` : a === Infinity ? `${t(de)} et plus` : plage(de, a);
    return `<tr${ici ? ' class="courante"' : ''}><th scope="row">${nom}${ici ? '<small>ce trajet</small>' : ''}</th>${max.map(([x, y], c) => `<td${ici && c === cran ? ' class="choisi"' : ''}>+${ici ? t(detourAuto(min, c)) : plage(x, y)}</td>`).join('')}</tr>`;
  }).join('');
  const mode = (nom, regle) => `<tr class="mode"><th colspan="4" scope="rowgroup"><b>${nom}</b> ${regle}</th></tr>`, l = lignesDetour();
  $('detours').innerHTML = `<thead><tr><th scope="col">Le plus rapide</th>${[0, 1, 2].map(c => `<th scope="col" style="--trait:var(--cran-${c})">${CRANS[c]}</th>`).join('')}</tr></thead>`
    + `<tbody>${mode('Trajet quotidien', `${regleMois()} de plus, 2\u00a0€/mois au moins`)}${lignes(l.filter(x => x.a <= QUOTIDIEN_MAX), mois)}</tbody>`
    + `<tbody>${mode('Trajet unique', `1\u00a0€ pour ${seuilTxt(seuil)} de plus, 2\u00a0€ au moins (0,50\u00a0€ sous 1\u00a0h)`)}${lignes(l, !mois)}</tbody>`;
}
function exemple() {
  const rows = EXEMPLE.map(([min, eur], id) => ({ id, r: { min }, c: { eur, fuel: eur * 0.38, wear: eur * 0.32, toll: eur * 0.3 } })), t = EXEMPLE[0][0];
  const items = rows.map(x => ({ min: x.r.min, eur: x.c.eur, attente: 0, petites: 0 })), parCran = replierMax(classerCrans(items, t, seuil, undefined, 0), items), k = parCran[cran];
  return [rows, Object.assign(k, { minRapide: t, crans: parCran.map(x => x.choix), zones: zonesDetour(parCran, t, j => rows[j].r.min - t) }), () => 'Exemple'];
}
// ---------- Fenêtre des réglages : exemple, essai, méthode ----------
// Les réglages qui changent les propositions, tels qu'à l'ouverture ou au dernier « Garder ». « Annuler » y revient, fermer aussi (3.107.0) ; le
// résultat dit ce qu'il était avant.
let essai = { r: null, cle: '', avant: null };
const reglages = () => ({ seuil, pres, pleinMin, jours, pro, prices: { ...prices }, a110: $('a110').checked, coupe: $('coupe').checked, champs: PROF_KEYS.map(k => $(k).value) });
const enEssai = () => essai.r !== null && JSON.stringify(reglages()) !== essai.cle;
const reperer = () => { const r = reglages(); essai = { r, cle: JSON.stringify(r), avant: null }; };
function annulerEssai() {
  const r = essai.r;
  ({ seuil, pres, pleinMin, jours, pro } = r); prices = { ...r.prices }; $('jours').value = jours;
  $('a110').checked = r.a110; $('coupe').checked = r.coupe; PROF_KEYS.forEach((k, i) => { $(k).value = r.champs[i]; });
  render();
}
$('calcul').addEventListener('toggle', () => {
  if ($('calcul').open) { reperer(); majMethode(); return; }
  if (enEssai()) annulerEssai(); else save();   // la pastille choisie pendant un essai, elle, se retient
  essai.r = null; $('m-barre').hidden = true;
});
$('m-annuler').addEventListener('click', annulerEssai);
$('m-garder').addEventListener('click', () => { reperer(); save(); majMethode(); });
// Les chiffres du véhicule, d'un toucher : `pas`, les bornes, la valeur lue, et le champ d'origine, qui fait tout le reste.
const saisir = (id, v, type = 'input') => { $(id).value = v; $(id).dispatchEvent(new Event(type, { bubbles: true })); };
const PAS = {
  prix: { pas: () => (actif().carbu === ELEC ? 0.02 : 0.05), min: 0.05, max: 5, lire: () => prixPour(actif().carbu), dire: v => `${prixLitre(v)}/${unite(actif().carbu)}`, sous: () => actif().carbu, poser: v => { prices[actif().carbu] = v; render(); } },
  cmoy: { pas: () => 0.5, min: 1, max: 40, lire: () => consoMoyenne(settings()), dire: v => `${nb1(v)} ${unite(actif().carbu)}/100`, sous: () => actif().nom, poser: v => saisir('cmoy', v) },
  usure: { pas: () => 0.5, min: 0, max: 50, lire: () => versChamp('usure', settings().usure), dire: v => `${nb1(v)} €/100`, sous: () => 'pneus, freins, décote', poser: v => saisir('usure', v) },
  jours: { pas: () => 1, min: 1, max: 31, lire: () => jours, dire: v => `${v} j`, sous: () => 'de travail', poser: v => saisir('jours', v, 'change') }
};
$('m-plus').addEventListener('click', e => {
  const b = e.target.closest('[data-d]'); if (!b) return;
  const p = PAS[b.closest('[data-pas]').dataset.pas];
  p.poser(Math.min(p.max, Math.max(p.min, Math.round((p.lire() + b.dataset.d * p.pas()) * 100) / 100)));
});
$('m-ruses').addEventListener('change', e => { const o = $(e.target.dataset.pour); o.checked = e.target.checked; o.dispatchEvent(new Event('change', { bubbles: true })); });
$('m-nuage').addEventListener('click', e => { if (nuageArgs) choisirDansNuage(e); });
$('m-nuage').addEventListener('keydown', e => { if (nuageArgs) choisirDansNuage(e); });
/** Le graphique redessiné : ses points glissent de leur ancienne place à la nouvelle, pour voir ce qu'un réglage déplace. */
function glisser(fig, html) {
  if (fig.vu === html) return;
  fig.vu = html;
  const ou = c => [+c.getAttribute('cx'), +c.getAttribute('cy')], points = () => [...fig.querySelectorAll('.n-pt')].map(p => [p, ou(p.querySelector('.n-cible'))]);
  const avant = new Map(points().map(([p, xy]) => [p.dataset.n, xy]));
  fig.innerHTML = html;
  if (!avant.size || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let bouge = false;
  for (const [p, [x, y]] of points()) {
    const [x0, y0] = avant.get(p.dataset.n) || [x, y], neuf = !avant.has(p.dataset.n);
    if (!neuf && Math.hypot(x0 - x, y0 - y) < 1) continue;
    bouge = true;
    p.animate(neuf ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: `translate(${x0 - x}px,${y0 - y}px)` }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }
  if (bouge) for (const l of fig.querySelectorAll('.n-esc,.n-seuil,.n-ecart,.n-prix')) l.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], { duration: 450 });
}
function majMethode() {
  if (!$('calcul').open) return;
  const ex = !nuageArgs, auMois = !ex && mois, [rows, k, nom] = nuageArgs || exemple(), x = rows[k.choix], recos = k.crans.map(j => rows[j]);
  $('regle-m').textContent = auMois ? regleMois() : `1\u00a0€ toutes les ${seuilTxt(seuil)}`;
  // En haut, toujours visible : les pastilles, le trajet, et ce qu'il était avant les essais.
  const h = pastilles(recos, rows[k.rapide], x, k.minRapide).replace(' id="crans"', '');
  if ($('m-crans').vu !== h) $('m-crans').innerHTML = $('m-crans').vu = h;   // inchangé : rien ne disparaît sous le doigt
  $('m-cadre').classList.toggle('lie', x === recos[cran]);
  const change = enEssai(), dit = y => `${prixE(y.c.eur)}, ${fmtT(y.r.min)}`;
  if (!change && !enCours()) essai.avant = recos.map(y => ({ id: y.id, txt: dit(y) }));
  const a = change && limiteAuto && essai.avant?.[cran], p = parts(x.c, cents && !ex);
  $('m-nom').textContent = nom(x);
  $('m-res').innerHTML = `<span class="prix">${nbE(p.tot)} €${auMois ? '<small class="mois">/mois</small>' : ''}</span><span class="duree">${fmtT(x.r.min)}</span>`
    + (a ? `<span class="m-av">${a.id === x.id && a.txt === dit(x) ? 'rien ne change' : `avant : ${a.txt}`}</span>` : '');
  $('m-barre').hidden = !change;
  const f = $('m-nuage'), W = Math.max(240, f.clientWidth);
  glisser(f, svgNuage(rows, k, nom, W, Math.round(ecranLarge() ? Math.min(W * 0.85, innerHeight - 310) : Math.min(Math.max(150, innerHeight * 0.22), 230)), ex ? { n: seuil, reco: x.id, zone: cran === 3 && k.zones.length < 4 ? 2 : cran } : {}));
  // Dessous, les réglages : au quotidien, le seuil et l'autoroute n'ont pas d'effet, les jours par mois en ont un.
  $('m-exemple').hidden = !ex; $('m-plus').hidden = ex; $('m-seuil').hidden = auMois; $('m-pres').hidden = $('m-plein').hidden = ex || auMois; $('m-quot').hidden = !auMois;
  $('m-quot').textContent = `Trajet quotidien : le seuil est fixe, ${regleMois()}.`;
  for (const c of $('m-ruses').querySelectorAll('input')) { const o = $(c.dataset.pour); c.checked = o.checked; c.parentNode.querySelector('small').textContent = o.parentNode.querySelector('small').textContent; }
  for (const d of $('m-plus').querySelectorAll('[data-pas]')) {
    const q = PAS[d.dataset.pas], v = q.lire(), [moins, plus] = d.querySelectorAll('button');
    d.hidden = d.dataset.pas === 'jours' && !auMois;
    d.querySelector('output').textContent = q.dire(v); d.querySelector('.pas-n small').textContent = q.sous();
    moins.disabled = v <= q.min; plus.disabled = v >= q.max;
  }
  tableauDetour(ex ? null : k.minRapide);
  const c = x.c, bloc = (cls, mot, v, d) => `<div class="add-${cls}"><small>${cls === 'total' ? '' : `<i class="pt pt-${cls}"></i>`}${mot}</small><b>${ex ? fmtE(v) : prixE(v)}</b><small>${d}</small></div>`;
  $('addition').innerHTML = [bloc('conso', 'Carburant', p.conso, 'litres × prix'), bloc('usure', 'Usure', p.usure, 'km × usure'), bloc('peage', 'Péage', p.peage, c.rembourse ? 'remboursé' : p.peage ? 'tickets réels' : 'pas de péage')].join('<i>+</i>')
    + `<i>=</i>${bloc('total', ex ? 'Exemple' : 'Trajet choisi', p.tot, auMois ? 'par mois' : 'par trajet')}`;
}
let vignetteGrande = false;   // agrandie à droite du panneau (3.41.0) ; gardée d'une recherche à l'autre
let vignetteOuverte = true;   // réductible en pilule ; dépliée à chaque recherche (décision du 8 décembre 2026)
const ecranLarge = () => matchMedia('(min-width: 720px)').matches;
const redessinerNuage = () => { if (nuageArgs) nuage(...nuageArgs); majMethode(); };

// ---------- Feuille de route (3.61.0) ----------
// Les grandes lignes du trajet choisi : à chaque changement, l'heure, la route à prendre et le panneau à suivre dans sa couleur.
// Toucher une étape la montre sur la carte ; la toucher encore remontre tout le trajet.
const SORTIE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 21V3M7 15c0-5 4-7 11-7M14 4l4 4-4 4"/></svg>';   // la bretelle qui quitte la route
let feuilleOuverte = false, detailOuvert = false, etapeVue = null, zones = [], feuilleDe = -1, feuilleVue = null, lues = [];   // `zones` : les bouts du tracé, dans l'ordre des lignes ; `lues` : ce que tous les trajets savent des routes
const commune = nom => (nom === ICI || parseLatLon(nom) ? null : surDeuxLignes(nom).at(-1).replace(/\s*\([^)]*\)$/, ''));
const pan = (vers, couleur, lu = true) => `<span class="fr-pan ${couleur}${lu ? '' : ' deduit'}"${lu ? '' : ` role="img" aria-label="${esc(vers)}, direction déduite"`}>${esc(vers)}</span>`;
const quitte = e => (e?.sortie && (e.colle || !e.puis.length) ? `<span class="fr-so">${SORTIE}Sortie ${esc(e.sortie.n)}${e.sortie.ref ? `<small>${esc(e.sortie.ref)}</small>` : ''}</span>` : '');
/** Ce qu'il faut faire à une étape : la sortie à prendre (`avant` : l'étape qu'on quitte), la route, le panneau. */
const geste = (e, avant) => (e.court ? `${quitte(avant) || '<b>Prendre</b>'}${e.ref ? `<span class="c c${e.ref[0]}">${e.ref}</span>` : ''}${e.rue ? `<b>${esc(e.rue)}</b>` : ''}${e.panneau ? `<span class="fr-dir">direction</span>${pan(e.vers, e.panneau, e.lu)}` : ''}`
  : e.bac ? `<b>Prendre</b>${BATEAU(24)}<b>${esc(e.peages[0]?.texte || e.bac)}</b>`
  : `${quitte(avant) || (e.ref ? '<b>Prendre</b>' : '<b>Continuer</b>')}${e.ref ? `<span class="c c${e.ref[0]}">${e.ref}</span>` : ''}`
    + (e.panneau ? `<span class="fr-dir">direction</span>${pan(e.vers, e.panneau, e.lu)}` : `<span>${e.auBac ? "jusqu'au bac" : "jusqu'à l'arrivée"}</span>`));
const reserveDe = (r, c) => (r.pause ? reserve(c.litres, r.km, cuveDe(r, settings())) : null);
/** Où l'on s'arrête (km) : la station choisie, sinon au moment d'entamer la réserve. */
function arretsDe(r, c) {
  if (!r.pause) return halte(r).plein ? [Math.min(r.km - 1, stationPrise(r).km)] : [];
  const v = reserveDe(r, c), un = stationPrise(r)?.km ?? v.max;
  return Array.from({ length: v.n }, (_, i) => Math.min(r.km - 1, un + i * v.plein));
}
/** La feuille de route d'un trajet, en données : `l` ses étapes, `debuts` où commence chaque ligne (rang dans le tracé, l'arrivée comprise), `min` à quelle minute. */
function donneesFeuille({ r, c }, depart) {
  const o = r.src || r, pts = r.pts, classe = c.classe;
  const { peages, entrees } = peagesPlaces(r, { toll: c.toll, classe, facteur: classe === 2 ? PEAGE_CLASSE2 : 1, gares: reseauGares?.gares });
  const coupes = (r.coupe ? r.coupe.gares : []).map(g => ({ i: pts.reduce((m, p, j) => (dkm(p, g.p) < dkm(pts[m], g.p) ? j : m), 0), nom: nomCoupe(g) }));
  if (lues[0] !== routes) lues = [routes, routesLues(routes)];   // refait seulement quand la liste des trajets change
  const cum = cumul(pts), f = r.km / cum.at(-1), { plein: attente, detour } = halte(r), s = attente ? stationPrise(r) : null;
  // L'arrêt au plein est une étape (3.136.0) : ses minutes sont dans les heures qui suivent.
  const arrivee = commune(ends.b.name), grandes = memeCap(feuilleRoute({ pts, troncons: o.troncons || r.troncons }, { arrivee, peages, entrees, coupes, panneaux: couleurs(), lues: lues[1] }));
  // Petit trajet : ses rues, si elles en disent plus que les numéros de route (3.154.0).
  const petites = peages.length || coupes.length || o.bacs?.length ? [] : feuilleRues({ pts }, o.rues, { arrivee });
  const l = poserArrets(petites.length > grandes.length ? petites : grandes,
    arretsDe(r, c).map((km, k) => ({ km, ...(s && !k ? { nom: s.enseigne || s.ville, ville: s.enseigne ? s.ville : '', prix: s.prix, doute: s.horaires, detour } : {}) })), pts, i => cum[i] * f, { coupes });
  // Les petites routes du départ : un point « Départ », et la première grande route à son heure à elle, si c'est au moins 3 min plus tard.
  const pleins = l.filter(e => e.arret).map(e => e.i0), brut = minutesA(pleins.length ? { ...r, min: brutMin(r) } : r), a = i => brut(i) + pleinMin * pleins.filter(k => i > k).length + (i > pleins[0] ? detour : 0);
  const rues = l[0]?.rues, tard = rues && (l[0].arret || a(rues.i1) >= 3) ? rues : null, debuts = [0, ...(tard ? [tard.i1] : []), ...l.slice(1).map(e => e.i0), pts.length - 1];
  // Les villes traversées, à leur heure (3.120.0) ; gardées avec la feuille du trajet lancé.
  l.forEach((e, j) => { e.villes = villesEtape(pts, e, { i0: j || !tard ? e.i0 : tard.i1, bourgs: lesBourgs || [], sauf: [commune(ends.a.name), commune(ends.b.name)] }).map(v => ({ nom: v.nom, min: +a(v.i).toFixed(4) })); });
  return { l, tard, debuts, min: debuts.map((i, k) => (k < debuts.length - 1 ? +a(i).toFixed(4) : Math.round(tempsDe(r)))), rythme: lance.rythme(cum, a), depart: depart === null ? null : aLaMinute(depart), jumeau: !!r.jumeau };
}
/** Une feuille de route qui plante ne coule plus la recherche (3.121.0, choix de l'auteur) : le volet le dit, le reste de l'écran s'affiche. L'erreur est comptée. */
function feuille(x, mois) {
  try { return feuilleDuTrajet(x, mois); }
  catch (e) { reportError(e); if (etapeVue !== null) toutLeTrajet(); feuilleVue = null; zones = []; return '<p class="hint">Étapes indisponibles pour ce trajet.</p>'; }
}
function feuilleDuTrajet(x, mois) {
  const d = feuilleVue = donneesFeuille(x, departDe(x.r, mois));
  if (feuilleDe !== x.id) {   // un autre trajet : la carte le montre en entier
    if (etapeVue !== null) toutLeTrajet();
    feuilleDe = x.id;
  }
  zones = d.l.map(e => [e.i0, e.i1]);
  return feuilleHtml(d);
}
/** Sous « Faire le plein » : la station cochée et son prix, sinon la durée seule. */
const arretTxt = ({ nom, ville, prix, doute, detour }) => `<span class="fr-sta">${nom ? `${logos.has(nom) ? logoSta(nom) : ''}<span><b>${esc(nom)}</b>${ville ? ` à ${esc(ville)}` : ''}<small>${prixLitre(prix)}/L, ${pleinMin + (detour || 0)} min${detour ? ' d\'arrêt' : ''}${doute ? ', horaires à vérifier' : ''}</small></span>` : `${pleinMin} min`}</span>`;
/** `fige` : relue à l'accueil, sans trajets autour ; ses lignes ne se touchent pas. */
const kmEntier = km => `${Math.max(1, Math.round(km))} km`;
function feuilleHtml({ l, tard, min, depart, jumeau }, fige = false) {
  // Un point = quelque chose à faire, à cette heure ; le trait jusqu'au suivant = la route où l'on roule, dans sa couleur, avec son péage et ses km (3.108.0).
  const heure = k => `<span class="fr-h">${depart === null ? '' : heureTxt(depart + min[k] * 6e4)}</span>`, decale = tard ? 1 : 0;
  const ligne = (h, quoi, pt = '') => `<span class="fr-l">${h}<i class="fr-pt">${pt}</i><span class="fr-p">${quoi}</span></span>`;
  const etape = (e, j) => {
    // Sur le trait, la portion concernée se voit (3.118.0, demande de l'auteur).
    const surTrait = `<i class="fr-ic">${jumeau && e.auto ? `<span role="img" aria-label="Limiteur à 110">${PANNEAU(24)}</span>` : ''}${e.coupes.length ? `<span class="fr-ci">${CISEAUX(16)}</span>` : ''}</i>`;
    const km = e.km - (j || !tard ? 0 : tard.km), total = e.peages.reduce((s, x) => s + x.prix, 0), environ = e.peages.reduce((s, x) => s + (x.environ ? x.prix : 0), 0) >= 1;
    const gestes = geste(e, l[j - 1]);
    // Les villes traversées remplacent les numéros des routes ; sans ville, les numéros (demande de l'auteur).
    const villes = (e.villes || []).map(v => `<span><b data-min="${v.min}">${depart === null ? '' : heureTxt(depart + v.min * 6e4)}</b>${esc(v.nom)}</span>`).join('');
    const suite = villes ? (e.suite || '').split(', ').filter(x => /^[NAE]\d|sortie/.test(x)).join(', ') : e.suite;   // une nationale reste une bifurcation
    const enRoute = e.bac ? ['Horaires à vérifier'] : [
      e.entree ? `entrée ${esc(e.entree)}` : '', e.sortie && e.puis.length && !e.colle ? `<b>sortie ${e.sortie.n}</b>` : '',
      suite && !(e.ensuite && !e.puis.length) ? `puis ${esc(suite).replace(/sortie \d[\w.]*/g, '<b>$&</b>')}` : '',
      e.ensuite ? `puis ${pan(e.ensuite.vers, e.ensuite.panneau)}` : '',
      ...e.coupes.map(n => `sortie-rentrée ${esc(n)}`)].filter(Boolean);
    const route = e.bac ? 'bac' : e.auto ? 'auto' : e.ref ? `r${e.ref[0]}` : '', fin = fige ? '</div>' : '</button>';
    const auTrait = `<span class="fr-km">${total >= 1 || e.bac && total ? `<span class="fr-pe">${environ ? `≈ ${Math.round(total)} €` : fmtEur(total)}</span>` : ''}<span data-km="${km.toFixed(1)}">${kmEntier(km)}</span></span>`;
    const dit = `${villes ? `<span class="fr-vi">${villes}</span>` : ''}${enRoute.map((x, i) => `<span>${x}${i < enRoute.length - 1 ? ',' : ''}</span>`).join(' ')}`;
    // Le plein (3.136.0, demande de l'auteur) : une bande du bleu de l'appli ; la toucher ouvre la liste des stations. Ce qui suit sur la route s'écrit dessous.
    if (e.arret) return `<li class="${`${route} plein`.trim()}">${fige ? '<div class="fr-b">' : '<button type="button" data-stations>'}${ligne(heure(j + decale), '<b>Faire le plein</b>', POMPE)}<span class="fr-l fr-r">${auTrait}<i></i>${arretTxt(e.arret)}</span>${fige ? '' : trace('<path d="M9 6l6 6-6 6"/>')}${fin}`
      + `${dit || e.coupes.length ? `<div class="fr-l fr-r"><span></span>${surTrait}<span class="fr-d">${dit}</span></div>` : ''}</li>`;
    return `<li class="${route}">${fige ? '<div class="fr-b">' : `<button type="button" data-etape="${j}" aria-pressed="${etapeVue === j}">`}${ligne(heure(j + decale), gestes)}`
      + `<span class="fr-l fr-r">${auTrait}${surTrait}<span class="fr-d">${dit}</span></span>${fin}</li>`;
  };
  return `<ol class="fr" aria-label="Feuille de route">${tard ? `<li class="${tard.refs.length ? `r${tard.refs.at(-1)[0]}` : ''}">${ligne(heure(0), '<b>Départ</b>')}<span class="fr-l fr-r"><span class="fr-km"><span data-km="${tard.km.toFixed(1)}">${kmEntier(tard.km)}</span></span><i></i><span class="fr-d">${tard.refs.length ? `par ${tard.refs.slice(-3).join(', ')}` : ''}</span></span></li>` : ''}${l.map(etape).join('')}<li class="fin">${ligne(heure(min.length - 1), `${quitte(l.at(-1))}<b>Arrivée</b>`)}</li></ol>${l.some(e => e.panneau && !e.lu) ? '<p class="fr-note"><i class="fr-pan blanc deduit" aria-hidden="true"></i>Direction déduite, le panneau peut différer</p>' : ''}`;
}
/** L'arrivée (ms), à la minute : départ et durée arrondis avant de s'ajouter, pour que les écarts affichés tombent juste. */
const aLaMinute = t => Math.floor(t / 6e4) * 6e4, arriveeDe = r => aLaMinute(departDe(r)) + Math.round(tempsDe(r)) * 6e4;
/** Sur une ligne de l'escalier : l'heure d'arrivée, ou celle du départ quand on a choisi l'heure d'arrivée (3.114.0, demande de l'auteur). Trajet quotidien sans heure : la durée. */
function heureLigne(r) {
  if (pour && arriveeDe(r) <= +pour) return `<span class="duree">départ ${heureTxt(departDe(r))}</span>`;
  if (!mois) { const t = arriveeDe(r); return `<span class="duree" data-t="${t}">arrivée ${heureTxt(t)}</span>`; }
  return `<span class="duree">${arrivee != null && cleTT ? `départ ${hTxt((arrivee - Math.round(r.min) + 1440) % 1440)}` : fmtT(r.min)}</span>`;
}
/** À côté de la durée : l'arrivée, ou quand partir pour être à l'heure voulue (3.147.0). L'heure choisie, elle, est en haut, sous le trajet (pQuand). */
function heureHtml(r) {
  const t = departDe(r), a = arriveeDe(r), j = x => nomJour(new Date(x));
  if (!pour) return `<span class="arr">arrivée ${heureTxt(a)}</span>`;
  return a > +pour ? `<span class="arr tard">arrivée ${heureTxt(a)}, trop tard</span>` : `<span class="arr">partir ${j(t) === j(pour) ? '' : `${j(t)} `}à ${heureTxt(t)}</span>`;
}
/** Le départ (ms) des heures de passage : l'heure choisie, celle de la recherche, celle qui fait arriver à l'heure ; null si elle n'est pas connue. */
function departDe(r, mois) {
  if (pour && !mois) return Math.max(aLaMinute(parti), +pour - Math.round(tempsDe(r)) * 6e4);
  if (!mois) return +(depart || parti);
  const t = (r.src || r).trafic || r.trafic, d = t?.depart ? Date.parse(t.depart) : NaN;
  return Number.isNaN(d) ? null : d;
}
const toutLeTrajet = () => { etapeVue = null; cadrageLibre = false; setTimeout(() => recadrerCarte()); };
function voirEtape(j) {
  etapeVue = etapeVue === j ? null : j;
  for (const b of $('list').querySelectorAll('[data-etape]')) b.setAttribute('aria-pressed', +b.dataset.etape === etapeVue);
  if (!carte) return;
  if (etapeVue === null) { cadrageLibre = false; recadrerCarte(); return; }
  const [i0, i1] = zones[j], x = affiches.find(x => x.id === choixId);
  if (volet() === 2) poserVolet(1);   // panneau monté : la carte est dessous
  cadrageLibre = true;
  carte.fitBounds(L.latLngBounds(x.pts.slice(i0, i1 + 1)), { ...marges(), maxZoom: 14 });
}

// ---------- Le plein le moins cher sur la route (3.67.0, stations.js) ----------
// Un bouton entre « Étapes » et « Maps » ; ouvert, une station tous les 200 km environ, trois au moins ; en toucher une l'ajoute au trajet Maps.
// Sous 100 km (3.130.0) : les trois plus rentables et la plus rapide, étiquetées, une fois toutes mesurées ; rangées par le prix du plein, détour compris (3.132.0).
const POMPE = '<svg class="pic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V6a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v14M3.5 20h12M7.5 8h4M14 11h1.5a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 0 3 0V9.5L17 6.5"/></svg>';
const lusPlein = new WeakMap();   // tracé → {carbu, l: stations lues, cle, utiles: candidates, detours: id → {km, min} mesuré ou null, bonnes}
const MESURES = 16;
let pleinOuvert = false, pleinPris = null, sansStation = false, pleinT = 0, pleinVu = null;   // `pleinPris` : la station touchée, à la place de celle cochée d'office ; `sansStation` : décochée ; `pleinVu` : tracé affiché
/** Les stations mesurées du trajet affiché, ou null tant qu'elles ne sont pas lues. */
function plein(r, s, c) {
  const v = lusPlein.get(r.pts);
  clearTimeout(pleinT); pleinVu = r.pts;
  if (s.carbu === ELEC) return null;
  if (!v || v.carbu !== s.carbu) { if (!enCours() && navigator.onLine) pleinT = setTimeout(lirePlein, 700, r.pts, s.carbu); return null; }   // le trajet reste affiché : on demande
  if (!v.l) return null;
  const kmCout = s.usure + s.croute * s.prix / 100, court = sous100(r), litres = court ? partage(s.cuve, niveauDe(r, s))[1] : s.litres, t0 = departDe(r, mois);
  const arret = court ? { n: 1, min: 0, max: cuveDe(r, s).la / consoMoyenne(s) * 100 } : reserveDe(r, c);   // petit trajet : avant la panne sèche
  const cle = `${s.prix} ${kmCout} ${seuil} ${v.detours.size} ${s.cuve} ${s.litres} ${r.pause} ${niveauDe(r, s)} ${t0 && Math.round(t0 / 6e5)} ${v.lieux || 0}`;
  // Une station écartée une fois mesurée laisse sa place à une voisine, elle aussi à mesurer.
  if (v.cle !== cle) {
    v.cle = cle; Object.assign(v, stationsProposees(r.src || r, v.l, { prixRef: s.prix, kmCout, seuil, litres, plein: s.litres, arret, quand: t0 && (km => t0 + brutMin(r) * 6e4 * Math.min(1, km / r.km)), detours: v.detours }));   // seules les mesurées se montrent : elles arrivent une à une
  }
  if ((v.detours.size < MESURES || court) && v.utiles.some(x => !v.detours.has(x.id))) mesurerDetours(r, v);
  // Un plein à faire : une station est cochée d'office, une fois toutes mesurées (3.138.0), au seuil d'économie (3.140.0).
  v.auto = r.pause && !v.mesure && (v.detours.size >= MESURES || v.utiles.every(x => v.detours.has(x.id))) ? aCocher(v.bonnes, { arret, km: r.km, seuil })?.id ?? null : null;
  return v.bonnes;
}
/** Le vrai détour de chaque station (3.67.5) : une requête chacune, `MESURES` au plus par trajet. S'arrête si on passe à un autre trajet, reprend au retour. */
async function mesurerDetours(r, v) {
  if (v.mesure) return;
  v.mesure = true; const avant = v.detours.size;
  const pts = (r.src || r).pts, parti = () => pleinVu !== r.pts || enCours(), entre = x => [...autour(pts, x.km, x.sortie ? 8 : 3), x.p];
  if (sous100(r)) for (let l; !parti() && (l = v.utiles.filter(x => !v.detours.has(x.id)).slice(0, LOT_DETOURS)).length;) {   // cinq à la fois : quatre requêtes
    const d = await detoursPar(l.map(entre));
    for (const [i, x] of l.entries()) { if (!d && parti()) break; v.detours.set(x.id, d ? d[i] : await detourPar(...entre(x))); }   // une station refusée faisait perdre les quatre autres
  } else for (const x of v.utiles) {
    if (v.detours.has(x.id) || v.detours.size >= MESURES) continue;
    const mesurer = () => detourPar(...entre(x));
    if (parti()) break;
    let d = await mesurer();
    if (!d) { if (parti()) break; d = await mesurer(); }   // serveur occupé : une seconde chance, la bonne station se perdait (3.67.6)
    v.detours.set(x.id, d);
    if (d && x.horaires && cleTT && r.pause) try {   // l'État ne donne pas ses horaires : TomTom, comme pour l'onglet Station
      const h = await fetchTT(urlHoraires({ lat: x.p[0], lon: x.p[1] }, 1), { headers: { 'TomTom-Api-Key': cleTT } });
      if (h.ok) { const lue = v.l.find(o => o.id === x.id); poserHoraires([lue], lireLieux(await h.json())); v.lieux = (v.lieux || 0) + 1; }
    } catch (e) { /* à vérifier */ }
    if (pleinVu === r.pts) render();
  }
  v.mesure = false;
  if (v.detours.size > avant && pleinVu === r.pts) render();   // rien de mesuré (recherche en cours) : redessiner relançait la mesure, sans fin (3.147.0)
}
async function lirePlein(pts, carbu) {
  const v = { carbu, l: null, detours: new Map() };
  lusPlein.set(pts, v);
  const [l] = await Promise.all([chercherStations(carbu, pts), lireLesEnseignes()]);
  v.l = nommer(l); v.lu = true;
  render();
}
let enseignes = null, places = null, logos = new Map();   // numéro de station → enseigne (3.130.0), sa vraie place (3.135.0), enseigne → son logo (3.132.0) ; sans les fichiers, la ville et la pompe
const lireLesEnseignes = async () => {
  if (enseignes) return;
  const [e, l] = await Promise.all(['enseignes-data.js', 'logos-data.js'].map(f => charger(f).catch(() => null)));
  if (l) logos = new Map(l.LOGOS.flatMap(([noms, image]) => noms.map(n => [n, image])));
  if (e) { enseignes = lireEnseignes(e.ENSEIGNES); places = lirePlaces(e.PLACES); }
};
/** Le logo d'une enseigne, sinon la pompe : le nom est écrit à côté. */
const logoSta = nom => `<span class="logo">${logos.has(nom) ? `<img src="${logos.get(nom)}" alt="">` : POMPE}</span>`;
/** L'enseigne, et la place d'OpenStreetMap si l'État se trompe de plus de 20 m : il menait dans les allées d'une entreprise (3.135.0, vu par l'auteur). */
const nommer = l => { for (const s of l || []) { s.enseigne = enseignes?.get(+s.id); s.p = places?.get(+s.id) || s.p; } return l; };
/** La station ajoutée au trajet Maps : celle qu'on a touchée, sinon celle cochée d'office (`auto`, par trajet). */
const stationPrise = r => { const v = lusPlein.get(r.pts), par = id => (id && v?.bonnes?.find(s => s.id === id)) || null; return par(pleinPris) || (sansStation ? null : par(v?.auto)); };
const prixLitre = p => `${p.toFixed(2).replace('.', ',')} €`;
/** La pompe tient sa place, grisée, tant que les prix se lisent : elle ne pousse pas Maps sous le doigt. */
function pleinAttendu(r, s) {
  const v = lusPlein.get(r.pts);
  return s.carbu !== ELEC && navigator.onLine && (enCours() || !v || v.carbu !== s.carbu || !v.lu || !!v.mesure);
}
const boutonPlein = (l, attendu, n = 0) => { const pret = n > 0 || niveau !== null || !!l && l.length > 0; return !pret && !attendu ? '' : `<button type="button" class="plein-b" id="plein" aria-expanded="${pret && pleinOuvert}" aria-label="${n ? `${n} plein${pluriel(n)} en route, stations` : 'Stations sur la route'}"${pret ? '' : ' disabled'}>${POMPE}${n ? `<span>${n} plein${pluriel(n)}</span>` : ''}</button>`; };   // l'icône seule (demande de l'auteur, 3.102.0) : les prix sont dans la liste et sur la carte
/** Sur la carte : le logo dans un rond (3.132.0), sinon une pompe, toujours visible, et l'enseigne avec son prix s'il y a la place (3.130.0, demande de l'auteur). */
const repereSta = s => `<span class="etape-p${logos.has(s.enseigne) ? ' avec' : ''}">${logos.has(s.enseigne) ? `<img src="${logos.get(s.enseigne)}" alt="">` : POMPE}</span><span class="etape-t">${s.enseigne ? `<span>${esc(s.enseigne)}</span>` : ''}${prixLitre(s.prix)}</span>`;
// Le titre dit la règle (3.84.1), « meilleur choix » partout (3.140.0) : à partir de 500 km, trois stations et plus, tous les 200 km environ ; plus court, elles sont plus serrées.
const titrePlein = (n, km) => (km >= 500 ? 'Les meilleurs choix, tous les 200 km' : n > 1 ? `Les ${n} meilleurs choix` : MODES.rentable);
/** La jauge, puis, s'il faut un plein : la route, jusqu'où l'on peut aller, et les stations dessus (3.116.0). */
function reglePlein(l, r, c) {
  const s = settings(), a = reserveDe(r, c), x = km => `${(100 * Math.min(1, km / r.km)).toFixed(1)}%`, pris = stationPrise(r);
  return jauge({ id: 'niveau', titre: 'Réservoir au départ', cuve: s.cuve, v: niveauDe(r, s) })
    + (a ? `<div class="res-l"><span>${a.n > 1 ? `${a.n} pleins à faire en route` : 'Plein à faire en route'}</span><small>avant ${Math.floor(a.max / 10) * 10} km</small></div><div class="regle-p" aria-hidden="true"><i class="rp-l" style="width:${x(a.max)}"></i><i class="rp-m" style="left:${x(a.max)}"></i>${l.map(s => `<i class="rp-s${s.id === pris?.id ? ' pris' : ''}" style="left:${x(s.km)}"></i>`).join('')}</div>` : '');
}
const listePlein = (l, r, c) => `${reglePlein(l, r, c)}<div id="pl-corps">${corpsPlein(l, r, c)}</div>`;
const pleinFait = (r, s) => sous100(r) && !partage(s.cuve, niveauDe(r, s))[1];
const corpsPlein = (l, r, c) => (l.length ? listeStations(l, r, c) : `<p class="pl-tit">${pleinFait(r, settings()) ? RIEN : pleinAttendu(r, settings()) ? 'Lecture des stations…' : lusPlein.get(r.pts)?.l?.length ? 'Aucune station ouverte trouvée sur cette route.' : 'Prix des stations indisponibles.'}</p>`);
const RIEN = 'Réservoir plein : rien à mettre.';
/** Petit trajet (`eur`) : ce que coûte ce qu'on met, détour compris, à 10 centimes près (3.133.0), et le prix au litre dessous (3.132.0, demandes de l'auteur). Plus long : le prix au litre. */
const euros2 = v => `${dixieme(v).toFixed(2).replace('.', ',')} €`;
/** « reste 12 L » sous le km d'une station (3.134.0) : la jauge, moins ce que le trajet brûle jusque-là. Rien sous 100 km, le même chiffre partout (choix de l'auteur), ni
 *  tant que le départ n'est pas dit, par la jauge ou « Plein déjà fait » (3.141.0) : ce serait un chiffre précis tiré d'une supposition.
 *  Jusqu'à la réserve, les stations sont des choix, pas des arrêts à la suite ; plus loin, le plein d'avant est fait. */
function resteTxt(x, r, c) {
  const s = settings(); if (sous100(r) || s.niveau === null) return '';
  const o = cuveDe(r, s), litres = c.litres / (c.mois || 1), v = reserve(litres, r.km, o), un = Math.min(v.max, stationPrise(r)?.km ?? v.max);
  const arrets = v.n < 2 || x.km <= v.max ? [] : Array.from({ length: v.n }, (_, i) => un + i * v.plein);
  return `<small>reste ${Math.round(resteA(x.km, litres, r.km, { ...o, arrets, detour: x.min < 0.5 ? 0 : x.d }))} L</small>`;
}
/** Dit quelle station est cochée d'office ; touchée une autre, le titre ordinaire. */
const titreCochee = (s, l, r) => (r.pause && s && s.id === lusPlein.get(r.pts)?.auto ? `Cochée : le meilleur choix, 1\u00a0€ pour ${seuilTxt(seuil)}` : titrePlein(l.length, r.km));
const listeStations = (l, r, c, pris = stationPrise(r)) => `${l[0].eur ? `<p class="pl-tit deux" id="pl-tit"><span>Les meilleurs choix</span><span>Plein de ${partage(settings().cuve, niveauDe(r, settings()))[1]} L, détour compris</span></p>` : `<p class="pl-tit" id="pl-tit">${titreCochee(pris, l, r)}</p>`}<ul class="pl" aria-labelledby="pl-tit">${l.map(s => `<li><button type="button" data-plein="${s.id}" aria-pressed="${s.id === pris?.id}"><span class="pl-km">${s.km < 1 ? 'Départ' : `${Math.round(s.km)} km`}${resteTxt(s, r, c)}</span><span class="pl-n">${s.rentable || s.rapide ? `<span class="pl-et">${s.rentable ? `<span class="pil pil-rec">${MODES.rentable}</span>` : ''}${s.rapide ? '<span class="pil pil-vite">La plus rapide</span>' : ''}</span>` : ''}<span class="ens">${logoSta(s.enseigne)}<span><b>${esc(s.enseigne || s.ville)}</b>${s.enseigne ? `<small>${esc(s.ville)}</small>` : ''}</span></span><small>${s.eur ? `${prixLitre(s.prix)}/L · ` : ''}${s.horaires ? 'Horaires à vérifier' : s.fin ? `Ouvert jusqu'à ${heureTxt(s.fin)}` : 'Ouvert 24 h/24'}</small></span>`
  + `<span class="pl-p">${s.eur ? euros2(s.eur) : prixLitre(s.prix)}<small>${s.min < 0.5 ? 'sur la route' : `+${Math.round(s.min)} min`}</small></span>${s.id === pris?.id ? trace('<path d="M5 12.5l4.5 4.5L19 7.5"/>') : trace('<path d="M12 5v14M5 12h14"/>')}</button></li>`).join('')}</ul>`;
/** Ajoute la station à Maps, ou l'en retire. Ajoutée, une pompe part de `depuis` et se pose sur le bouton Maps (3.87.0, demande de l'auteur). */
const VOL_MS = 550;
function prendreStation(id, depuis) {
  const d = depuis?.getBoundingClientRect();
  sansStation = stationPrise(enTete.x.r)?.id === id; pleinPris = sansStation ? null : id;
  render();
  const maps = $('list').querySelector('.cadre .maps'), pic = maps?.querySelector('.pic'), a = pic?.getBoundingClientRect();
  if (!d || !a || a.top < 0 || a.bottom > innerHeight || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const vol = document.createElement('span'), dx = a.x + a.width / 2 - d.x - d.width / 2, dy = a.y + a.height / 2 - d.y - d.height / 2;
  vol.className = 'vol'; vol.innerHTML = POMPE; vol.style.left = `${d.x + d.width / 2}px`; vol.style.top = `${d.y + d.height / 2}px`;
  document.body.append(vol);
  vol.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: 0.25, easing: 'ease-in' }, { transform: `translate(${dx}px,${dy}px) scale(.7)`, opacity: 1 }], { duration: VOL_MS, easing: 'ease-out' })
    .finished.catch(() => { /* interrompu : la pompe est déjà sur Maps */ }).then(() => vol.remove());
  pic.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.35)', offset: 0.5 }, { opacity: 1, transform: 'none' }], { duration: 320, delay: VOL_MS - 40, fill: 'backwards' });
  maps.animate([{ transform: 'none' }, { transform: 'scale(1.04)' }, { transform: 'none' }], { duration: 320, delay: VOL_MS - 40 });
}
/** « Plein déjà fait » (3.141.0) : sur la carte, dès qu'un plein est compté à partir de 100 km. Il part de la moitié, mais ça varie ; une touche suffit, une autre l'annule. */
const faitHtml = (r, dont) => (mois || sous100(r) || !(r.pause || niveau === 100) ? dont : `<div class="fait-l">${dont || '<div class="trafic-h">Aucun plein en route</div>'}<button type="button" class="fait" id="fait" aria-pressed="${niveau === 100}">${niveau === 100 ? trace('<path d="M5 12.5l4.5 4.5L19 7.5"/>') : ''}Plein déjà fait</button></div>`);
// Le plein fait peut changer le trajet conseillé, donc son prix : on le dit, sinon on croit que le plein coûte (3.149.1). Comparé à ce qui s'affichait juste avant : les deux chiffres se vérifient à l'œil.
let avantPlein = null;   // { id, min, eur, cran, niveau } au toucher du bouton
function autreTrajet(x) {
  const a = avantPlein;
  if (!a || mois || a.cran !== cran || a.niveau !== niveau || choixMain >= 0 || a.id === x.r.id) return '';
  const dt = ecartT(a.min, tempsDe(x.r)), e = ecartE(x.c.eur, a.eur), mot = n => (n > 0 ? 'de plus' : 'de moins');
  const l = [dt && `${fmtT(Math.abs(dt))} ${mot(dt)}`, e && `${nbE(Math.abs(e))} € ${mot(e)}`].filter(Boolean);
  return `<p class="autre-t" role="status"><b>Autre trajet</b>${l.length ? ` : ${l.join(', ')}` : ''}</p>`;
}
$('list').addEventListener('click', e => {
  if (e.target.closest('#fait')) { niveau = niveau === 100 ? null : 100; avantPlein = { id: enTete.x.r.id, min: tempsDe(enTete.x.r), eur: enTete.x.c.eur, cran, niveau }; pleinPris = null; sansStation = false; render(); $('fait')?.focus({ preventScroll: true }); return; }
  const t = e.target.closest('#plein, [data-plein], [data-stations]'); if (!t) return;
  const b = 'stations' in t.dataset ? $('plein') : t; if (!b) return;   // l'étape du plein : comme la pompe
  if (b.id === 'plein') { pleinOuvert = !pleinOuvert; feuilleOuverte = detailOuvert = false; if (etapeVue !== null) voirEtape(etapeVue); }   // un seul volet à la fois
  else prendreStation(+b.dataset.plein, b.querySelector('.pic'));
  if (b.id === 'plein') render();
  (b.id === 'plein' ? $('plein') : $('list').querySelector(`[data-plein="${b.dataset.plein}"]`))?.focus({ preventScroll: true });
  if (t === b) montrerCadre('#feuille', pleinOuvert); else defilerDoux(behavior => scrollTo({ top: versCadre('#feuille'), behavior }));   // depuis l'étape, la liste s'ouvre plus haut
});

// ---------- Carte : fond OpenStreetMap (Leaflet, copié dans vendor/leaflet) ----------
let domMap = new Set();     // identifiants des variantes intermédiaires
let masques = new Set();   // identifiants des trajets sans intérêt : hors de la liste, en gris sur le graphique
let proposes = [];         // identifiant du trajet proposé par chaque pastille : les seuls dessinés sur la carte (3.57.0)
let choixId = -1;          // identifiant du trajet choisi (le recommandé, sauf choix à la main)
let seq = 0;               // prochain identifiant de trajet (remis à zéro à chaque recherche)
let carte = null, calque = null, cadrage = '';
// Carte bougée à la main et trajet hors de vue : elle le retrouve quand le panneau bouge, au pliage, ou quand on choisit un
// trajet (3.39.0). Une carte zoomée sur un bout du trajet reste où elle est.
function retrouverTrajet() {
  if (cadrageLibre && dernierCadrage && carte) {
    const { paddingTopLeft: [g, h], paddingBottomRight: [d, b] } = marges(), t = carte.getSize(), z = L.latLngBounds(dernierCadrage.zone);
    const p = carte.latLngToContainerPoint(z.getNorthWest()), q = carte.latLngToContainerPoint(z.getSouthEast());
    const commun = (a, b, c, d) => Math.max(0, Math.min(b, d) - Math.max(a, c)) / Math.max(1, Math.min(b - a, d - c));
    if (commun(g, t.x - d, p.x, q.x) * commun(h, t.y - b, p.y, q.y) < 1 / 3) cadrageLibre = false;
  }
  recadrerCarte();
}
let recadrerCarte = () => {};   // recadre sur les trajets (sauf carte déplacée à la main) : voir creerCarte
// Fond OpenStreetMap, gratuit et sans clé (attribution visible, usage modéré), repeint aux couleurs de l'appli (fond.js) pour que le
// trajet ressorte. (CARTO, plus sobre, demande désormais une clé nominative : écarté.)
const TUILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

// Certains navigateurs brouillent ce qu'une page lit dans un canevas (protection contre le pistage) : le fond passe alors en gris.
const lectureFidele = () => {
  try {
    const x = Object.assign(document.createElement('canvas'), { width: 8, height: 8 }).getContext('2d', { willReadFrequently: true });
    x.fillStyle = 'rgb(170,211,223)'; x.fillRect(0, 0, 8, 8);
    const d = x.getImageData(0, 0, 8, 8).data;
    return d.every((v, i) => Math.abs(v - [170, 211, 223, 255][i % 4]) <= 4);
  } catch (e) { return false; }
};
// Chaque image du fond est repeinte une seule fois, à son arrivée. En CSS, un filtre était recalculé sur toute la carte à chaque
// image d'un geste : elle ramait (3.56.0, mesuré dans Firefox : 249 ms par pas, 34 sans filtre).
function fondDeCarte() {
  const cuit = 'filter' in CanvasRenderingContext2D.prototype, lisible = lectureFidele();
  const options = { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">contributeurs OpenStreetMap</a>', className: cuit || lisible ? 'tuiles cuites' : 'tuiles' };
  if (!cuit && !lisible) return L.tileLayer(TUILES, options);
  const tables = new Map();   // carte d'ensemble, carte zoomée ; refaites quand le thème change
  const couleurs = pres => {
    if (!tables.has(pres)) tables.set(pres, table(Object.fromEntries(['terre', 'eau', 'foret', 'ville', 'route', 'texte'].map(k => [k, composantes(couleurCSS(`--carte-${k}`))])), pres));
    return tables.get(pres);
  };
  const fond = new (L.TileLayer.extend({
    createTile(coords, fini) {
      const t = document.createElement('canvas'), url = this.getTileUrl(coords);
      const charger = lire => {
        const img = new Image();
        if (lire) img.crossOrigin = 'anonymous';
        img.onload = () => {
          t.width = img.naturalWidth; t.height = img.naturalHeight;
          const x = t.getContext('2d', { willReadFrequently: lire });
          if (lire) {
            x.drawImage(img, 0, 0);
            const d = x.getImageData(0, 0, t.width, t.height); repeindre(d.data, couleurs(coords.z >= ZOOM_RUES)); x.putImageData(d, 0, 0);
          } else { x.filter = getComputedStyle(document.documentElement).getPropertyValue('--tuiles').trim(); x.drawImage(img, 0, 0); }
          t.complete = true;   // Leaflet garde les images arrivées pendant un zoom
          fini(null, t);
        };
        img.onerror = e => (lire && navigator.onLine ? charger(false) : fini(e, t));   // image illisible pour l'appli : la même, en gris
        img.src = url;
      };
      charger(lisible);
      return t;
    }
  }))(TUILES, options);
  // Retiré puis remis : redraw() demanderait les images au zoom exact de la carte (« 5.7 »), qui n'existe pas, et le fond disparaissait.
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { tables.clear(); const c = fond._map; if (c) fond.remove().addTo(c); });
  return fond;
}
const ZOOM_RUES = 13;   // à partir de là, le blanc de la carte est celui des rues ; avant, celui qui entoure les noms

function creerCarte() {
  carte = L.map('carte', { scrollWheelZoom: false, zoomSnap: 0.1, zoomControl: false });
  carte.on('moveend', placerEtapes);
  L.control.zoom({ position: 'topright' }).addTo(carte);
  carte.attributionControl.setPrefix(false);   // la carte, c'est OpenStreetMap ; Leaflet n'est que l'outil
  fondDeCarte().addTo(carte);
  calque = L.layerGroup().addTo(carte);
  // Pliage, dépliage ou rotation : la carte change de largeur, on recadre sur les trajets ; si la carte a été déplacée
  // ou zoomée à la main, on garde le zoom et l'endroit regardé (le point au centre de la partie visible revient au
  // centre de la nouvelle partie visible ; décision du 8 décembre 2026). La hauteur seule ne compte pas : elle bouge
  // quand la barre d'adresse se replie.
  // La main sur la carte : glisser, pincer, double toucher, molette, boutons + et −, clavier. (Pas « movestart » : un
  // cadrage animé le déclenche aussi, une image plus tard, et passait pour un geste : plus de recadrage au pliage.)
  const main = () => { cadrageLibre = true; };
  carte.on('dragstart dblclick', main);
  $('carte').addEventListener('touchstart', e => { if (e.touches.length > 1) main(); }, { passive: true });
  $('carte').addEventListener('wheel', main, { passive: true });
  $('carte').addEventListener('click', e => { if (e.target.closest('.leaflet-control-zoom')) main(); });
  $('carte').addEventListener('keydown', e => { if (/^(Arrow|\+|-|=)/.test(e.key)) main(); });
  let largeur = $('carte').clientWidth, hPlaque = $('plaque').offsetHeight, attente = 0;
  const recadrer = recadrerCarte = () => {
    clearTimeout(attente);
    attente = setTimeout(() => { if (dernierCadrage && !cadrageLibre) carte.fitBounds(dernierCadrage.zone, { ...cadrerNoms(dernierCadrage).marges, animate: false }); }, 150);
  };
  let vise = null, garde = null, tGarde = 0;   // point regardé (centre de la partie visible) ; celui d'avant le pliage
  carte.on('moveend', () => { vise = carte.containerPointToLatLng(centreVisible()); });
  new ResizeObserver(() => {
    const avant = vise;   // lu avant invalidateSize, qui déplace la carte
    carte.invalidateSize();
    const l = $('carte').clientWidth;
    if (l === largeur) return;
    largeur = l;
    if (!cadrageLibre) return recadrer();
    garde ??= avant;   // le point d'avant le premier changement de largeur de la série
    // Un peu plus tard : la vignette du graphique apparaît ou disparaît avec la mise en page (redessinerNuage).
    clearTimeout(tGarde);
    tGarde = setTimeout(() => {
      redessinerNuage();
      const z = carte.getZoom(), decal = centreVisible().subtract(carte.getSize().divideBy(2));
      if (garde) carte.setView(carte.unproject(carte.project(garde, z).subtract(decal), z), z, { animate: false });
      garde = null;
      retrouverTrajet();
    }, 200);
  }).observe($('carte'));
  // La plaque grandit pendant la recherche (avancement) et reprend sa taille ensuite : le tracé reste sous elle.
  new ResizeObserver(() => { const h = $('plaque').offsetHeight; document.body.style.setProperty('--plaque', `${$('plaque').offsetTop + h}px`); if (h !== hPlaque) { hPlaque = h; recadrer(); } }).observe($('plaque'));
}
// Écran large, avant toute recherche : la carte de France à droite de la saisie (3.35.0).
const FRANCE = [[42.3, -4.8], [51.1, 8.3]];
function carteAccueil() {
  if (carte || !ecranLarge() || typeof L === 'undefined') return;
  $('fond').hidden = false; creerCarte();
  dernierCadrage = { zone: L.latLngBounds(FRANCE) };
  carte.fitBounds(FRANCE, marges());
  montrerIci();
}
// `cadrageLibre` : carte déplacée à la main (creerCarte, main) ; les cadrages de l'appli n'y touchent pas.
let cadrageLibre = false, dernierCadrage = null;
/** Au début d'une recherche, l'arrivée de près (3.149.0, demande de l'auteur) : tant que le prix se cherche, une dizaine de secondes, on voit où l'appli
 *  va, à la rue près ; puis la carte recule sur le trajet. Une fois par arrivée ; choisir un trajet l'abrège. Renvoie la largeur à montrer (m), ou 0. */
const VISEE_MS = 6000;   // au moins, quand le prix vient vite
let visee = null;
const finVisee = () => { if (visee) visee.fini = true; };
function viserArrivee(b) {
  const cle = `${b.lat},${b.lon}`;
  if (visee?.cle !== cle) { visee = { cle, t0: Date.now(), fini: false }; setTimeout(() => { if (visee?.cle === cle && !visee.fini && routes.length) render(); }, VISEE_MS + 50); }
  if (!enCours() || (etatResultat() !== 'noms' && Date.now() - visee.t0 >= VISEE_MS)) visee.fini = true;
  return visee.fini ? 0 : surDeuxLignes(b.name).length > 1 || parseLatLon(b.name) || duGps(b) ? 400 : 4000;   // une adresse : sa rue ; une commune : son centre
}

// Tracé allégé pour la carte (800 points au plus : assez pour l'écran, plus fluide sur téléphone), calculé une fois par
// tracé : la carte se redessine à chaque affichage.
const alleges = new WeakMap();
const allege = pts => {
  if (!alleges.has(pts)) { const step = Math.max(1, Math.ceil(pts.length / 800)); alleges.set(pts, pts.filter((_, j) => j % step === 0 || j === pts.length - 1)); }
  return alleges.get(pts);
};

// Le même tracé en 200 points à intervalles égaux, au zoom 0 de la carte (au zoom z : × 2^z), pour compter ce qu'un nom en cache.
const semis = new WeakMap();
function semer(r) {
  if (!semis.has(r)) {
    const l = allege(r.pts).map(p => carte.project(p, 0)), d = l.map((p, i) => (i ? p.distanceTo(l[i - 1]) : 0)), pas = d.reduce((x, y) => x + y, 0) / 200, out = [];
    l.forEach((p, i) => { d[i] += i ? d[i - 1] : 0; while (i && out.length < 200 && out.length * pas <= d[i]) out.push(p); });
    semis.set(r, out);
  }
  return semis.get(r);
}
/** Le côté où écrire le nom de chaque bout du trajet, et les marges du cadrage : au-dessus de son point, au-dessous ou à l'extérieur. Chaque
 *  combinaison reçoit juste la place qu'il lui faut : un nom ne sort pas de la partie visible, ni ne passe sous les boutons de zoom. On
 *  garde celle qui montre le plus de trajet : grand, et le moins caché par les noms (3.67.1 ; avant, le plus grand, même caché). */
const POSE = { top: [0, -8], bottom: [0, 8], left: [-8, 0], right: [8, 0] };
function cadrerNoms({ zone, bouts = [], traces = [] }) {
  const base = marges(), [g0, h0] = base.paddingTopLeft, [d0, b0] = base.paddingBottomRight, t = carte.getSize(), P0 = p => carte.project(p, 0);
  if (!bouts.length) return { sens: [], marges: base };
  const lim = ecranLarge() ? [g0 - 16, h0 - 16, t.x - d0 + 16, t.y - b0 + 4] : [g0 - 8, h0 - 4, t.x - d0 + 8, t.y - b0 + 16];
  const bord = $('carte').getBoundingClientRect(), z = document.querySelector('#carte .leaflet-control-zoom').getBoundingClientRect();
  const boutons = [z.left - bord.left - 8, z.top - bord.top - 8, z.right - bord.left, z.bottom - bord.top + 8], touche = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  const so = P0(zone.getSouthWest()), ne = P0(zone.getNorthEast()), points = traces.flatMap(semer), Q = bouts.map(o => P0(o.p));
  const boite = ({ l, h }, sens, x, y) => (sens === 'top' ? [x - l / 2, y - h, x + l / 2, y - 14] : sens === 'bottom' ? [x - l / 2, y + 14, x + l / 2, y + h]
    : [sens === 'left' ? x - 14 - l : x + 14, y - h / 2 + 7, sens === 'left' ? x - 14 : x + 14 + l, y + h / 2 - 7]);
  let mieux = null;
  for (const a of bouts[0].sens) for (const b of bouts[1].sens) {
    const m = [g0, h0, d0, b0];
    let l = null, k = 0, x = 0, y = 0;
    for (let n = 0; n < 9; n++) {   // les marges grandissent jusqu'à ce que les deux noms tiennent
      if (t.x - m[0] - m[2] < 60 || t.y - m[1] - m[3] < 60) { l = null; break; }
      k = 2 ** carte.getBoundsZoom(zone, false, L.point(m[0] + m[2], m[1] + m[3]));
      x = (t.x + m[0] - m[2] - (so.x + ne.x) * k) / 2; y = (t.y + m[1] - m[3] - (so.y + ne.y) * k) / 2;
      l = bouts.map((o, i) => boite(o, i ? b : a, Q[i].x * k + x, Q[i].y * k + y));
      const tout = [...l, ...Q.map(q => [q.x * k + x - 12, q.y * k + y - 12, q.x * k + x + 12, q.y * k + y + 12])];   // les noms et leurs points
      const plus = [0, 1, 2, 3].map(i => Math.max(0, ...tout.map(r => (i < 2 ? lim[i] - r[i] : r[i] - lim[i]))));
      if (z.width) for (const r of l) if (touche(r, boutons)) plus[2] = Math.max(plus[2], r[2] - boutons[0]);
      if (Math.max(...plus) < 1) break;
      plus.forEach((v, i) => { m[i] += v; });
    }
    if (!l || touche(...l)) continue;
    const cache = points.filter(p => { const u = p.x * k + x, v = p.y * k + y; return l.some(r => u > r[0] - 3 && u < r[2] + 3 && v > r[1] - 3 && v < r[3] + 3); }).length / points.length;
    const note = Math.log2(k * Math.max(0.05, 1 - 2 * cache));   // un dixième du trajet caché : comme une carte d'un cinquième plus petite
    if (!mieux || note > mieux.note + 0.01) mieux = { note, sens: [a, b], marges: { paddingTopLeft: [m[0], m[1]], paddingBottomRight: [m[2], m[3]] } };
  }
  mieux ??= { sens: bouts.map(o => o.sens[0]), marges: base };
  bouts.forEach((o, i) => { const e = o.m.getTooltip(), s = mieux.sens[i]; if (e.options.direction !== s || !e.options.pose) { Object.assign(e.options, { direction: s, offset: L.point(POSE[s]), pose: true }); e.update(); } });
  return mieux;
}

/** Tracé d'un trajet affiché (un jumeau à 110 suit celui de son trajet). */
const traceDe = id => (x => x && (x.src || x))(affiches.find(x => x.id === id));
function draw() {
  if (!routes.length || typeof L === 'undefined') return;
  if (!carte) creerCarte();
  calque.clearLayers();
  // Quatre trajets au plus, ceux des pastilles, chacun dans la couleur de la sienne, sans prix (3.57.0, demande de l'auteur : dix prix
  // et des centaines de pointillés, « c'est le bazar »). Les autres pistes sont sur le graphique. Un trajet choisi à la main hors
  // des quatre s'ajoute, en gris : aucune pastille n'a sa couleur.
  const [lisere, encre, neutre, terre, ...teintes] = ['--lisere', '--ink', '--mut', '--carte-terre', ...CRANS.map((_, c) => `--cran-${c}`), ...CRANS.map((_, c) => `--bord-${c}`)].map(couleurCSS);
  const focus = choixId, trace = traceDe;
  const visibles = new Map();   // tracé → cran ; de Max à Pressé, puis le choix, par-dessus
  // Garder ou changer (3.109.0) : seulement ces deux trajets ; l'autre a la couleur du bouton « Changer ».
  const duel = autreMieux && trace(focus) === lanceR ? trace(autreMieux.id) : null;
  if (duel) visibles.set(duel, 2);
  else for (let c = CRANS.length - 1; c >= 0; c--) { const r = trace(proposes[c]); if (r) { visibles.delete(r); visibles.set(r, c); } }
  const choisi = trace(focus);
  if (choisi) { const c = proposes[cranVu()] === focus ? cranVu() : visibles.get(choisi) ?? -1; visibles.delete(choisi); visibles.set(choisi, c); }
  for (const [r, c] of visibles) {
    const pts = allege(r.pts), enAvant = r === choisi;
    // Le trajet choisi domine (3.67.0) : large, bordé d'une teinte de sa couleur, détaché du reste par un halo. Les autres, plus fins,
    // gardent la couleur de leur pastille ; à l'encre pleine, Max passait devant tout le monde.
    const trait = (color, weight, plus = {}) => L.polyline(pts, { color, weight, interactive: false, lineJoin: 'round', smoothFactor: 0.4, ...plus }).addTo(calque);
    trait(terre, enAvant ? 14 : 8, { opacity: 0.9 });
    trait(c < 0 ? encre : teintes[CRANS.length + c], enAvant ? 9.5 : 4.5);
    trait(c < 0 ? neutre : teintes[c], enAvant ? 6.5 : 3);
    if (enAvant) L.polyline(pts, { color: lisere, weight: 3, interactive: false, className: 'lueur' }).addTo(calque);   // reflet qui parcourt le tracé tant que ça cherche
    // Jumeau « à 110 » mis en avant : des panneaux 110 jalonnent son autoroute ; ticket coupé : des ciseaux à chaque coupe.
    const j = enAvant ? affiches.find(x => x.id === focus) : null;
    if (j && j.jumeau) for (const p of j.a110.p) L.marker(p, { icon: L.divIcon({ className: 'panneau110', html: PANNEAU(26), iconSize: [26, 26] }), interactive: false, keyboard: false }).addTo(calque);
    if (j) for (const b of j.bacs || []) L.marker(milieu(j.pts.slice(b.i0, b.i1 + 1)), { icon: L.divIcon({ className: 'coupe-carte', html: BATEAU(18), iconSize: [30, 30] }), interactive: false, keyboard: false }).addTo(calque);
    if (j && j.coupe) for (const g of j.coupe.gares) L.marker(g.p, { icon: L.divIcon({ className: 'coupe-carte', html: CISEAUX(18), iconSize: [30, 30] }), interactive: false, keyboard: false }).addTo(calque);
    // Un trait large et invisible par-dessus : toucher un tracé, c'est toucher sa pastille.
    if (!enAvant) L.polyline(pts, { color: '#000', weight: 22, opacity: 0, className: 'touche' }).on('click', () => (r === duel ? choisir(autreMieux.id) : prendreCran(c))).addTo(calque);
  }
  // Villes de passage du trajet mis en avant, avec leur route dans sa couleur de panneau, accrochées au tracé par un point (3.76.0). Un
  // jumeau (à 110, ticket coupé) suit le même tracé que son trajet : mêmes villes.
  const suivi = choisi, villes = suivi ? villesDe(suivi) : [];
  for (const v of villes) v.m = L.marker(v.ps[0], { interactive: false, keyboard: false, icon: L.divIcon({ className: 'etape', iconSize: [10, 10], html: `<span class="etape-p"></span><span class="etape-t">${v.ref ? `<span class="c c${v.ref[0]}">${v.ref}</span>` : ''}<span>${esc(v.nom)}</span></span>` }) }).addTo(calque);
  // Stations du plein : toutes tant que leur liste est ouverte ; fermée, la route d'abord (3.149.2, demande de l'auteur) : celle du trajet, en petit logo sans nom,
  // sous les villes, qui ne leur prend aucune place. La toucher ouvre la liste.
  const prise = suivi && stationPrise(suivi), pompes = suivi ? (lusPlein.get(suivi.pts)?.bonnes || []).filter(s => pleinOuvert || s.id === prise?.id) : [];
  for (const s of pleinOuvert ? [] : pompes) L.marker(s.p, { keyboard: false, zIndexOffset: -1000, icon: L.divIcon({ className: 'etape pompe pris repos', iconSize: [10, 10], html: repereSta(s).replace(/<span class="etape-t">.*$/, '') }) })
    .on('click', () => $('plein')?.click()).addTo(calque);
  for (const s of pleinOuvert ? pompes : []) {
    s.ps = [s.p]; s.pompe = true;
    s.m = L.marker(s.p, { keyboard: false, icon: L.divIcon({ className: `etape pompe${s.id === prise?.id ? ' pris' : ''}${s.rentable ? ' rentable' : s.rapide ? ' rapide' : ''}`, iconSize: [10, 10], html: repereSta(s) }), zIndexOffset: s.rentable || s.id === prise?.id ? 500 : 0 })
      .on('click', e => prendreStation(s.id, e.target.getElement()?.querySelector('.pic'))).addTo(calque);
  }
  const nommee = s => +!!(s.rentable || s.rapide);   // leurs étiquettes d'abord, si la place manque
  reperes = [...(pleinOuvert ? [...pompes] : []).sort((a, b) => nommee(b) - nommee(a)), ...villes];
  requestAnimationFrame(placerEtapes);
  montrerIci();
  const A = routes[0].pts[0], B = routes[0].pts.at(-1);
  const [nomA, nomB] = [ends.a.name, ends.b.name].map(surDeuxLignes);
  // On recadre quand de nouveaux trajets élargissent la zone, pas à chaque sélection (pour garder ton zoom).
  // Cadrage sur les trajets dessinés.
  const tous = L.latLngBounds([...(pleinOuvert ? pompes : []).map(s => s.p), ...[...visibles.keys()].flatMap(r => [r.pts[0], r.pts.at(-1), ...allege(r.pts).filter((_, j) => j % 20 === 0)])]);
  // Leurs noms : là où ils cachent le moins le trajet et le laissent grand (cadrerNoms). Le côté le plus naturel d'abord, il gagne à égalité.
  const [ouest, nord] = [A[1] <= B[1] ? A : B, A[0] >= B[0] ? A : B];
  const bouts = [[A, nomA], [B, nomB]].map(([p, nom]) => {
    const dehors = p === ouest ? 'left' : 'right';
    const m = L.circleMarker(p, { radius: 7, color: lisere, weight: 3, fillColor: encre, fillOpacity: 1, interactive: false, className: 'bout' })
      .bindTooltip(nom.map(t => `<span>${esc(t)}</span>`).join(''), { permanent: true, direction: dehors, opacity: 1, className: 'etiquette' }).addTo(calque);
    // Largeur mesurée sur le texte : au premier cadrage, la carte ne l'a pas encore écrit.
    return { p, m, l: Math.min(240, innerWidth * 0.6, Math.max(...nom.map(t => largeurEtiquette(t)))), h: nom.length > 1 ? 57 : 37, sens: p === nord ? ['top', dehors, 'bottom'] : ['bottom', dehors, 'top'] };
  });
  const pres = viserArrivee(ends.b);
  if (pres) { const e = bouts[1].m.getTooltip(); Object.assign(e.options, { direction: 'top', offset: L.point(POSE.top) }); e.update(); }
  dernierCadrage = pres ? { zone: L.latLng(B).toBounds(pres) } : { zone: tous, bouts, traces: [...visibles.keys()] };
  const c = cadrerNoms(dernierCadrage), cle = pres ? 'arrivée' : `${tous.toBBoxString()} ${c.sens}`, recule = cadrage === 'arrivée' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (cle === cadrage) return;
  cadrage = cle; if (etapeVue !== null) return;   // une étape montrée reste à l'écran
  cadrageLibre = false; carte.fitBounds(dernierCadrage.zone, { ...c.marges, ...(pres || recule ? { animate: false } : {}) });
  if (recule) $('carte').animate([{ transform: 'scale(1.3)', opacity: 0 }, {}], { duration: 500, easing: 'cubic-bezier(.2,.7,.2,1)' });   // le recul de Leaflet passe par une seconde de carte vide
}

// Placement des repères : chacun essaie une étiquette à droite, à gauche, au-dessus puis au-dessous de son point, et garde le premier
// côté qui ne recouvre ni un autre repère, ni le départ et l'arrivée, sans sortir de la partie visible de la carte. Sinon, le repère est
// caché : les plus utiles d'abord. Refait à chaque zoom et déplacement.
let reperes = [];   // repères du trajet mis en avant : {ps : ses points possibles, m (marqueur Leaflet)}
const COTES = ['droite', 'gauche', 'haut', 'bas'];
/** Les points des trajets à l'écran, au plus tous les 6 px : [le trajet choisi, les autres]. Pour poser les étiquettes à côté. */
function pointsVisibles(cadre) {
  const choisi = traceDe(choixId), points = r => {
    const out = []; let a = null;
    for (const p of allege(r.pts)) {
      const c = carte.latLngToContainerPoint(p), b = [c.x + cadre.left, c.y + cadre.top];
      if (a && Math.max(a[0], b[0]) > cadre.left && Math.min(a[0], b[0]) < cadre.right && Math.max(a[1], b[1]) > cadre.top && Math.min(a[1], b[1]) < cadre.bottom) {
        const n = Math.min(400, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6));
        for (let i = 1; i <= n; i++) out.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
      }
      a = b;
    }
    return out;
  };
  return [choisi ? points(choisi) : [], [...new Set(proposes.map(traceDe))].filter(r => r && r !== choisi).flatMap(points)];
}
/** La place que prend une étiquette autour de son point, de chaque côté : mesurée une fois par texte, puis calculée (3.67.0). La mesurer à
 *  chaque essai refaisait la mise en page des dizaines de fois par déplacement de la carte. `cle` : ce qui change son allure. Mesurée
 *  autour du repère lui-même : la carte peut bouger encore, et une mesure décalée restait (3.67.1 : deux étiquettes l'une sur l'autre). */
function gabarit(cle, el, texte) {
  if (!gabarits.has(cle)) {
    const g = {}, tenir = el.className, b = el.getBoundingClientRect(), P = { x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2 };
    el.classList.remove('muet');
    for (const cote of COTES) {
      el.classList.remove(...COTES.map(c => `et-${c}`)); el.classList.add(`et-${cote}`);
      const r = texte.getBoundingClientRect();
      g[cote] = { left: r.left - P.x, right: r.right - P.x, top: r.top - P.y, bottom: r.bottom - P.y };
    }
    el.className = tenir;
    if (!(g.droite.right > g.droite.left)) return g;   // carte cachée : rien à garder
    gabarits.set(cle, g);
  }
  return gabarits.get(cle);
}
function placerEtapes() {
  if (!carte) return;
  const zone = document.getElementById('carte'), boite = el => el.getBoundingClientRect();
  const touche = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  // Obstacles : départ et arrivée, panneaux 110, attribution et zoom, ce qui recouvre la carte (en-tête, recherche, panneau des trajets), puis chaque repère placé.
  const dessus = [...document.querySelectorAll(ecranLarge() ? 'main, #vignette' : '#f, .poignee')].map(boite);
  const pris = [...zone.querySelectorAll('.etiquette, .panneau110, .coupe-carte, .leaflet-control')].map(boite).concat(dessus);
  const cadre = boite(zone), dedans = r => r.left >= cadre.left && r.right <= cadre.right && r.top >= cadre.top && r.bottom <= cadre.bottom;
  const libre = (r, e = null) => dedans(r) && !pris.some(p => (!e || p.de !== e) && touche(r, p));
  const bouts = [...zone.querySelectorAll('.bout')].map(boite), lisible = (r, e) => libre(r, e) && !bouts.some(p => touche(r, p));   // un texte ne cache ni le départ ni l'arrivée
  // Ce que cache une étiquette : les points des trajets qu'elle recouvre, ceux du trajet choisi comptés trois fois.
  const [chemin, voisins] = pointsVisibles(cadre), sur = (l, r) => l.reduce((n, [x, y]) => n + (x > r.left - 4 && x < r.right + 4 && y > r.top - 4 && y < r.bottom + 4), 0);
  const cache = r => 3 * sur(chemin, r) + sur(voisins, r), trop = Math.max(6, 0.3 * chemin.length);   // un dixième du trajet choisi
  const place = p => { const c = carte.latLngToContainerPoint(p); return { x: c.x + cadre.left, y: c.y + cadre.top }; };
  const autour = (g, P) => ({ left: g.left + P.x, right: g.right + P.x, top: g.top + P.y, bottom: g.bottom + P.y });
  const point = (P, r = 5) => ({ left: P.x - r, right: P.x + r, top: P.y - r, bottom: P.y + r });   // .etape-p, 10 px ; 30 px pour une station
  // Une pompe se voit toujours (3.130.0) : sa place est prise d'avance, seule son étiquette peut manquer.
  for (const e of reperes) if (e.pompe) pris.push({ ...point(place(e.ps[0]), 15), de: e });
  // « et- » : .haut est l'en-tête de la page (3.63.1). Sans place, pas d'étiquette.
  const tourner = (el, cote) => { el.classList.remove(...COTES.map(c => `et-${c}`), 'muet'); el.classList.add(cote ? `et-${cote}` : 'muet'); };
  for (const e of reperes) {
    const el = e.m.getElement();
    if (!el) continue;
    // Le premier côté qui ne cache aucun trajet ; à défaut, celui qui en cache le moins. Sans place pour la route et la ville, la ville seule.
    const t = el.querySelector('.etape-t');
    let ok = null;
    for (const court of e.ref ? [false, true] : [false]) {
      if (ok && ok.gene <= trop) break;
      ok = null; el.classList.toggle('court', court);
      const g = gabarit(`${el.classList.contains('pris') ? 'P' : el.classList.contains('pompe') ? 'p' : court ? 'c' : ''}${t.innerHTML}`, el, t);
      chercher: for (const p of e.ps) {
        const P = place(p), n = point(P);
        if (e.pompe ? !dedans(n) || dessus.some(x => touche(n, x)) : !libre(n)) continue;
        for (const cote of COTES) {
          const r = autour(g[cote], P);
          if (!lisible(r, e)) continue;
          const gene = cache(r);
          if (!ok || gene < ok.gene) ok = { p, cote, gene, n, r };
          if (!gene) break chercher;
        }
      }
    }
    if (ok && ok.gene > trop) ok = null;
    if (ok) { e.m.setLatLng(ok.p); pris.push(ok.n, ok.r); }
    tourner(el, ok && ok.cote);
  }
}

// « Lieu-dit, Commune (56) » : le lieu, puis sa commune dessous. Une seule ligne prendrait la largeur d'un téléphone (3.59.0).
function surDeuxLignes(nom) {
  const i = parseLatLon(nom) ? -1 : nom.lastIndexOf(', ');
  return i < 0 ? [nom] : [nom.slice(0, i), nom.slice(i + 2)];
}

// Largeur d'une étiquette de la carte : texte en 600 14 px (--t-s ; calculée en 13 jusqu'à la 3.67.1, un nom dépassait), 8 px de marge de chaque côté.
const regle = document.createElement('canvas').getContext('2d');
const largeurs = new Map(), gabarits = new Map();   // mesures gardées, refaites quand la police arrive
document.fonts?.addEventListener?.('loadingdone', () => { largeurs.clear(); gabarits.clear(); });
function largeurEtiquette(t, px = 14) {
  t = String(t);
  if (!largeurs.has(t)) {
    if (!largeurs.size) regle.font = `600 100px ${getComputedStyle(document.body).fontFamily}`;
    largeurs.set(t, regle.measureText(t).width / 100);
  }
  return largeurs.get(t) * px + 16;
}
// Marges du cadrage : la carte est sous la barre de recherche et le panneau des trajets. cadrerNoms y ajoute la place des noms.
// Centre de la partie visible de la carte (hors panneau, recherche, vignette), en pixels de la carte.
function centreVisible() {
  const { paddingTopLeft: [g, h], paddingBottomRight: [d, b] } = marges(), t = carte.getSize();
  return L.point((g + t.x - d) / 2, (h + t.y - b) / 2);
}
const LEVRE = 24;   // téléphone : la carte continue sous l'arrondi du panneau
function marges() {
  // Écran large : la vignette du graphique occupe le coin en bas à droite ; les trajets passent au-dessus.
  const vig = $('vignette').hidden ? 0 : Math.max(0, $('carte').getBoundingClientRect().bottom - $('vignette').getBoundingClientRect().top - 12);
  if (ecranLarge()) return { paddingTopLeft: [$('f').closest('main').getBoundingClientRect().right + 24, 24], paddingBottomRight: [24, 24 + vig] };
  const h = $('carte').clientHeight, bas = Math.max(...[$('f').classList.contains('replie') ? 'plaque' : 'f', 'st'].map(id => $(id).getBoundingClientRect().bottom));
  return { paddingTopLeft: [16, Math.min(Math.max(16, bas + 8), h * 0.6)], paddingBottomRight: [16, LEVRE + 36] };   // le point du bas et son nom au-dessus de l'attribution
}

/** Le recommandé d'un cran, même après un choix à la main : pastille, ou son tracé sur la carte. */
function prendreCran(c) {
  finVisee();
  cran = c; limiteAuto = true; choixMain = -1; render();
  if (cadrageLibre) retrouverTrajet();
}
/** Choisit un trajet (graphique, liste) : la carte du résultat, la carte et Maps suivent. Le recommandé, lui, rend la main à l'appli.
 *  `surPlace` : sans remonter à la carte du résultat. */
function choisir(id, surPlace = false) {
  finVisee(); limiteAuto = id === recoId; choixMain = limiteAuto ? -1 : id;
  render(); if (cadrageLibre) retrouverTrajet();
  if (!surPlace) defilerDoux(behavior => scrollTo({ top: versCadre('.dist'), behavior }));   // le résultat, qui vient de changer
}

// ---------- Exploration approfondie (automatique, à chaque recherche) ----------
// Avancement de la recherche puis de l'exploration : texte et barre dans la plaque du trajet, en haut ; pendant
// l'exploration, « Arrêter » est l'icône ■ de la plaque. Le panneau des résultats ne bouge donc pas : « Ouvrir dans
// Maps » reste à l'écran sur un petit téléphone, et ne se dérobe pas sous le doigt quand l'avancement disparaît.
// Une route, une voiture, un drapeau (3.37.0, retour d'utilisateurs : dès la première seconde, on croyait que c'était fini).
const VOITURE = '<svg class="voiture" viewBox="0 0 40 20" aria-hidden="true"><path class="phare" d="M38 11l22-5v11l-22-3z"/><path class="caisse" d="M2 15v-4c0-1.4 1-2.4 2.4-2.6l4.8-.7 4.2-4.4c.6-.6 1.4-.9 2.2-.9h8.6c.9 0 1.7.4 2.3 1l4.2 4.4 5 .9c1.4.3 2.3 1.3 2.3 2.7V15z"/><path class="vitre" d="M12 8l3.3-3.4h3.9V8zM21 4.6h3.3L27.5 8H21z"/><circle class="roue" cx="10" cy="15.5" r="3.5"/><circle class="roue" cx="30" cy="15.5" r="3.5"/></svg>';
const DRAPEAU = '<svg class="arrivee" viewBox="0 0 16 20" aria-hidden="true"><path class="mat" d="M2 1v18"/><path class="toile" d="M2 2h12v9H2z"/><path class="damier" d="M2 2h3v3H2zM8 2h3v3H8zM5 5h3v3H5zM11 5h3v3h-3zM2 8h3v3H2zM8 8h3v3H8z"/></svg>';
/** Pose l'avancement dans `el` sans recréer la barre : la voiture glisse d'un point à l'autre, la route défile sans à-coup. */
function poserBarre(el, a) {
  if (!a) { el.innerHTML = ''; return; }
  if (!el.querySelector('.route-barre')) el.innerHTML = `<div class="avance-txt"><span class="phases"></span><span class="pc"></span></div><div class="route-barre" role="progressbar" aria-valuemin="0" aria-valuemax="100"><span class="route"></span><span class="fait"></span>${DRAPEAU}${VOITURE}</div>`;
  const b = el.querySelector('.route-barre');
  el.querySelector('.phases').innerHTML = a.txt; el.querySelector('.pc').textContent = `${a.pc} %`;
  b.setAttribute('aria-valuenow', a.pc); b.style.setProperty('--p', a.pc / 100); b.classList.toggle('arrive', !!a.fin);
}
let compte = 0;   // nombre de trajets comparés, repris dans la ligne d'avancement
// Au-dessus de la barre : le nombre de trajets comparés, le même qu'en titre du graphique, puis l'étape en cours et son compte (« Itinéraires 2/6 »)
// (3.143.0, choix de l'auteur ; depuis la 3.0.0, toutes les étapes à venir, sur deux lignes une fois plié). La barre suit l'étape en cours.
const PHASES = { iti: 'Itinéraires', comb: 'Combinaisons', etap: 'Étapes', colle: 'Recollage', peage: 'Péages exacts', expl: 'Exploration', coupe: 'Sorties-rentrées', trafic: 'Trafic' };
let course = null;      // du premier au dernier temps d'une recherche : { temps, pc, fin }
const ARRIVEE_MS = 1600;   // la voiture au drapeau, avant que la barre s'efface
function blocAvancement() {
  const cpt = {};
  let pc = null;
  if (rech.etat === 'encours') {
    pc = ['rech', rech.fait / Math.max(1, rech.total)];
    cpt[rech.cle] = rech.compte || '';
  } else if (expl.etat === 'encours') {
    pc = ['expl', expl.fait / Math.max(1, expl.total)];
    if (expl.cle === 'coupe') cpt.coupe = expl.compte || ''; else cpt.expl = '';
  }
  if (tt.encours && tt.total) {
    cpt.trafic = `${Math.min(tt.fait + 1, tt.total)}/${tt.total}`;
    pc ??= ['tt', tt.fait / tt.total];
  }
  // « pret » : la recherche vient de finir, l'exploration part dans la foulée (sans elle, l'étape passe à « fini »).
  const occupee = rech.etat === 'encours' || expl.etat === 'encours' || expl.etat === 'pret', t = performance.now();
  if (pc === null && !enCours()) {
    // Fini : la voiture arrive au drapeau, puis la barre s'efface. Arrêtée à la main, elle s'efface tout de suite.
    if (!course || rech.etat === 'aucune' || rech.arretee || expl.stop || tt.arret === 'stop') { course = null; return null; }
    if (!course.fin) { course.fin = t; setTimeout(majAvancement, ARRIVEE_MS + 50); }
    if (t - course.fin > ARRIVEE_MS) { course = null; return null; }
    return { pc: 100, txt: '', fin: true };
  }
  if (!course || course.fin) course = { pc: 0, temps: [...(rech.etat === 'encours' ? ['rech'] : []), ...(occupee ? ['expl'] : []), ...(cleTT && !tt.arret || tt.encours ? ['tt'] : [])] };
  if (pc) course.pc = Math.min(99, avancement(course.temps, ...pc, course.pc));
  const n = compteTxt(trouves().length);
  const txt = (n && `<span class="ph en">${n}</span>`) + Object.keys(PHASES).filter(k => k in cpt).map(k => `<span class="ph">${PHASES[k]}${cpt[k] && ` ${cpt[k]}`}</span>`).join('');
  return { pc: course.pc, txt };
}
// Bilan, en bas de la liste : une ligne courte (décision du 9 décembre 2026), « 324 trajets comparés »,
// la preuve de tout ce qui a été cherché ; le graphique ne montre que ceux qui restent en lice. « · exploration arrêtée »
// et « · 2 échecs » seulement s'il y a lieu. Plus de durée ni de sort de l'exploration : ses trouvailles sont annoncées
// dans l'avancement (« · 2 nouveaux »). Le bouton « Explorer encore » est retiré en v1.59.2 (l'exploration démarre seule).
const RAPPEL = '<span class="rappel"><b>Pour consommer moins</b> : lever le pied tôt, pneus bien gonflés, clim limitée, moteur coupé à l\'arrêt, ni coffre ni barres de toit inutiles, voiture entretenue et peu chargée.</span>';   // demande de l'auteur (3.99.0, 3.100.0)
function blocBilan() {
  let h = '';
  if (rech.etat === 'fini' && expl.etat !== 'encours') {
    const bouts = [compteTxt(compte)];
    const nTT = routes.filter(r => r.trafic).length;
    if (nTT) bouts.push("trafic pris en compte");   // « N avec trafic » se lisait « N embouteillés » (2.0.1) ; une ligne dès 412 px
    if (tt.arret && !(tt.arret === 'stop' && (rech.arretee || !cleTT))) bouts.push({ quota: 'quota TomTom atteint', cle: 'clé TomTom refusée', reseau: 'trafic indisponible', stop: 'trafic arrêté' }[tt.arret]);
    if (rech.arretee) bouts.push('recherche arrêtée');
    else if (expl.etat === 'fini' && expl.stop) bouts.push('exploration arrêtée');
    if (rech.echecs) bouts.push(`${rech.echecs} échec${pluriel(rech.echecs)}`);
    h = `<span>${bouts.join(' · ')}</span>${RAPPEL}`;
  }
  return `<div id="bilan" class="avance-txt">${h}</div>`;
}
// Écran allumé pendant la recherche, du clic sur « Comparer » à la fin de l'exploration et du trafic : verrouillé, le
// téléphone met la page en pause et la recherche s'arrête (idée de l'auteur, 2.14.0). API Wake Lock (Chrome, Safari et
// Firefox récents) ; sans elle, ou si le téléphone refuse (économie de batterie), rien ne change. Rendue 3 s après la
// fin : le trafic suit l'exploration de près. Elle tombe quand la page est cachée : redemandée au retour.
let eveil = null, eveilT = 0;
// En route aussi, tant que l'appli est affichée (3.144.0, demande de l'auteur).
const occupe = () => $('go').disabled || rech.etat === 'encours' || expl.etat === 'encours' || tt.encours || !!feuilleLancee();
async function majEveil() {
  if (!('wakeLock' in navigator)) return;
  if (occupe()) {
    clearTimeout(eveilT); eveilT = 0;
    if (eveil || document.visibilityState !== 'visible') return;
    eveil = 'demande';   // une demande à la fois
    try {
      const v = await navigator.wakeLock.request('screen');
      v.addEventListener('release', () => { if (eveil === v) eveil = null; });
      eveil = v;
      if (!occupe()) majEveil();   // fini pendant la demande
    } catch (e) { eveil = null; }
  } else if (eveil && eveil !== 'demande' && !eveilT) {
    eveilT = setTimeout(() => { eveilT = 0; if (!occupe() && eveil && eveil !== 'demande') { const v = eveil; eveil = null; v.release().catch(() => {}); } }, 3000);
  }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') majEveil(); });

const enCours = () => rech.etat === 'encours' || expl.etat === 'encours' || expl.etat === 'pret' || tt.encours;
/** « Arrêter » : tout s'arrête après la requête en cours ; les trajets déjà trouvés restent, sans les étapes suivantes,
 *  sauf les péages exacts (prix justes). */
function arreter() {
  if (rech.etat === 'encours') rech.stop = true;
  if (expl.etat === 'encours' || expl.etat === 'pret') expl.stop = true;
  tt.arret ||= 'stop';   // le recalcul avec le trafic ne part pas, ou s'arrête
  majAvancement();
}
/** L'avancement au fil des réponses : dix fois par seconde au plus. */
function avancer() { avancer.t ||= setTimeout(() => majAvancement(), 100); }
function majAvancement(seul = true) {   // `seul` : hors d'un affichage complet, qui tient déjà la place de ce qu'on lit
  clearTimeout(avancer.t); avancer.t = 0;
  const lu = seul ? reperesLecture() : [], a = blocAvancement();
  poserBarre($('avancement'), a); titrerNuage();
  // Résultat provisoire : prix, bouton, graphique et carte bougent tant que ça cherche (styles.css, body.cherche).
  document.body.classList.toggle('cherche', enCours());
  const p = $('crans'); if (p && p.dataset.etat !== etatResultat()) renderBientot();   // les montants arrivent, puis les pastilles pareilles se rejoignent
  // La même, épinglée en haut de l'écran quand la plaque en est sortie, avec « Arrêter » tant que quelque chose tourne :
  // recherche, exploration ou trafic (3.3.1 ; avant, pendant l'exploration seulement).
  const arretable = enCours();
  if (!a) $('epingle').innerHTML = '';
  else if (!$('epingle').firstChild) $('epingle').innerHTML = `<div class="ep-barre" aria-hidden="true"></div><button type="button" class="icone" data-stop aria-label="Arrêter">${$('stopx').innerHTML}</button>`;
  if (a) { poserBarre($('epingle').firstChild, a); $('epingle').lastChild.hidden = !arretable; }
  $('stopx').hidden = !arretable;
  const el = $('bilan'); if (el) el.outerHTML = blocBilan();
  recaler(lu);
  majEveil();
}

// Ce qu'on lit ne bouge pas quand la liste est refaite (exploration, trafic : toutes les 400 ms au plus). La liste est
// réécrite d'un bloc : l'ancrage du navigateur perd son repère et la carte lue glissait de plusieurs centaines de pixels
// (retour d'essai du 11 décembre 2026). On note la place des premiers éléments lus (cartes des trajets, synthèse,
// graphique), puis on rétablit celle du premier encore là. Pas pendant un défilement lancé par l'appli (remonter, aller
// à un trajet) : il serait interrompu.
function defilerDoux(fn) { defileAppli = performance.now() + 900; fn(matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'); }
function reperesLecture() {
  if (scrollY < 1 || performance.now() < defileAppli) return [];
  const haut = Math.max(0, ...[$('epingle'), $('poignee')].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect().bottom)), out = [], coupes = [];
  for (const li of $('list').children) {
    if (li.hidden) continue;
    const r = li.getBoundingClientRect();
    if (r.bottom <= haut) continue;
    if (r.top > innerHeight) break;
    const sel = li.dataset.i !== undefined ? `.tr[data-i="${li.dataset.i}"]` : ['synth', 'bilan-li'].filter(c => li.classList.contains(c)).map(c => '.' + c)[0];
    if (sel) (r.top >= haut ? out : coupes).push({ sel, top: r.top });
  }
  return [...out, ...coupes];   // d'abord ce qui commence à l'écran : la synthèse à moitié sortie ne sert de repère qu'en dernier
}
function recaler(reperes) {
  for (const { sel, top } of reperes) {
    const li = $('list').querySelector(`:scope > ${sel}`);
    if (!li || li.hidden) continue;
    const d = li.getBoundingClientRect().top - top;
    if (Math.abs(d) >= 1) scrollBy({ top: d, behavior: 'instant' });
    return;
  }
}

// Plan d'exploration des trajets trouvés, calculé une fois par recherche (40 ms et plus : il était refait trois fois).
// Pendant l'exploration, les trajets arrivent en rafale (morceaux déjà connus) : un affichage toutes les 400 ms au plus.
function renderBientot(neufs = false, delai = 400) {   // `neufs` : des trajets sont arrivés, à trier d'abord
  if (neufs) triVu = '';
  if (renderBientot.t) return;
  renderBientot.t = setTimeout(() => render(), delai);
}
/** Au fil de la recherche (3.67.0) : le classement tout de suite, la suite en dépend (quels péages lire) ; l'écran, quatre fois par seconde
 *  au plus. Quand tout est déjà en mémoire, les réponses arrivent en rafale : l'écran était refait quarante fois pour rien. */
const DESSIN_MS = 250;
function renderEnCours() {
  if (!render.vu) return render();
  render(false); renderBientot(false, Math.max(0, render.vu + Math.max(DESSIN_MS, 4 * render.duree) - performance.now()));   // téléphone lent : moins souvent
}

async function explorer() {
  const moi = expl = { etat: 'encours', cle: 'expl', fait: 0, total: moteur.cout(morceaux), stop: false }, m = moteur;
  const enCours = () => expl === moi && !moi.stop;
  render();
  let vus = m.maj;
  for await (const x of m.exploration()) {
    if (!enCours()) break;
    if (m.maj > vus) { vus = m.maj; renderBientot(true); }
    if (x.fini) break;
    await prixSur(enCours, 'crans');
  }
  // Les morceaux de l'exploration, recollés à leur tour (recoller.js) : aucune requête.
  if (enCours()) { for await (const x of m.recollage()) if (x.fini) break; routes = ranger(m.trouves); render(); }
  // Limitations de vitesse et péages des autres trajets trouvés (le plus souvent déjà connus : mêmes autoroutes), puis les tickets
  // coupés, une seule fois, à la fin (3.78.0).
  for (const finition of FINITIONS) {
    const t0 = moi.total, f0 = moi.fait;
    if (enCours()) await finition(enCours, (lus, n, part) => { moi.cle = finition === lireTraces ? 'expl' : 'coupe'; moi.compte = `${lus + 1}/${n}`; moi.total = t0 + n; moi.fait = f0 + lus + part; avancer(); });
  }
  if (expl === moi) { moi.etat = 'fini'; render(); }
}

// Attributs réels du tracé (OpenStreetMap, lus par le serveur d'itinéraires, cost.js segmentsTrace) : limitations de
// vitesse pour le jumeau « à 110 » (a110Limites) et vrais km payants (peagesExacts). Une requête par morceau de 180 km
// au plus (cost.js decoupe) qui contient un segment utile pas encore connu : autoroute (si assez longue pour un
// jumeau) ou tronçon payant. Les trajets qui partagent une route partagent le cache (même tracé, mêmes points).
// En cas d'échec, les estimations restent : vitesse moyenne pour le jumeau, péage par manœuvre.
let segs = new Map();   // segment du tracé (« lat,lon>lat,lon ») → {v: limitation, t: payant, a: autoroute}
const cleSeg = (pts, i) => `${pts[i]}>${pts[i + 1]}`;
const indicesSegs = list => (list || []).flatMap(h => Array.from({ length: Math.max(0, h.i1 - h.i0) }, (_, k) => h.i0 + k));
// Petit trajet (sous une heure ; 4.0 bêta : le quotidien seul) : tout le tracé est lu, pour classer ville et route d'après les limitations et compter
// les feux et les ronds-points (cost.js villeLimites).
const segsUtiles = r => (petit && r.rv ? r.pts.slice(1).map((_, i) => i)
  : [...new Set([...(r.hwKm >= MIN_KM_110 ? indicesSegs(r.hw) : []), ...indicesSegs(r.peages)])]);
const manque = (r, u, a, b) => u.some(i => i >= a && i < b && !segs.has(cleSeg(r.pts, i)));
// Tout est-il connu ? `segs` ne fait que grandir : chaque trajet reprend au premier segment qui lui manquait, au lieu de tout
// relire à chaque question (3.58.0 : des centaines de trajets, à chaque lecture, bloquaient l'écran).
const lectures = new WeakMap();   // trajet → {de : ce dont dépend la liste, u : segments utiles, n : ceux déjà connus, cle : le prochain}
function lecture(r) {
  let l = lectures.get(r);
  const de = [segs, petit, r.hw, r.peages, r.hwKm];
  if (!l || l.de.some((x, i) => x !== de[i])) lectures.set(r, l = { de, u: segsUtiles(r), n: 0, cle: '' });
  while (l.n < l.u.length && segs.has(l.cle ||= cleSeg(r.pts, l.u[l.n]))) { l.n++; l.cle = ''; }
  return l;
}
const toutLu = r => { const l = lecture(r); return l.n === l.u.length; };
// Seuls les trajets qui comptent sont lus (escalier, autres choix, 10 premiers écartés : trafic.js aRecalculer),
// un par un, l'escalier d'abord ; le classement est refait après chaque lecture (un trajet peut y entrer). Les
// autres gardent les estimations (2.0.2 : avant, tous les trajets, et la recherche traînait sans dire pourquoi).
const traceLue = r => r.exact || r.lu || toutLu(r);
// La carte des autoroutes (autoroutes.js, 3.79.0) : péages et limitations de France, gardés dans l'appli. Presque plus rien à demander au
// serveur : il ne reste que l'étranger, une section neuve, et les petits trajets (feux et ronds-points).
let carteAuto = null, carteDemandee = false, passes = new WeakSet();   // trajets déjà passés sur la carte
function demanderCarte() {
  if (carteAuto || carteDemandee) return;
  carteDemandee = true;
  charger('autoroutes-data.js').then(m => { carteAuto = lireAutoroutes(m.AUTOROUTES); }).catch(() => { carteDemandee = false; });
}
/** Pour la recherche (3.98.0) : la carte segment par segment, ou null tant qu'elle n'est pas chargée. Sans péage annoncé, rien à lire. */
const lirePeages = r => (!(r.peages && r.peages.length) ? [] : carteAuto ? attributs(r, [...indicesSegs(r.hw), ...indicesSegs(r.peages)], carteAuto).at : null);
/** Ce que la carte dit du trajet `r` : une fonction segment → attributs, ou null si elle ne le connaît pas en entier (ce qu'elle sait sert quand même). */
function parCarte(r) {
  if (!carteAuto || petit || passes.has(r)) return null;
  passes.add(r);
  const u = segsUtiles(r);
  if (!u.length) return null;
  const { at, reste } = attributs(r, u, carteAuto);
  if (!reste.length) return i => at[i];
  at.forEach((x, i) => { const cle = cleSeg(r.pts, i); if (!segs.has(cle)) segs.set(cle, x); });
  return null;
}
async function exactifier() {   // trajets connus de la carte, ou dont tous les segments utiles sont lus (parfois avec un autre trajet)
  let n = 0, t = performance.now();
  for (const r of [...routes]) {
    if (performance.now() - t > TRANCHE) { await sleep(0); t = performance.now(); }
    if (petit && r.exact && r.rv && !r.arrets) r.exact = r.lu = false;   // devenu petit trajet : tout son tracé est à lire
    if (r.exact) continue;
    let at = parCarte(r);
    if (!at) {
      if (!toutLu(r) || !lecture(r).u.length) continue;
      const connus = new Map(); at = i => { if (!connus.has(i)) connus.set(i, segs.get(cleSeg(r.pts, i))); return connus.get(i); };   // chaque segment est demandé trois fois
    }
    if (r.hw && r.hw.length) r.a110 = a110Limites(r, i => (at(i) || {}).v || 0);
    if (r.peages && r.peages.length) { r.toll0 ??= r.tollKm; Object.assign(r, peagesExacts(r, at)); delete r.ouvrages; delete r.tickets; delete r.coupes; }
    const m = refsExactes(r, at);   // « N1014 » qui roule sur l'A14 : pastilles et feuille de route
    if (m.troncons !== r.troncons) { Object.assign(r, m); }
    if (petit && r.rv) { const v = villeLimites(r, at); Object.assign(r, { villeKm: v.villeKm, routeKm: v.routeKm, arrets: { feux: v.feux, ronds: v.ronds } }); }
    r.exact = true; delete r.j110; n++;   // ponts, tunnels et jumeau refaits au prochain affichage
  }
  return n;
}
const LUS_PETIT = 12;   // trajets retirés lus en plus sur un petit trajet : une requête chacun, une par seconde
/** avance(lus, total, part du trajet en cours) : le total grandit si le classement fait entrer un trajet. `essentiel` :
 *  seulement le trajet recommandé et le plus rapide (prixSur) ; 'crans' : ceux des quatre pastilles. */
async function lireTraces(actif, avance, essentiel = false) {
  let lus = 0;
  for (;;) {
    if (!actif()) return;
    if (await exactifier()) renderEnCours();   // nouveau classement (dernierClassement)
    if (!dernierClassement) return;
    const { rows, k } = dernierClassement, liste = aRecalculer(rows, k, traceLue, undefined, petit ? LUS_PETIT : 0)   // petit trajet : les retirés aussi, au même tarif que les autres
      .filter(r => !essentiel || [k.choix, k.rapide, ...(essentiel === 'crans' ? k.crans || [] : [])].some(j => (rows[j].r.src || rows[j].r) === r));
    if (!liste.length) return;
    const r = liste[0], { u } = lecture(r), bouts = decoupe(r.pts).filter(([a, b]) => manque(r, u, a, b));
    for (const [n, [a, b]] of bouts.entries()) {
      avance(lus, lus + liste.length, n / bouts.length);   // un long trajet : plusieurs requêtes, la barre avance
      if (!actif()) return;
      if (!manque(r, u, a, b)) continue;   // déjà connu (le morceau précédent a pu le couvrir)
      const bout = r.pts.slice(a, b + 1);
      try { segmentsTrace(await valhalla(() => traceSegments(encode(bout))), bout).forEach((x, i) => segs.set(cleSeg(bout, i), x)); }
      catch (err) { /* indisponible : les estimations restent pour ce trajet */ }
    }
    r.lu = true; lus++;
  }
}

/** Le prix sûr d'abord (3.35.0) : dès les premiers trajets, puis chaque fois que le recommandé change, ses vrais péages
 *  passent avant la suite de la recherche. Avant, un prix estimé, parfois sur une autre route, restait affiché une
 *  minute. Pendant l'exploration, ceux des quatre pastilles ; les autres attendent la fin (3.78.0). */
const prixSur = (actif, quoi = true) => lireTraces(actif, () => {}, quoi);

// Tickets coupés (2.19.0, tickets.js) : pour les trajets qui comptent (escalier, autres choix, 3 premiers écartés),
// un par un, après les péages exacts, les échangeurs où sortir payer et reprendre un ticket ferait gagner assez. Le
// détour de chacun est demandé au serveur (boucle sortie-retour, puis trajet direct, à la suite dans la même requête depuis la
// 3.78.0), une fois par échangeur et par sens pour toute la recherche ; COUPES_VERIF échangeurs au plus par trajet.
const COUPES_VERIF = 6;
let detours = new Map();   // échangeur et sens (tickets.js coupesSuite, cle) → {min, km, p}, ou null si refusé
const coupesVues = r => !(r.tickets && r.tickets.length) || r.coupes !== undefined;
async function verifierCoupe(r, sc, c) {
  const s = sc.find(x => x.options.some(o => o.coupes.includes(c)));
  const i0 = r.peages[s.troncons[0]].i0, i1 = Math.min(r.peages[s.troncons.at(-1)].i1, r.pts.length - 1);
  let best = null;
  for (const q of c.pos.slice(0, 2)) {   // un nom de grille couvre parfois deux échangeurs voisins
    const [A, B] = appuis(r.pts, q.seg, i0, i1);
    try {
      const arret = l => ({ ...l, type: 'break' }), trip = await valhalla(() => routeLieux([arret(A), { lat: q.p[0], lon: q.p[1], type: 'through', search_filter: { exclude_toll: true } }, arret(B), arret(A), arret(B)]));
      const [boucle, , direct] = trip.legs.map(l => ({ ...trip, legs: [l], summary: l.summary }));   // au milieu, le retour de B à A
      const d = lireBoucle(boucle, direct, q.p);
      if (d && (!best || d.min < best.min)) best = d;
    } catch (err) { /* pas de boucle, ou serveur indisponible : cette position est écartée */ }
  }
  return best;
}
async function couperTickets(actif, avance = () => {}) {
  let faits = 0;
  for (;;) {
    if (!actif() || !$('coupe').checked || court || !dernierClassement || !reseauGares) return;   // option coupée ou trajet quotidien : aucune requête
    const { rows, k } = dernierClassement, liste = aRecalculer(rows, k, coupesVues, 3);
    if (!liste.length) return;
    const r = liste[0], tickets = r.tickets, sc = coupesTrajet(r, reseauGares, new Set(r.ouvrages.map(o => o.i)));
    let options;
    for (let n = 0; ;) {
      const ch = choisirCoupes(sc, reseauGares, cle => detours.get(cle), [seuil, Math.max(seuil, SEUIL_MAX)]);   // Max accepte des coupes que les autres refusent (3.46.1)
      if (!ch.aVerifier.length || n >= COUPES_VERIF) { options = ch.options; break; }
      for (const [j, c] of ch.aVerifier.entries()) {
        avance(faits, faits + liste.length, Math.min(0.9, (n + j) / COUPES_VERIF));
        if (!actif()) return;
        if (!detours.has(c.cle)) detours.set(c.cle, await verifierCoupe(r, sc, c));
      }
      n += ch.aVerifier.length;
    }
    if (r.tickets !== tickets) continue;   // péages refaits entre-temps : on recommence avec les nouveaux tickets
    r.coupes = options; delete r.j110; faits++;   // jumeaux refaits au prochain affichage
    renderEnCours();
  }
}

// Dernières étapes, à la fin de l'exploration et après le trafic : péages exacts, puis tickets coupés (qui en dépendent).
const FINITIONS = [lireTraces, couperTickets];

const HORS_LIGNE = 'hors ligne', ARRET = 'arrêt', SANS_POSITION = 'sans position', MEME_LIEU = 'même lieu';

// Vent prévu à l'heure de passage, en parallèle des itinéraires ; sans lui, le calcul se fait sans vent.
function demanderVent(a, b) {
  const n = ++ventN, t0 = depart ? +depart : Date.now(); vent = null;
  ventPrevu(a, b, depart && t0).then(json => { if (n !== ventN || !json) return; vent = { json, t0 }; if (routes.length) render(); });
}
// Quand (3.62.0) : « Maintenant », ou un jour et une heure, de départ ou d'arrivée (3.147.0). `#jour` vide : maintenant.
let arriver = false;
const CRAN_PX = 14, cranH = () => Math.round((lireHeure($('heure').value) ?? 480) / PAS_H);   // la réglette : un cran, dix minutes
$('reglette').innerHTML = Array.from({ length: 1440 / PAS_H }, (_, i) => `<i${i % (60 / PAS_H) ? '' : ` data-h="${i / (60 / PAS_H)} h"`}></i>`).join('');
function poserHeure(n, glisser = true) {
  n = Math.min(1440 / PAS_H - 1, Math.max(0, n));
  $('heure').value = `${String(Math.floor(n * PAS_H / 60)).padStart(2, '0')}:${String(n * PAS_H % 60).padStart(2, '0')}`; $('heure-t').textContent = hTxt(n * PAS_H);
  if (glisser) $('reglette').scrollLeft = n * CRAN_PX;
}
/** Aujourd'hui, à une heure déjà passée : demain. */
function heurePassee() {
  const [auj, demain] = joursDepart();
  if ($('jour').value === auj.v && !departChoisi(auj.v, $('heure').value)) { $('jour').value = demain.v; }
}
let reposeT = 0;
$('reglette').addEventListener('scroll', () => {
  if (!$('reglette').offsetParent) return;
  const n = Math.round($('reglette').scrollLeft / CRAN_PX); if (n !== cranH()) { poserHeure(n, false); navigator.vibrate?.(n % (60 / PAS_H) ? 20 : 45); }   // un cran, un tic ; plus fort à l'heure pleine (Chrome)
  clearTimeout(reposeT); reposeT = setTimeout(heurePassee, 400);   // une fois la réglette posée
}, { passive: true });
$('quand').addEventListener('click', e => {
  const p = e.target.closest('[data-pas]'), b = e.target.closest('[data-quand]');
  if (p) { poserHeure(cranH() + +p.dataset.pas); heurePassee(); }
  if (!b) return;
  arriver = b.dataset.quand === 'arriver';
  if (!b.dataset.quand) $('jour').value = '';
  else if (!$('jour').value) { const h = heureProposee(arriver); $('jour').value = h.jour; $('heure').value = h.heure; }
  majQuand();
});
function majQuand() {
  const v = $('jour').value;
  $('jour').innerHTML = '<option value="" hidden></option>' + joursDepart().map(j => `<option value="${j.v}">${j.nom}</option>`).join('');
  $('jour').value = v; if ($('jour').selectedIndex < 0) $('jour').value = '';
  const m = !$('jour').value ? '' : arriver ? 'arriver' : 'partir';
  $('quand').hidden = !cleTT; $('heure-c').hidden = !m; for (const b of $('quand').querySelectorAll('[data-quand]')) b.setAttribute('aria-pressed', b.dataset.quand === m);
  poserHeure(cranH());
}
const quandChoisi = () => (cleTT ? departChoisi($('jour').value, $('heure').value) : null), cleQuand = () => { const d = quandChoisi(); return d ? `${arriver}${+d}` : ''; };
/** L'heure choisie passe aux résultats ; `min` : la durée à peu près, pour estimer le départ quand c'est l'arrivée qui est choisie. */
function poserQuand(min) {
  const d = lireQuand(); quandVu = cleQuand(); pour = d && arriver ? d : null;
  depart = pour ? new Date(Math.max(Date.now(), +pour - min * 6e4)) : d;
  $('pQuand').hidden = !d; $('pQuand').textContent = d ? `${pour ? 'Arriver' : 'Partir'} ${quandTxt(d)}` : '';
}
function lireQuand() {
  const d = quandChoisi();
  if (!d) $('jour').value = '';
  majQuand();
  return d;
}
$('jour').addEventListener('change', () => {   // « Aujourd'hui » à une heure passée : la prochaine qui va
  const h = heureProposee(arriver); if ($('jour').value === h.jour && !quandChoisi()) $('heure').value = h.heure;
  heurePassee(); majQuand();
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) majQuand(); });   // l'appli rouverte le lendemain : les jours suivent
// Même trajet, autre heure : les pistes restent, seuls le trafic et le vent sont redemandés.
function autreHeure() {
  if (cleQuand() === quandVu) return;
  poserQuand(Math.min(...routes.map(r => r.min))); parti = Date.now(); limiteAuto = true; choixMain = -1; if (depart) enRoute = false;
  demanderVent(ends.a, ends.b); oublierTT(); routes = ranger(trouves()); render();
}

async function run(e) {
  e.preventDefault();
  if (!profils.list.length) {   // garage vide : la question se montre, le reste de la saisie est gardé
    const g = $('garage'); g.classList.remove('appel'); void g.offsetWidth; g.classList.add('appel');
    g.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return;
  }
  fiche = ajoute = tousVus = false; majGarage();
  if (onglet === 'station') return trouverStation();
  if (!sta && !$('fermer').hidden && !$('f').classList.contains('replie') && routes.length && rech.etat === 'fini' && cleQuand() !== quandVu
    && $('from').value === avantModif.from && $('to').value === avantModif.to && !datee(ends.a) && !datee(ends.b)) { autreHeure(); avantModif = lireModif(); fermerModif(); return; }
  const st = $('st'), go = $('go'); st.className = ''; go.disabled = true; $('fermer').hidden = true;
  majEveil();   // tout de suite, dans le geste du clic
  clearTimeout(suggTimer.from); clearTimeout(suggTimer.to);
  for (const u of document.querySelectorAll('.sugg')) u.hidden = true;
  if (document.activeElement) document.activeElement.blur();   // referme le clavier du téléphone
  // `lieux` : ceux de cette recherche, une fois les résultats d'avant remplacés. « Modifier » permet d'en lancer une autre pendant qu'elle
  // tourne (3.67.2) : `ends` n'est plus `lieux`, et celle-ci s'efface sans toucher à la suivante.
  let defile = false, lieux = null;
  try {
    if (!navigator.onLine) throw new Error(HORS_LIGNE);
    st.textContent = 'Recherche des adresses…';
    let a = await lieuDe('from');
    if (!lieuSu('from') && !lieuSu('to')) await sleep(300);   // deux adresses à chercher : une pause entre les deux
    let b = await lieuDe('to');
    if (dkm([a.lat, a.lon], [b.lat, b.lon]) < 0.1) throw new Error(MEME_LIEU);
    const vrai = a;   // la position lue : `ancrer` la recule parfois d'un kilomètre
    [a, b] = ancrer(a, b); noterDeparts(a, b);
    majPrixDuJour(a);   // en parallèle des itinéraires
    choix = { from: a, to: b };
    store.set('vpt-od', { from: $('from').value, to: $('to').value, cfrom: a, cto: b }); $('ast-aide').hidden = true;
    garderTrajets(noterTrajet(trajets, a, b)); nommerPositions();
    poserQuand(dkm([a.lat, a.lon], [b.lat, b.lon])); parti = Date.now();   // un kilomètre à vol d'oiseau, une minute
    // En route sur le trajet lancé dans Maps (3.109.0) : ce qu'il en reste entre dans la comparaison, et la recherche part de la bonne chaussée.
    lancee = lance.lire(store.get(LKEY)); lanceR = null; enRoute = revenu = false; autreMieux = null;
    const suite = lancee && a.name === ICI && !depart ? lance.ou(lancee, vrai, b) : { etat: 'autre' };
    if (suite.etat === 'fini') { oublierLance(); majReprise(); }
    if (suite.etat === 'route') { a = suite.a; cran = lancee.cran; }
    demanderVent(a, b);
    limiteAuto = !limiteLien; limiteLien = false; maintenant = suite.etat === 'route'; choixMain = -1; dejaVus = new Set(); grisVus = new Map(); sansBac = false;
    compter('recherche'); demanderCarte();
    lieux = ends = { a, b }; grandAngle = false; routes = []; seq = 0; segs = new Map(); detours = new Map(); morceaux = avances; avances = new Map(); tt = nouveauTT(); dernierClassement = null; if (cleTT) etatCle(); vignetteOuverte = true; cartePleine(false);
    if (expl.etat === 'encours') expl.stop = true;   // une nouvelle recherche arrête l'exploration en cours
    fermerStation();
    expl = { etat: 'aucun' }; course = null;   // la barre repart de zéro
    pleinOuvert = sansStation = false; pleinPris = avantPlein = null; niveau = null;
    const moi = rech = { etat: 'encours', fait: 0, total: 20,   // total affiné en route
      cle: 'iti', compte: '' };
    // Un morceau de trajet : compté dans la barre s'il part vraiment au serveur ; plus rien ne part après « Arrêter ».
    const demander = async (...args) => {
      if (morceaux.has(cleMorceau(...args))) return morceau(...args);
      if (ends !== lieux || rech.stop || expl.stop) throw new Error(ARRET);
      const jauge = rech.etat === 'encours' ? rech : expl;
      try { return await morceau(...args); } finally { jauge.fait++; avancer(); }
    };
    const m = moteur = recherche(a, b, demander, { reglages: settings, pause: () => sleep(0), lire: lirePeages }), actif = () => ends === lieux && !rech.stop;
    let vus = 0;
    const montrer = async () => {   // affichage au fil de l'eau : la liste se remplit dès la première réponse
      vus = m.maj; routes = ranger(m.trouves);
      court = estCourt(routes); petit = estPetit(Math.min(...routes.map(dureeRef)));   // la carte des autoroutes en dépend, et passe avant le premier affichage
      await exactifier();
      if (ends !== lieux) return;
      if (!st.classList.contains('err')) st.textContent = '';   // l'avancement passe dans la synthèse
      $('res').hidden = false; $('fond').hidden = false;
      document.body.classList.add('resultats');
      $('pDep').textContent = a.name; $('pArr').textContent = b.name;
      // Aux premiers trajets seulement, on replie la saisie et les réglages (rouverts pendant la recherche, ils restent
      // ouverts : 2.16.3) et on remonte en haut : la carte et la synthèse.
      const premiers = !defile;
      if (premiers) { $('f').classList.add('replie'); $('regl').open = false; go.disabled = false; }
      if (premiers) render(); else renderEnCours();
      if (premiers) { defile = true; defilerDoux(behavior => scrollTo({ top: 0, behavior })); }
    };
    if (suite.etat === 'route') {   // avant tout le reste : le premier résultat affiché est déjà le bon
      st.textContent = 'Reprise du trajet lancé…';
      const trip = await lance.refaire(suite, a, b, l => valhalla(() => (actif() ? routePar(l) : null)).catch(() => null));
      if (ends !== lieux) return;
      if (trip) { lanceR = m.imposer(trip); enRoute = true; await montrer(); }
      if (ends !== lieux) return;
    }
    // Quatre étapes (recherche.js) : [clé, étape, requêtes par pas, requêtes prévues ensuite]. On recolle après chacune, sans
    // une requête de plus : le bon prix arrive souvent dès les premiers réglages (3.45.0).
    for (const [cle, etape, parPas, suite] of [['iti', m.itineraires, 1, 14], ['iti', m.recollage, 0, 14], ['comb', m.combinaisons, 2, 6], ['comb', m.recollage, 0, 6],
      ['etap', m.etapes, 3, 0], ['colle', m.recollage, 0, 0]]) {
      moi.cle = cle; moi.compte = '';
      for await (const { n, sur, fini } of etape()) {
        if (ends !== lieux) return;   // une autre recherche a pris la main
        if (m.maj > vus) await montrer();
        if (ends !== lieux) return;
        if (fini || moi.stop) break;
        if (vus && (cle !== 'iti' || n > 3)) await prixSur(actif);
        moi.compte = parPas ? `${n}/${sur}` : ''; moi.total = moi.fait + (sur - n + 1) * parPas + suite; avancer();
        if (!vus && !st.classList.contains('err')) st.textContent = `Calcul des itinéraires ${moi.compte}…`;   // la synthèse n'est pas encore là
      }
      if (etape === m.itineraires) moi.echecs = m.echecs;
      if (!vus) throw new Error(moi.stop ? ARRET : 'aucune réponse du serveur d\'itinéraires (connexion coupée ou serveur saturé). Réessayer dans une minute');
    }
    // Limitations de vitesse et péages réels que la carte des autoroutes ne connaît pas (étranger, trajet quotidien) : lus au serveur, même
    // après « Arrêter » ; sans eux, les prix restent au tarif moyen au km (choix de l'auteur, 3.3.2). L'étape ne s'affiche que s'il y en a.
    const base = moi.fait;
    await lireTraces(() => ends === lieux, (lus, n, part) => { moi.cle = 'peage'; moi.total = base + n; moi.fait = base + lus + part; moi.compte = `${lus + 1}/${n}`; avancer(); });
    if (ends !== lieux) return;   // une autre recherche a pris la main
    const arretee = !!moi.stop;
    rech = { etat: 'fini', echecs: moi.echecs, arretee };
    if (arretee) { expl = { etat: 'fini' }; render(); return; }   // « Arrêter » : ni exploration ni trafic
    expl = { etat: 'pret' }; render();
    explorer();   // démarre seule, à chaque recherche (bouton « Arrêter » pendant)
  } catch (err) {
    if (lieux && ends !== lieux) return;
    // Adresse introuvable, hors ligne : les résultats d'avant sont toujours là, avec leur bilan et leur trafic (3.46.1).
    if (lieux) rech = { etat: 'aucune' };
    majAvancement(); $('fermer').hidden = !routes.length && !sta;
    if (err && err.message === SANS_POSITION) return;   // le message y est déjà (localiser)
    if (err && err.message === ARRET) { st.className = ''; st.textContent = 'Recherche arrêtée.'; return; }
    st.className = 'err';
    if (err?.message !== MEME_LIEU) compter('recherche ratée', !navigator.onLine || err?.message === HORS_LIGNE ? 'hors connexion' : lieux ? 'itinéraires' : 'adresses');
    if (err && err.message === MEME_LIEU) { st.textContent = 'Départ et arrivée au même endroit.'; return; }
    st.textContent = !navigator.onLine || (err && err.message === HORS_LIGNE)
      ? 'Hors connexion : le calcul des trajets nécessite internet.'
      : err && (err.name === 'TimeoutError' || err.name === 'AbortError') ? 'Serveur sans réponse. Réessayer dans une minute.'
      : /fetch|load failed|network/i.test(err?.message) ? `${lieux ? 'Serveur d\'itinéraires' : 'Service d\'adresses'} sans réponse. Réessayer dans une minute.`   // le navigateur le dit en anglais
      : 'Échec du calcul : ' + (err && err.message ? err.message : 'erreur réseau') + '.';
  } finally { if (!lieux || ends === lieux) go.disabled = false; majEveil(); }
}

// ---------- Trouver une station autour d'un lieu (3.115.0, autour.js) ----------
let onglet = 'trajet', autreDe = null;   // l'onglet de la saisie ; le départ de l'autre onglet : chacun garde le sien
let sta = null;   // recherche de station affichée : {de, l: stations, vues, mode, pris: id ou null, t, cuve, litres (à mettre), kmCout, encours, trafic}
const fetchEtat = garde(fetchDelai(), { vie: 3600e3 }), fetchTemps = garde(fetchDelai(), { delai: DELAI_VALHALLA });
function poserOnglet(o) {
  if (o === onglet) return;
  onglet = o; const st = o === 'station', la = { v: $('from').value, l: choix.from };
  $('from').value = autreDe ? autreDe.v : ''; choix.from = autreDe ? autreDe.l : null; autreDe = la;
  for (const b of document.querySelectorAll('[data-onglet]')) b.setAttribute('aria-pressed', b.dataset.onglet === o);
  $('f').classList.toggle('station', st);
  $('from').required = $('to').required = !st;   // champ vide : autour de sa position
  $('from').placeholder = st ? ICI : 'ex. : Toulouse'; $('from-t').textContent = st ? 'Autour de' : 'De'; $('from').setAttribute('aria-label', st ? 'Autour de' : 'Départ'); $('go-t').textContent = st ? 'Trouver une station' : 'Comparer les itinéraires'; $('sansveh').textContent = `Choisir un véhicule pour ${st ? 'trouver une station' : 'comparer'}`;
  $('modif-t').textContent = st ? 'Modifier la recherche' : 'Modifier le trajet';
  $('st').className = ''; $('st').textContent = ''; majTrajets();
}
document.querySelector('.onglets').addEventListener('click', e => { const b = e.target.closest('[data-onglet]'); if (b) poserOnglet(b.dataset.onglet); });
function fermerStation() { sta = null; $('sta').hidden = true; }
/** L'écran des trajets s'efface : la recherche en cours s'arrête, rien de lui ne reste sur la carte. */
function quitterTrajet() {
  if (expl.etat === 'encours') expl.stop = true;
  ends = {}; routes = []; affiches = []; proposes = []; choixId = -1; etapeVue = null; moteur = null; rech = { etat: 'aucune' }; expl = { etat: 'aucun' }; tt = nouveauTT(); autreMieux = null;
  $('res').hidden = true; $('list').innerHTML = ''; majAvancement(); render();
}
async function trouverStation() {
  const st = $('st'), go = $('go'), s = settings(), rate = t => { st.className = 'err'; st.textContent = t; };
  st.className = '';
  if (s.carbu === ELEC) return rate('Stations de carburant seulement : ce véhicule est électrique.');
  if (!navigator.onLine) return rate('Hors connexion : les prix nécessitent internet.');
  go.disabled = true; clearTimeout(suggTimer.from); $('from-l').hidden = true; document.activeElement?.blur();
  try {
    const de = $('from').value.trim() ? await lieuDe('from') : await localiser();
    if (!de) return;
    st.textContent = 'Prix des stations…';
    const noms = lireLesEnseignes(); let l = [];
    for (const r of RAYONS) if (l.length < ASSEZ) { const rep = await fetchEtat(urlAutour(s.carbu, de, r)); if (!rep.ok) throw new Error('prix'); l = lireAutour(await rep.json()); }
    const o = { litres: s.litres, kmCout: s.usure + consoMoyenne(s) * s.prix / 100, t: Date.now() };
    await noms; l = aMesurer(nommer(l), de, o);
    if (!l.length) return rate(`Aucune station ouverte avec un prix récent à moins de ${RAYONS.at(-1)} km.`);
    st.textContent = 'Calcul des détours…';
    const [va, vient] = await Promise.all(corpsTemps(de, l).map(async body => { const r = await fetchTemps(VALHALLA_TEMPS, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body }); return r.ok ? r.json() : null; })), temps = lireTemps(va, vient, l.length);
    if (!temps) throw new Error('temps');
    l.forEach((x, i) => { x.temps = temps[i]; });
    if (!chiffrerStations(l, o).length) return rate('Aucune station ouverte et accessible autour de ce lieu.');
    st.textContent = ''; quitterTrajet();
    const moi = sta = { ...o, cuve: s.cuve, de, l, vues: new Set(), mode: 'rentable', pris: null, encours: true, trafic: !!cleTT };
    $('pDep').textContent = 'Stations autour de'; $('pQuand').hidden = true; $('pArr').textContent = de.name;
    $('f').classList.add('replie'); $('regl').open = false; $('fond').hidden = false; $('sta').hidden = false; document.body.classList.add('resultats');
    $('sta-j').innerHTML = jauge({ id: 'sta-n', titre: 'Réservoir maintenant', cuve: s.cuve, v: s.reste });   // il manque son plein habituel
    cadrageLibre = false; cadrage = ''; cartePleine(false); montrerSta(); scrollTo(0, 0); compter('station');
    await affiner(moi);
  } catch (e) {
    if (e?.message !== SANS_POSITION) rate(navigator.onLine ? 'Service sans réponse. Réessayer dans une minute.' : 'Hors connexion : les prix nécessitent internet.');
  } finally { go.disabled = false; }
}
/** Après le premier affichage : les horaires qui manquent, puis le trafic des mieux placées, une requête chacune. Sans clé, seulement leur route. */
async function affiner(moi) {
  const la = () => sta === moi, entetes = { headers: { 'TomTom-Api-Key': cleTT } };
  if (moi.trafic && !moi.lus) try {   // clé sans la recherche de lieux : les horaires restent à vérifier
    moi.lus = true;
    const doute = chiffrerStations(moi.l, moi).filter(x => x.ouv.etat === 'inconnu');
    if (doute.length) { const r = await fetchTT(urlHoraires(moi.de, Math.max(1, ...doute.map(x => dkm(x.s.p, [moi.de.lat, moi.de.lon]) + 0.3))), entetes); if (r.ok) poserHoraires(moi.l, lireLieux(await r.json())); }
  } catch (e) { /* sans réponse : à vérifier */ }
  for (let n = 0; n < 6 && la(); n++) {
    const s = aSuivre(stationsUtiles(chiffrerStations(moi.l, moi)), moi.vues, seuil);
    if (!s || (!moi.trafic && n >= 2)) break;
    await mesurerSta(moi, s);
  }
  if (la()) { moi.encours = false; montrerSta(); }
}
async function mesurerSta(moi, s) {
  moi.vues.add(s.id);
  const ici = [moi.de.lat, moi.de.lon];
  if (moi.trafic) try {
    const r = await fetchTT(urlGps([ici, s.p, ici], { sansPeage: true }), { headers: { 'TomTom-Api-Key': cleTT } });
    if (r.ok) { s.vrai = lireAllerRetour(await r.json()); s.trace = s.vrai?.trace; } else if (!moi.l.some(x => x.vrai)) moi.trafic = false;
  } catch (e) { /* sans réponse : temps sans trafic */ }
  if (!s.trace) try { s.trace = decode((await routeLieux([{ lat: ici[0], lon: ici[1] }, { lat: s.p[0], lon: s.p[1], search_filter: { min_road_class: 'residential' } }], LIBRE)).legs[0].shape); } catch (e) { /* pas de tracé */ }
  if (sta === moi) montrerSta();
}
const jourPrix = ms => { const n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(ms).setHours(0, 0, 0, 0)) / 864e5); return !ms ? '' : n <= 0 ? 'prix du jour' : n === 1 ? 'prix d\'hier' : `prix d'il y a ${n} jours`; };
const ouvTxt = o => (o.etat === 'inconnu' ? 'Horaires à vérifier' : o.fin === null ? 'Ouvert 24 h/24' : `Ouvert jusqu'à ${heureTxt(o.fin)}`);
/** Celle de la carte, puis les autres, comparées à elle. */
function vueSta() {
  const t = classerStations(stationsUtiles(chiffrerStations(sta.l, sta)), sta.mode, seuil), x = t.find(o => o.s.id === sta.pris) || t[0];
  const autres = t.filter(o => o !== x).slice(0, MONTREES), nuit = t.find(toujours);   // celle ouverte 24 h/24 reste dans la liste
  if (nuit && ![x, ...autres].some(toujours)) autres.splice(MONTREES - 1, 1, nuit);
  return { t, x, autres };
}
/** Les deux modes, en onglets de la carte, comme les pastilles des trajets (3.117.0, demande de l'auteur) : la même station n'en fait qu'un, une fois
 *  tout calculé ; une station prise dans la liste n'en allume aucun. */
const minSta = o => Math.max(1, Math.round(o.aller)) + Math.max(1, Math.round(o.retour));   // comme écrit sur la carte : les écarts tombent juste
function ongletsSta(t, x, eur) {
  const [v, r] = ['rapide', 'rentable'].map(m => classerStations(t, m, seuil)[0]), un = v === r && !sta.encours, trait = (c, a, b) => `var(--cran-${c}) ${a}% ${b}%`;
  const b = (mode, o, c, lignes) => `<button type="button" data-mode="${mode}" style="--trait:${un ? `${trait(0, 0, 50)},${trait(2, 50, 100)}` : trait(c, 0, 100)};--teinte:var(--cran-${c});grid-column:span ${un ? 4 : 2}" aria-pressed="${o === x && (un || mode === sta.mode)}">${lignes}</button>`;
  const rapide = `<b>${minSta(v)} min</b><small>aller-retour, ${prixLitre(v.s.prix)}</small>`, dm = minSta(r) - minSta(v);
  return `<div class="crans-li"><div class="crans" role="group" aria-label="Choix de la station">${un ? b(sta.mode, v, 0, `<span>${MODES.rapide} <i>et le meilleur choix</i></span>${rapide}`)
    : b('rapide', v, 0, `<span>${MODES.rapide}</span>${rapide}`) + b('rentable', r, 2, `<span>${MODES.rentable}</span>${v === r ? '<b class="mot">La même</b>' : `<b>${eur(r.eur - v.eur)}</b><small>${dm ? `${dm < 0 ? '−' : '+'}${Math.abs(dm)} min` : 'même temps'}</small>`}`)}</div></div>`;
}
function montrerSta(surCarte = true) {
  if (!sta.litres) { refaire($('sta-r'), `<p class="sta-tit">${RIEN}</p>`); return; }
  const { t, x, autres } = vueSta();
  if (!x) { fermerStation(); return; }
  const lieu = s => esc(s.rue && [x, ...autres].filter(o => o.s.ville === s.ville).length > 1 ? `${s.ville}, ${s.rue}` : s.ville), min = v => Math.max(1, Math.round(v));
  const autre = sta.mode === 'rapide' ? 'rentable' : 'rapide';
  const eur = v => { const c = dixieme(v); return c ? `${c < 0 ? '−' : '+'}${euros2(Math.abs(c))}` : 'même prix'; }, dt = v => { const m = Math.round(v); return m ? `${m < 0 ? '−' : '+'}${Math.abs(m)} min` : 'même temps'; };
  const vers = lienMaps({ de: sta.de.name === ICI ? null : [sta.de.lat, sta.de.lon], a: x.s.p, sansPeage: true });
  refaire($('sta-r'), ongletsSta(t, x, eur) + `<div class="synth">`
    + `<div class="cadre lie"><div class="ens">${logoSta(x.s.enseigne)}<span><b>${x.s.enseigne ? esc(x.s.enseigne) : lieu(x.s)}</b>${x.s.enseigne ? `<small>${lieu(x.s)}</small>` : ''}</span></div><div class="ligne"><span class="prix">${prixLitre(x.s.prix)}</span><span class="sta-t">aller ${min(x.aller)} min, retour ${min(x.retour)} min</span></div>`
    + `<div class="trafic-h">${[ouvTxt(x.ouv), jourPrix(x.s.maj)].filter(Boolean).join(', ')}</div>${sta.trafic && !sta.encours ? '' : `<div class="trafic-h">${sta.trafic ? 'Lecture du trafic…' : 'Temps sans trafic'}</div>`}`
    + `<div class="actions"><a class="maps" href="${esc(vers)}" target="_blank" rel="noopener">Maps</a></div></div></div>`
    + (autres.length ? `<div class="sta-tit"><span>Autres stations</span><span>Écart, détour compris</span></div><ul class="sta-l">${autres.map(o => `<li><button type="button" data-sta="${esc(String(o.s.id))}"><span class="sta-g"><span class="ens">${logoSta(o.s.enseigne)}<span><b>${o.s.enseigne ? esc(o.s.enseigne) : lieu(o.s)}</b>${o.s.enseigne ? `<small>${lieu(o.s)}</small>` : ''}</span></span><small>${prixLitre(o.s.prix)} le litre${toujours(o) ? ', 24 h/24' : ''}${o.ouv.etat === 'inconnu' ? ', horaires à vérifier' : ''}</small></span><span class="sta-d"><b>${eur(o.eur - x.eur)}</b><small>${dt(minSta(o) - minSta(x))}</small></span></button></li>`).join('')}</ul>` : ''));
  if (surCarte) dessinerSta(x, [classerStations(t, autre, seuil)[0], ...autres]);
}
$('sta').addEventListener('click', e => {
  const b = e.target.closest('[data-mode], [data-sta]'); if (!b || !sta) return;
  if (b.dataset.mode) { sta.mode = b.dataset.mode; sta.pris = null; } else prendreSta(b.dataset.sta);
  montrerSta(); defilerDoux(behavior => scrollTo({ top: 0, behavior }));
});
function prendreSta(id) {
  const s = sta.l.find(x => String(x.id) === String(id)); sta.pris = s.id;
  if (!sta.encours && !s.trace && !sta.vues.has(s.id)) mesurerSta(sta, s);
}
/** La carte : le lieu, la route vers la station choisie et vers la première de l'autre mode, et le prix de chacune. */
function dessinerSta(x, l) {
  if (typeof L === 'undefined') return;
  if (!carte) creerCarte();
  calque.clearLayers();
  const ici = [sta.de.lat, sta.de.lon], autres = [...new Set(l)].filter(o => o !== x);
  const zone = L.latLngBounds([ici, x.s.p, ...(x.s.trace || []), ...(autres[0] ? [autres[0].s.p, ...(autres[0].s.trace || [])] : [])]).pad(0.12), cle = zone.toBBoxString();
  dernierCadrage = { zone };
  // Cadrée d'abord, sans animation : Leaflet allège les tracés pour le zoom où il les dessine.
  if (cle !== cadrage) { cadrage = cle; if (!cadrageLibre) carte.fitBounds(zone, { ...marges(), animate: false }); }
  for (const [o, gros] of [[autres[0], false], [x, true]]) if (o?.s.trace) for (const [color, weight] of gros ? [['--carte-terre', 14], ['--bord-0', 9.5], ['--cran-0', 6.5]] : [['--carte-terre', 8], ['--bord-1', 4.5], ['--cran-1', 3]]) L.polyline(allege(o.s.trace), { color: couleurCSS(color), weight, interactive: false, lineJoin: 'round', smoothFactor: 0.4 }).addTo(calque);
  L.circleMarker(ici, { radius: 7, color: couleurCSS('--lisere'), weight: 3, fillColor: couleurCSS('--ink'), fillOpacity: 1, interactive: false, className: 'bout' }).addTo(calque);
  reperes = [x, ...autres].map(o => ({ ps: [o.s.p], pompe: true, m: L.marker(o.s.p, { keyboard: false, icon: L.divIcon({ className: `etape pompe${o === x ? ' pris' : ''}`, iconSize: [10, 10], html: repereSta(o.s) }) })
    .on('click', () => { prendreSta(o.s.id); montrerSta(); }).addTo(calque) }));
  requestAnimationFrame(placerEtapes);
}

// ---------- Trafic (TomTom, v2.0.0 ; trafic.js) ----------
// Avec une clé (réglages, ou lien privé `#cle=…`), l'escalier, les variantes et les 10 premiers écartés sont
// recalculés par TomTom sur le même tracé, avec le trafic du moment, dès que les péages sont lus (autre serveur : les
// deux avancent ensemble, 3.35.0) ; le classement repart de ces temps (le temps
// de l'appli reste dans min0). Trois requêtes à la fois (3.67.0), après la recherche puis au fil de l'exploration ; au plus
// BUDGET par recherche. Sans clé, quota atteint ou clé refusée : temps de l'appli, sans trafic.
let cleTT = null;
const nouveauTT = () => ({ cache: new Map(), fait: 0, total: 0, requetes: 0, echecs: 0, encours: false, arret: '' });
let tt = nouveauTT();
let suitT = 0;
let enTete = null;   // { x, ref } : le trajet en tête et le plus rapide, pour son lien Maps
let dernierClassement = null;   // { rows, k } du dernier affichage : les trajets à recalculer en dépendent
const faitTT = r => r.trafic !== undefined;   // recalculé (objet) ou en échec (null)
// Dans le détail : « Trafic : +4 min de ralentissement » ; la durée du trajet l'inclut déjà (2.11.0). Même mesure
// que les bouchons (durée avec trafic moins sans trafic), pas le retard annoncé par TomTom, souvent plus faible.
// À côté de la durée : les bouchons, s'ils comptent (5 min ou plus). « trafic 23 h 44 » se lisait comme une durée ou une arrivée
// (3.57.0, retour de l'auteur).
const BOUCHONS_MIN = 5;
const bouchonsTxt = r => { const m = r.trafic && r.trafic.arrivee == null ? Math.round(minutesBouchon(r)) : 0; return m >= BOUCHONS_MIN ? `<span class="bouchons">dont ${fmtT(m)}<br>de bouchons</span>` : ''; };
// Heure de départ choisie : « demain, 9 h 00 » ; l'arrivée, à 5 min près (une prévision n'est pas un horaire).
const quandTxt = d => `${nomJour(d)}, ${heureTxt(+d)}`, versTxt = ms => heureTxt(Math.round(ms / 3e5) * 3e5);
// Trajet quotidien (3.30.0) : « Partir à 7 h 59 · arrivée 8 h 30 » ; « Arriver à 8 h 20 : 30 min · 8 h 10 : 29 min ».
const hTxt = m => `${Math.floor(m / 60) % 24} h ${String(m % 60).padStart(2, '0')}`;
const hISO = iso => { const m = /T(\d\d):(\d\d):(\d\d)/.exec(iso || ''); return m ? hTxt(+m[1] * 60 + +m[2] + (+m[3] >= 30)) : ''; };
const departTxt = t => `${t.depart ? `Partir à ${hISO(t.depart)} · ` : ''}arrivée ${hTxt(t.arrivee)}`;
const plusTotTxt = r => {
  // Seulement si le trajet raccourcit d'au moins 2 min (MEME_TEMPS) : une ligne de plus doit apporter quelque chose.
  const l = r.trafic && r.trafic.plusTot ? r.trafic.plusTot.filter(x => x.min && r.trafic.min - x.min >= MEME_TEMPS) : [];
  return l.length ? `<div class="trafic-h">Arriver à ${l.map(x => `${hTxt(r.trafic.arrivee - x.avance)} : ${fmtT(x.min)}`).join(' · ')}</div>` : '';
};

// Réponses gardées un moment (garde.js, trafic.js vieTrafic), PAUSE_MS entre deux vraies requêtes ; la clé, en en-tête, n'est pas gardée.
const fetchTT = garde(fetchDelai(), { delai: PAUSE_MS, vie: vieTrafic });
async function appelTT(pts, moi, quand = null, libre = 0, pas) {
  const { url, corps } = requete(pts, quand, libre, pas);
  moi.requetes++;
  const rep = await fetchTT(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'TomTom-Api-Key': cleTT }, body: corps });
  const txt = await rep.text().catch(() => ''); let j = null;
  try { j = JSON.parse(txt); } catch (e) { /* réponse non JSON (page d'erreur) : le texte suffit à reconnaître le quota */ }
  if (!rep.ok) throw Object.assign(new Error('TomTom'), { refus: refus(rep.status, j ?? txt) });
  const t = lireReponse(j), h = +rep.headers.get('x-garde-heure');
  if (t && h) t.heure = h;   // heure de la vraie requête, aussi quand la réponse revient du cache
  if (t && t.km < MORCEAU_KM) t.hors = horsTrace(pts, lireGps(j));
  return t;
}
// Un crochet de TomTom (3.96.1) : redemandé avec des points plus espacés, tant qu'il reste des requêtes pour les autres trajets.
const sansCrochet = (t, r, moi, quand, libre = 0) => plusFidele(t, r.km, pas => (moi.requetes + MAX_ECARTES < BUDGET ? appelTT(r.pts, moi, quand, libre, pas).catch(() => null) : null));
// Le tracé d'un seul tenant ; s'il n'est pas suivi (longueur différente), par morceaux de 150 km.
async function tempsTT(r, moi) {
  // Trajet quotidien (3.30.0) : trafic habituel du prochain jour ouvré, pour arriver à l'heure voulue (l'aller seul).
  if (moi.arrivee != null) {
    const quand = { arriveAt: arriveeISO(moi.arrivee) }, t = await sansCrochet(await appelTT(r.pts, moi, quand), r, moi, quand);
    if (t) t.arrivee = moi.arrivee;
    return suivi(t, r.km) ? t : null;
  }
  // Heure choisie (3.62.0) : `apres`, les minutes déjà roulées au début d'un morceau. Arrivée choisie (3.147.0) : TomTom la prend telle quelle pour un trajet entier.
  const a = (apres = 0) => { const t = (moi.pour ? +moi.pour - r.min * 6e4 : +moi.depart) + apres * 6e4; return t > Date.now() + 6e4 ? { departAt: isoLocal(new Date(t)) } : null; };   // heure passée entre-temps : maintenant
  const entier = moi.pour && a() ? { arriveAt: isoLocal(moi.pour) } : a();
  let t;
  try { t = await appelTT(r.pts, moi, entier, moi.libre || 0); }
  catch (e) {   // sans réponse : une rue des bouts le fait caler (trafic.js BOUT_LIBRE) ; retenu pour toute la recherche
    if (e.refus || moi.libre || r.km < 10 * BOUT_LIBRE) throw e;
    t = await appelTT(r.pts, moi, entier, BOUT_LIBRE);
    moi.libre = BOUT_LIBRE;
  }
  if (r.km < MORCEAU_KM) t = await sansCrochet(t, r, moi, entier, moi.libre || 0);
  if (suivi(t, r.km) || r.km < MORCEAU_KM * 1.3 || moi.requetes >= BUDGET) return suivi(t, r.km) ? t : null;
  const bouts = [];
  for (const m of morceauxTT(r.pts)) bouts.push(await appelTT(m, moi, a(bouts.reduce((s, p) => s + (p ? p.min : 0), 0)), moi.libre || 0));
  const somme = bouts.every(Boolean) ? sommer(bouts) : null;
  if (somme && bouts[0].heure) somme.heure = bouts[0].heure;
  return suivi(somme, r.km) ? somme : null;
}
function appliquerTT(r, t) {
  r.trafic = t;
  if (!t) return;
  t.heure ??= Date.now();   // heure du trafic, affichée sous le prix du recommandé
  poserPause(r, 0); r.min0 ??= r.min; r.min = t.min; delete r.estime;
  delete r.j110;   // jumeau « à 110 » refait au prochain affichage, sur le temps avec trafic
}
// Les trajets à recalculer maintenant ; budget épuisé, seulement ceux dont le temps est déjà connu.
const resteTT = moi => aRecalculer(dernierClassement.rows, dernierClassement.k, faitTT, undefined, MAX_RETIRES).filter(r => moi.requetes < BUDGET || moi.cache.has(cleTrace(r)));
/** Le trafic rebat le classement en dernier : les trajets qui y entrent ont droit, eux aussi, aux vrais péages et aux sorties-rentrées
 *  (3.76.0 ; avant, selon l'ordre des réponses, la même recherche ne conseillait pas toujours la même route). Vrai si quelque chose a été
 *  refait. Pendant la recherche ou l'exploration, leurs propres finitions s'en chargent. */
async function finirApresTrafic(moi) {
  const lieux = ends, actif = () => moi === tt && ends === lieux && rech.etat === 'fini' && !rech.arretee && expl.etat === 'fini' && !expl.stop;
  const { rows, k } = dernierClassement;
  if (!actif() || !(aRecalculer(rows, k, traceLue).length || aRecalculer(rows, k, coupesVues, 3).length)) return false;
  for (const f of FINITIONS) await f(actif, () => {});
  return moi === tt;
}
async function majTrafic() {
  if ((!cleTT || tt.arret) && dernierClassement) suivreMaps(tt);
  if (!cleTT || tt.encours || tt.arret || rech.etat !== 'fini' || !dernierClassement) return;
  // Le trafic révèle un trajet quotidien que l'appli croyait plus long (3.92.0) : ses temps se redemandent à l'heure d'arrivée voulue, une fois par recherche.
  if (mois && arrivee != null && tt.arrivee === null && !tt.depart && !rech.reArrivee) { rech.reArrivee = true; oublierTT(); routes = ranger(trouves()); render(); return; }
  const moi = tt;
  if (!('arrivee' in moi)) { moi.arrivee = mois ? arrivee : null; moi.pour = pour && +pour > Date.now() ? pour : null; moi.depart = !pour && depart && +depart > Date.now() ? depart : null; }   // fixé pour ce calcul : les temps restent comparables
  // Rien à faire : ne pas se dire « en cours ». Chaque affichage passe ici, et la fin d'un calcul redemande un affichage :
  // l'appli se redessinait sans fin, barre bloquée à 100 % (3.62.3).
  if (!resteTT(moi).length && !sansPlusTot(moi)) { suivreMaps(moi); return; }
  moi.encours = true;
  const enVol = new Set(), finis = [];   // tracés en route (ENSEMBLE à la fois), réponses arrivées
  let reveil = null, tours = 0;
  const lancer = r => {
    const c = cleTrace(r), fini = x => { enVol.delete(c); finis.push({ c, r, ...x }); if (reveil) reveil(); };
    enVol.add(c); tempsTT(r, moi).then(t => fini({ t }), e => fini({ t: null, e }));
  };
  try {
    while (moi === tt && !moi.arret) {
      let connus = 0;
      for (const r of routes) if (!faitTT(r) && moi.cache.has(cleTrace(r))) { appliquerTT(r, moi.cache.get(cleTrace(r))); connus++; }
      if (connus) { routes = ranger(trouves()); render(); }
      const liste = moi.requetes < BUDGET ? resteTT(moi).filter((r, i, l) => !enVol.has(cleTrace(r)) && l.findIndex(o => cleTrace(o) === cleTrace(r)) === i) : [];
      moi.total = moi.fait + enVol.size + liste.length; majAvancement();
      while (liste.length && enVol.size < ENSEMBLE && moi.requetes < BUDGET) lancer(liste.shift());
      if (!enVol.size && !finis.length) {
        if (tours++ < 3 && await finirApresTrafic(moi) && resteTT(moi).length) continue;
        break;
      }
      if (!finis.length) { await new Promise(r => { reveil = r; }); reveil = null; }
      if (moi !== tt) return;
      for (const { c, r, t, e } of finis.splice(0)) {
        if (e && (e.refus === 'quota' || e.refus === 'cle')) { moi.arret = e.refus; break; }
        if (e && ++moi.echecs >= 3) { moi.arret = 'reseau'; break; }   // réseau : trois échecs, on arrête
        moi.cache.set(c, t); appliquerTT(r, t); moi.fait++;
      }
      if (moi.arret) break;
      routes = ranger(trouves());   // nouvel ordre des durées
      render();
    }
    if (moi === tt && !moi.arret) await plusTot(moi);
  } finally {
    if (moi === tt) { moi.encours = false; majAvancement(); etatCle(); if (enRoute && !moi.dit) { moi.dit = true; render(); } suivreMaps(moi); }   // en route, « Changer » attend le trafic
  }
}
// Arriver plus tôt (3.30.0, demande de l'auteur) : le trajet recommandé, pour arriver 10 et 20 min plus tôt.
function sansPlusTot(moi) {
  const b = moi.arrivee != null && affiches.find(x => x.id === choixId), r = b && (b.src || b);
  return r && r.trafic && !r.trafic.plusTot && moi.requetes + PLUS_TOT.length <= BUDGET ? r : null;
}
async function plusTot(moi) {
  const r = sansPlusTot(moi);
  if (!r) return;
  const l = [];
  for (const avance of PLUS_TOT) {
    let t = null;
    try { t = await appelTT(r.pts, moi, { arriveAt: arriveeISO(moi.arrivee, avance) }, 0, r.trafic.pas); } catch (e) { /* sans cette variante */ }
    if (moi !== tt) return;
    l.push({ avance, min: suivi(t, r.km) ? t.min : null });
  }
  r.trafic.plusTot = l;
  render();
}
// Temps oubliés : retour aux temps de l'appli (clé retirée, heure d'arrivée ou mode changés).
function oublierTT() {
  tt = nouveauTT();
  for (const r of trouves()) if (r.trafic !== undefined) { poserPause(r, 0); if (r.min0 != null) r.min = r.min0; delete r.min0; delete r.trafic; delete r.j110; }
}
// État de la clé, sous le champ des réglages : aussi quand TomTom la refuse (sinon, seul le bilan le dirait).
function etatCle(saisie) {
  const arret = { cle: 'Clé refusée par TomTom (clé ou domaine autorisé) : temps sans trafic.', quota: 'Quota TomTom atteint : temps sans trafic pour l\'instant.', reseau: 'TomTom injoignable : temps sans trafic pour cette recherche.' };
  $('cle-etat').textContent = cleTT ? (arret[tt.arret] || 'Clé enregistrée sur cet appareil : temps avec trafic.') : saisie ? 'Clé non valable (lettres et chiffres, 32 caractères).' : 'Sans clé : temps sans trafic.';
  $('tt-etat').textContent = cleTT ? (tt.arret ? 'Clé en échec' : 'Clé active') : 'Sans clé';   // sur la ligne repliée (3.24.0)
}
function majCleTT(c, { annoncer = false } = {}) {
  cleTT = cleValide(c) ? c : null;
  if (cleTT) tt.arret = '';   // nouvelle clé (ou la même, de nouveau) : nouvel essai
  try { cleTT ? localStorage.setItem('vpt-tomtom', cleTT) : localStorage.removeItem('vpt-tomtom'); } catch (e) { /* stockage indisponible */ }
  $('cletomtom').value = cleTT || '';
  $('partcle').hidden = $('lienperso').hidden = !cleTT; majQuand();
  etatCle(c);
  $('src-tt').hidden = !cleTT;
  if (annoncer && cleTT) { $('st').className = ''; $('st').textContent = 'Clé TomTom reçue : temps avec trafic.'; }
  if (cleTT) { majTrafic(); return; }
  // Clé retirée : les trajets reprennent les temps de l'appli.
  oublierTT();
  if (routes.length) { routes = ranger(trouves()); render(); }
}
async function partagerCle() {
  if (!cleTT) return;
  const url = lienCle(location.href, cleTT), st = $('cle-etat');
  try { if (navigator.share) { await navigator.share({ title: 'Routier économe : clé trafic', url }); return; } }
  catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); st.textContent = 'Lien privé copié : il donne la clé, à n\'envoyer qu\'à des proches.'; }
  catch (e) { prompt('Lien privé (il donne la clé) :', url); }
}

/** Pour soi (3.71.0) : la clé et la voiture dans un seul lien, copié ; il remet tout en place sur un appareil neuf. */
async function copierLienPerso() {
  const url = lienCle(location.href, cleTT) + (profils.list.length ? lienVoiture(actif()) : '');
  try { await navigator.clipboard.writeText(url); $('cle-etat').textContent = 'Lien copié : clé et voiture. À garder pour soi.'; }
  catch (e) { prompt('Lien privé, à garder pour soi :', url); }
}
/** Lien privé ouvert, ou collé à la place de la clé (l'appli installée n'a pas de barre d'adresse). Une voiture du même nom ne bouge pas. */
function recevoirLien(lien, gardee = cleTT) {   // `gardee` : la clé de l'appareil, conservée si le lien n'en porte pas
  const voiture = voitureDuLien(lien, ENERGIES), cle = cleDuLien(lien.slice(lien.indexOf('#')));
  if (voiture) {
    let p = profils.list.find(x => x.nom === voiture.nom);
    if (!p) profils.list.push(p = nouveauProfil(voiture.nom, voiture));
    prendreVehicule(p.id); store.set(PKEY, profils);
  }
  majCleTT(cle || gardee, { annoncer: !!cle });
  if (voiture) $('st').textContent = $('cle-etat').textContent = cle ? 'Clé et voiture en place.' : 'Voiture en place.';
}

// ---------- Compteurs anonymes et signalement (3.69.0, mesure.js) ----------
const SKEY = 'rr-stats', erreurs = [];
// Refusé dans les réglages, ou par le navigateur (« ne pas me suivre », d'office en navigation privée dans Firefox) : rien ne part.
const refusNavigateur = !!navigator.globalPrivacyControl || navigator.doNotTrack === '1' || navigator.webdriver;   // ni les essais automatiques
const compteurOuvert = () => COMPTEUR && !refusNavigateur && store.get(SKEY) !== false;
function compter(nom, detail) {
  const url = compteurOuvert() && adresseCompte(COMPTEUR, nom, { detail, version: VERSION, hasard: Math.random().toString(36).slice(2, 7) });
  if (url) try { navigator.sendBeacon(url); } catch { /* compteur bloqué : l'appli n'en dépend pas */ }
}
for (const t of ['error', 'unhandledrejection']) addEventListener(t, e => {
  const ou = endroit(e);
  if (erreurs.includes(ou)) return;   // une fois chacune : une erreur en boucle ne compte pas mille fois
  erreurs.push(ou); compter('erreur', ou);
});
majRappel();
$('stats-l').hidden = !COMPTEUR; $('stats').checked = compteurOuvert(); $('stats').disabled = refusNavigateur;
$('stats').addEventListener('change', () => store.set(SKEY, $('stats').checked));
/** Un message prêt à envoyer, par l'appli de son choix : ni compte à créer, ni adresse publiée. */
$('signaler').addEventListener('click', async () => {
  const p = actif(), text = rapport({ version: VERSION, appareil: navigator.userAgent, ecran: `${innerWidth} × ${innerHeight}`, sombre: matchMedia('(prefers-color-scheme: dark)').matches,
    recherche: { aucune: 'pas lancée', encours: 'en cours', fini: 'finie' }[rech.etat], trajets: trouves().length, trafic: !!cleTT, enLigne: navigator.onLine, vehicule: `${gabaritDe(p)}, ${p.carbu}`, erreurs: erreurs.slice(-3) });
  compter('signalement');
  try { if (navigator.share) { await navigator.share({ title: 'Routier économe : un problème', text }); return; } }
  catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); $('signale').textContent = 'Message copié : le coller dans un SMS ou un e-mail, et décrire le problème.'; }
  catch (e) { prompt('Message à copier :', text); }
});

// ---------- Profils véhicule ----------
const nouveauProfil = (nom, base = {}) => ({
  id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nom, carbu: 'SP95-E10',
  usure: DEF.usure, cville: DEF.cville, croute: DEF.croute, cauto: DEF.cauto,
  ...base, wiz: base.wiz ? structuredClone(base.wiz) : assistantPour(nom)   // copie : le catalogue reste intact
});

function chargerReglages() {
  const c = store.get(CKEY) || {};
  profils = store.get(PKEY);
  if (!profils || !Array.isArray(profils.list)) profils = { list: [], actif: null };
  // Le garage ne garde que les véhicules de l'utilisateur (3.68.0) : à lui, choisi, ou déjà utilisé. Avant, huit profils types s'y ajoutaient seuls.
  const vu = profils.types || 0, nb = profils.list.length;
  if (vu < 5) profils.list = profils.list.filter(p => vehiculePerso(p) || p.id === profils.actif || (profils.recents || []).includes(p.id));
  profils.list.sort((a, b) => (b.id === profils.actif) - (a.id === profils.actif));   // celui qui sert en tête, à l'ouverture seulement : choisir ne déplace rien
  profils.list.forEach(reprendreReservoir);
  // Profils types dont le catalogue a changé : les valeurs que l'utilisateur n'a pas modifiées suivent.
  const majs = majProfilsTypes(profils.list, vu) + majAssistants(profils.list, vu);
  profils.types = PROFILS_TYPES_VERSION;
  if (majs || nb !== profils.list.length || vu !== PROFILS_TYPES_VERSION) store.set(PKEY, profils);
  provisoire = nouveauProfil('Compacte essence', { ...TYPES[1] });
  // Taux d'IK resté sur l'ancien défaut (0,636, 5 CV) sans avoir été touché : il passe au nouveau défaut.
  if (c.ik != null && c.ik === (c.ikDef ?? 0.636) && c.ikDef !== DEF.ik) c.ik = DEF.ik;
  prices = prixSaisis(c);
  for (const k of CRIT_KEYS) $(k).value = versChamp(k, c[k] != null ? c[k] : DEF[k]);
  seuil = SEUILS.includes(c.seuil) ? c.seuil : MIN_PAR_EURO;
  pres = PRES.includes(c.pres) ? c.pres : PRES_DEF; pleinMin = PLEIN_MINS.includes(c.pleinMin) ? c.pleinMin : PLEIN_MIN;
  cran = CRANS[c.cran] ? c.cran : CRAN_DEF;
  arrivee = Number.isInteger(c.arrivee) ? c.arrivee : null;
  jours = c.jours != null ? lireJours(c.jours) : JOURS_MOIS; $('jours').value = jours;
  majSeuil();
  pro = c.rembourse === true;
  $('a110').checked = c.a110 !== false;   // jumeaux « à 110 » montrés par défaut
  $('coupe').checked = c.coupe !== false;   // tickets coupés proposés par défaut
  afficherProfil();
}

// Prix des carburants (3.67.7) : un par énergie, dans les réglages, indépendant du véhicule. Celui du jour, ou celui qu'on saisit.
const prixVus = new Map();   // carburant → dernier prix du jour lu, {prix, n, zone, lieu}
const prixPour = c => prices[c] ?? prixVus.get(c)?.prix ?? FUEL_DEF[c] ?? DEF.prix;
let lieuPrix = null;         // le départ de la recherche : les prix du jour se lisent autour, sinon en moyenne nationale
async function lirePrixDuJour(c) {
  if (c === ELEC || prices[c] != null) return false;   // pas de flux officiel pour la recharge
  const lieu = lieuPrix ?? (ends && ends.a), r = await prixDuJour(c, lieu);
  if (!r || lieu !== (lieuPrix ?? (ends && ends.a))) return false;   // parti d'ailleurs entre-temps
  prixVus.set(c, { ...r, lieu });
  return true;
}
/** Prix du jour de l'énergie du véhicule (carburant.js), autour de `lieu` quand une recherche en donne un. */
async function majPrixDuJour(lieu) {
  if (lieu) lieuPrix = lieu;
  if (await lirePrixDuJour(actif().carbu)) render();
}
const ENERGIES = [...$('carbu').options].map(o => o.value), champPrix = c => $(`prix-${ENERGIES.indexOf(c)}`);
$('prixl').innerHTML = ENERGIES.map((c, i) => `<label>${c}<input id="prix-${i}" data-c="${c}" type="number" step="any" min="0" inputmode="decimal" aria-label="${c}, prix en €/${unite(c)}"></label>`).join('');
// Seulement les énergies du garage (3.105.0) : une voiture n'en utilise qu'une. Garage vide : celle de la compacte provisoire.
const mesEnergies = () => { const l = new Set([actif().carbu, ...profils.list.map(p => p.carbu)]); return ENERGIES.filter(c => l.has(c)); };
/** Les prix des réglages : le champ qu'on remplit n'est jamais réécrit. */
function majPrix() {
  const c = actif().carbu, miennes = mesEnergies(), vus = [c, ...miennes].filter(x => prices[x] == null).map(x => prixVus.get(x)).filter(Boolean), ici = vus.find(v => v.zone === 'local');
  for (const x of ENERGIES) {
    const e = champPrix(x);
    if (e !== document.activeElement) e.value = prixPour(x);
    e.parentNode.classList.toggle('saisi', prices[x] != null); e.parentNode.hidden = !miennes.includes(x);
  }
  $('prix-etat').textContent = `${c} ${prixLitre(prixPour(c))}/${unite(c)}`;
  $('prixjour').hidden = !miennes.some(x => x !== ELEC && prices[x] != null);
  const nom = ici?.lieu?.name;
  $('prixinfo').textContent = !vus.length ? (miennes.every(x => x === ELEC || prices[x] != null) ? 'Prix saisis.' : 'Prix du jour indisponible.') : `Prix du jour, ${!ici ? 'moyenne en France' : nom === 'Ma position' ? 'autour du départ' : `autour ${/^[aeiouyhéèêâîô]/i.test(nom) ? 'd\'' : 'de '}${nom}`}.`;
}
/** Les prix du jour du garage, l'un après l'autre, quand les réglages les montrent. */
async function lireTousLesPrix() {
  for (const c of mesEnergies()) if (await lirePrixDuJour(c)) majPrix();
  render();
}
$('prixd').addEventListener('toggle', () => { if ($('prixd').open) lireTousLesPrix(); });
$('prixl').addEventListener('input', e => {
  const c = e.target.dataset.c, v = nombre(e.target.value);
  if (v > 0) prices[c] = v; else delete prices[c];   // champ vidé : retour au prix du jour
  render();
});
$('prixl').addEventListener('change', () => lireTousLesPrix());
$('prixjour').addEventListener('click', () => { prices = prixSaisis({ prices }); render(); lireTousLesPrix(); });

function afficherProfil() {
  const p = actif();
  profils.actif = p.id;
  majGarage();
  $('pnom').value = p.nom;
  $('carbu').value = p.carbu;
  $('gabarit').value = gabaritDe(p);
  majLibelles(p.carbu);
  majPrixDuJour();   // autour du départ, comme pour la recherche (3.67.0 ; avant, la moyenne nationale)
  for (const k of PROF_KEYS) $(k).value = versChamp(k, p[k] != null ? p[k] : DEF[k]);
  afficherAssistant();
  render();
}

// ---------- Mon garage (3.68.0) : ses véhicules, un toucher pour choisir, le crayon pour régler sur place ----------
const dessin = p => silhouette(gabaritDe(p), p.carbu === ELEC), CRAYON = $('edit').innerHTML;
/** Remplace le contenu s'il a changé, sans perdre le bouton visé au clavier. */
function refaire(el, h) {
  if (el.vu === h) return;
  const a = document.activeElement, d = el.contains(a) && ['v', 'r'].find(k => a.dataset[k]), cle = d && a.dataset[d];
  el.innerHTML = el.vu = h;
  if (cle) el.querySelector(`[data-${d}="${CSS.escape(cle)}"]`)?.focus();
}
let ajoute = false, fiche = false, tousVus = false;   // le choix d'un véhicule type, la fiche d'un véhicule, la liste entière
// « Électrique (essai) » reste le nom gardé dans les garages (cost.js majProfilsTypes) : seule la tuile dit « en prototypage » (3.123.1, choix de l'auteur).
refaire($('vehtypes'), TYPES.map((t, i) => { const [n, ...c] = t.nom.split(' '); return `<button type="button" class="tuile-v" data-v="${i}">${dessin(t)}<b>${n}</b><small>${t.carbu === ELEC ? 'en prototypage' : c.join(' ')}</small></button>`; }).join('')
  + `<button type="button" class="tuile-v" data-v="autre"><svg class="pic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><b>Créer un véhicule</b><small>sur mesure</small></button>`);
/** Garage vide : en tête, avant le trajet (3.126.0, choix de l'auteur). Il y reste le temps de régler sa fiche ; elle se referme, et le trajet repasse
 *  en tête, le garage sous les astuces (3.128.0, demande de l'auteur). Déplacés pour de vrai, pas en CSS : la lecture d'écran suit l'ordre affiché. */
function placerGarage(haut) {
  const g = $('garage'), od = document.querySelector('.od'), premier = !!(g.compareDocumentPosition(od) & Node.DOCUMENT_POSITION_FOLLOWING);
  if (haut && !premier) od.before(g, $('sansveh'));
  if (!haut && premier) g.before(od, $('astuces'));   // eux montent, le garage ne bouge pas dans la page : ce qu'on y touche garde la main
}
const recu = !!lireTrajet(location.search);   // lu une fois : l'adresse est nettoyée ensuite
function majGarage() {
  const vide = !profils.list.length, choisir = vide || ajoute, l = fiche ? [actif()] : tousVus ? profils.list : raccourcis(profils.list, actif().id, profils.recents), reste = profils.list.length - l.length;
  $('garage').classList.toggle('choisir', choisir);
  $('veh-t').textContent = choisir ? 'Choisir un modèle, puis l\'ajuster' : 'Mon garage';
  $('vehplus').textContent = ajoute ? 'Annuler' : 'Ajouter'; $('vehplus').hidden = vide || fiche; $('pdel').hidden = choisir || !fiche;
  $('garage').classList.toggle('requis', vide); $('go').hidden = vide; $('sansveh').hidden = !vide;   // sans véhicule, rien à calculer : le bouton cachait « Créer un véhicule » (3.123.1, choix de l'auteur)
  // Garage vide, à la première visite ou après avoir tout supprimé (3.150.0, 3.152.2, demande de l'auteur) : l'accroche et le véhicule, seuls ; un trajet reçu par lien garde sa saisie.
  const premiere = vide && !recu;
  $('bienvenue').hidden = !premiere; $('f').classList.toggle('premiere', premiere);
  if (vide || !fiche) placerGarage(vide);
  $('vehtypes').hidden = !choisir; $('vehs').hidden = choisir; $('fiche').hidden = choisir || !fiche;
  if (choisir) return;
  refaire($('vehs'), l.map(p => `<div class="rang"><button type="button" class="tuile-v" data-v="${esc(p.id)}" aria-pressed="${p === actif()}">${dessin(p)}<span><b>${esc(p.nom)}</b><small>${nb1(consoMoyenne(p))} ${unite(p.carbu)}/100 · usure ${String(versChamp('usure', p.usure ?? DEF.usure)).replace('.', ',')} €/100</small></span></button>`
    + `<button type="button" class="icone" data-r="${esc(p.id)}" aria-label="Régler ${esc(p.nom)}" aria-controls="fiche" aria-expanded="${fiche}">${CRAYON}</button></div>`).join('')
    + (reste && !fiche ? `<button type="button" class="lien" id="vehtous">${reste > 1 ? `Voir les ${reste} autres` : 'Voir l\'autre'}</button>` : ''));
}
function prendreVehicule(id) {
  if (!profils.list.some(p => p.id === id)) return;
  profils.actif = id;
  profils.recents = [id, ...(profils.recents || []).filter(x => x !== id)].slice(0, 6);
  afficherProfil();
}
/** La fiche s'ouvre sur la conso moyenne ; réservoir et réglages repliés (3.153.1, demande de l'auteur : trop longue, elle faisait peur). */
const plierFiche = (reglages = false) => { $('rsv').open = false; $('plusd').open = reglages; };
$('vehs').addEventListener('click', e => {
  const v = e.target.closest('[data-v]'), r = e.target.closest('[data-r]');
  if (v) prendreVehicule(v.dataset.v);
  if (r) { fiche = !fiche; plierFiche(); if (r.dataset.r === actif().id) majGarage(); else prendreVehicule(r.dataset.r); }   // régler : le véhicule devient celui du calcul
  if (e.target.closest('#vehtous')) { tousVus = true; majGarage(); }
});
$('vehplus').addEventListener('click', () => { ajoute = !ajoute; majGarage(); });
// Un modèle entre au garage avec ses chiffres moyens, et sa fiche s'ouvre pour l'ajuster (3.123.0, choix de l'auteur). « Créer un véhicule » part d'une compacte essence. Jamais de clavier : le nom est dans « Plus de réglages » (3.129.0).
$('vehtypes').addEventListener('click', e => {
  const b = e.target.closest('[data-v]'); if (!b) return;
  const autre = b.dataset.v === 'autre', { nom, ...t } = TYPES[autre ? 1 : +b.dataset.v];
  const p = nouveauProfil(nomLibre(autre ? 'Mon véhicule' : nom.replace(/ \(.*/, ''), profils.list.map(x => x.nom)), { ...t, wiz: assistantPour(nom) });
  profils.list.push(p);
  ajoute = false; fiche = true; plierFiche(autre);   // à créer : son gabarit et son énergie d'abord
  prendreVehicule(p.id);
  $('vehs').querySelector(`[data-v="${CSS.escape(p.id)}"]`)?.focus({ preventScroll: true });
  defilerDoux(behavior => $('garage').scrollIntoView({ block: 'nearest', behavior }));   // toute la fiche, au-dessus de « Comparer »
});

// « Voyage pro » : changer de mode recalcule tout de suite les trajets déjà trouvés (sans nouvelle recherche).
// Interrupteur dans les réglages simples, sous le véhicule (2.16.0 ; avant : pilule en haut de l'accueil, et mallette
// des résultats jusqu'en 2.16.1). Les indemnités km apparaissent juste dessous : les réglages restent ouverts.
$('proChk').addEventListener('change', e => { pro = e.target.checked; render(); });
// Fiche ouverte : le bouton du bas dit « OK », la replie et ramène au trajet (3.127.0, 3.153.0, demandes de l'auteur : tout est déjà enregistré, mais il faut le sentir).
$('go').addEventListener('click', e => {
  if (!$('suite').offsetParent) return;   // styles.css décide quand il se montre
  e.preventDefault(); fiche = false; majGarage(); defilerDoux(behavior => document.querySelector('.od').scrollIntoView({ block: 'nearest', behavior }));
});
$('pnom').addEventListener('input', () => {
  actif().nom = $('pnom').value.trim() || 'Sans nom';
  save();
});
$('pdel').addEventListener('click', () => {
  if (!confirm(`Supprimer « ${actif().nom} » ?`)) return;
  profils.list = profils.list.filter(p => p.id !== profils.actif);
  profils.recents = (profils.recents || []).filter(x => x !== profils.actif);
  profils.actif = raccourcis(profils.list, null, profils.recents, 1)[0]?.id;   // le dernier utilisé avant lui ; plus aucun : à choisir
  fiche = false; afficherProfil();
  if (!profils.list.length) defilerDoux(behavior => $('bienvenue').scrollIntoView({ block: 'end', behavior }));   // l'accueil revient, en haut
});
/** Gabarit ou carburant changé : les chiffres restés à ceux d'un véhicule moyen prennent ceux du nouveau type ; les autres ne bougent pas. */
function suivreType(g0, c0, g, c) {
  const p = settings(), m = vehiculeMoyen(g, c);
  if (estMoyen(p, g0, c0)) for (const k of CONSOS) $(k).value = m[k];
  const a = actif(); if (a.estime && estMoyen(Object.fromEntries(CONSOS.map((k, i) => [k, a.estime[i]])), g0, c0)) a.estime = CONSOS.map(k => m[k]);
  if (c !== c0) delete a.regle;   // des litres ne valent pas des kWh
  if (estMoyen(p, g0, c0, ['usure'])) $('usure').value = versChamp('usure', m.usure);
}
$('carbu').addEventListener('change', () => {
  const c = $('carbu').value, avant = actif().carbu; actif().carbu = c;
  suivreType(gabaritDe(actif()), avant, gabaritDe(actif()), c);
  majLibelles(c);
  majPrixDuJour();
  render();
});
for (const k of KEYS) $(k).addEventListener('input', render);
// ---------- La jauge du plein (3.133.0, jauge.js) : la fiche, l'onglet Station, un trajet ----------
// Sous le doigt, seuls les litres et les prix bougent ; le reste (carte, classement, trafic des nouvelles premières) attend qu'on lâche.
// Un toucher, ou une glissade de côté. Le curseur du navigateur sautait dès qu'on posait le doigt pour faire défiler la page : ici, ce geste-là l'ignore (pan-y, pointercancel).
let prise = null;
const viser = x => { const { champ, b } = prise, z = b.getBoundingClientRect(), v = cran5((x - z.left) / z.width); if (v !== +champ.value) { champ.value = v; champ.dispatchEvent(new Event('input', { bubbles: true })); } };
const lacher = () => { const { champ, de } = prise; prise = null; if (champ.value !== de) champ.dispatchEvent(new Event('change', { bubbles: true })); };
document.addEventListener('pointerdown', e => {
  const b = e.target.closest?.('.jg-b'); if (!b || !e.isPrimary || e.button) return;
  const champ = b.querySelector('input'); prise = { b, champ, de: champ.value, x: e.clientX, id: e.pointerId, glisse: false };
  b.setPointerCapture(e.pointerId); appui = Infinity;   // aucun affichage ne refait la jauge sous le doigt
});
document.addEventListener('pointermove', e => { if (prise?.id === e.pointerId && (prise.glisse ||= Math.abs(e.clientX - prise.x) > 5)) viser(e.clientX); });
document.addEventListener('pointerup', e => { if (prise?.id === e.pointerId) { viser(e.clientX); lacher(); } });
document.addEventListener('pointercancel', e => { if (prise?.id === e.pointerId) lacher(); });
document.addEventListener('input', e => {
  const champ = e.target; if (!champ.closest?.('.jg')) return;
  const v = champ.id === 'reste' ? Math.min(95, +champ.value) : +champ.value, s = settings();   // un plein de 0 L n'en est pas un
  if (+champ.value !== v) champ.value = v;
  if (v === champ.vu) return;
  navigator.vibrate?.(clic(v));
  if (champ.id === 'reste') poserJauge(champ, s.cuve, v, MOTS.fiche);
  else if (champ.id === 'sta-n') { poserJauge(champ, sta.cuve, v); sta.litres = partage(sta.cuve, v)[1]; sta.pris = null; montrerSta(false); }
  else {
    poserJauge(champ, s.cuve, v); niveau = v;
    const { r, c } = enTete.x; if (sous100(r)) $('pl-corps').innerHTML = corpsPlein(plein(r, settings(), c) || [], r, c); else if (lusPlein.get(r.pts)?.bonnes) $('pl-corps').innerHTML = corpsPlein(lusPlein.get(r.pts).bonnes, r, c);
  }
}, true);
document.addEventListener('change', e => {
  const { id } = e.target, clavier = document.activeElement === e.target;
  if (id === 'niveau') { if (!sous100(enTete.x.r)) { pleinPris = null; sansStation = false; limiteAuto = true; choixMain = -1; } render(); if (clavier) $('niveau')?.focus({ preventScroll: true }); }
  if (id === 'sta-n' && sta) { montrerSta(); if (!sta.encours && sta.litres && aSuivre(stationsUtiles(chiffrerStations(sta.l, sta)), sta.vues, seuil)) { sta.encours = true; affiner(sta); } }
});
// ---------- Fiche du véhicule : conso moyenne ----------
// La moyenne de l'ordinateur de bord : ville, route et autoroute suivent, dans le même rapport (3.67.0).
// Toujours depuis les chiffres d'avant la saisie, ou ceux du véhicule type : « 12 » passe par « 1 », et l'arrondi faussait le rapport (3.127.0).
let moyDe = null;
const baseMoy = () => { const p = settings(); return estimeDe(p) || p; };
$('cmoy').addEventListener('focus', () => { moyDe = baseMoy(); }); $('cmoy').addEventListener('blur', () => { moyDe = null; });
$('consod').firstElementChild.addEventListener('click', e => {   // l'ouverture suit le mode, pas l'inverse
  e.preventDefault(); const p = actif();
  if (detailRegle(p) && !confirm('Revenir à la conso moyenne ? Les chiffres réglés restent gardés.')) return;   // les prix changent (3.129.1, demande de l'auteur)
  basculerDetail(p); for (const k of CONSOS) $(k).value = versChamp(k, p[k]); render();
});
$('cmoy').addEventListener('input', () => { if (moyDe) delete actif().regle; for (const [k, v] of Object.entries(ramener(moyDe || baseMoy(), num('cmoy')))) if (num('cmoy') > 0) $(k).value = v; render(); });
// Ce que font les astuces (3.154.0) : dit avant la première recherche, puis seulement pour celle qu'on touche.
const AIDES = { a110: 'À 110 : rouler moins vite sur autoroute, quand le carburant gagné le vaut.', coupe: 'Sortie-rentrée : quitter l\'autoroute avant un péage cher, puis la reprendre.', proChk: 'Pro : les indemnités kilométriques, face au coût du trajet.' };
if (!store.get('vpt-od')) { $('ast-aide').textContent = `${AIDES.a110}\n${AIDES.coupe}`; $('ast-aide').hidden = false; }
for (const id of Object.keys(AIDES)) $(id).addEventListener('change', () => { $('ast-aide').textContent = AIDES[id]; $('ast-aide').hidden = false; });
$('a110').addEventListener('change', render);
$('jours').addEventListener('change', e => { jours = lireJours(e.target.value); e.target.value = jours; render(); });
// Ticket coupé remis en route après une recherche faite sans lui : les coupes des trajets se cherchent alors, en silence.
$('coupe').addEventListener('change', () => {
  render();
  if ($('coupe').checked && routes.length && rech.etat !== 'encours' && expl.etat !== 'encours') { const lieux = ends; couperTickets(() => ends === lieux); }
});
$('gabarit').addEventListener('change', () => { const c = $('carbu').value; suivreType(gabaritDe(actif()), c, $('gabarit').value, c); render(); });
$('list').addEventListener('click', e => {
  const q = e.target.closest('.quot-seg [data-q]');
  if (q) {
    if ((q.dataset.q === 'maint') === mois) { maintenant = mois; if (!mois && depart) { $('jour').value = ''; poserQuand(0); demanderVent(ends.a, ends.b); } limiteAuto = true; choixMain = -1; oublierTT(); routes = ranger(trouves()); render(); }
    return;
  }
});
// Heure d'arrivée du trajet quotidien : mémorisée ; les temps TomTom sont redemandés pour cette heure.
$('list').addEventListener('change', e => {
  if (e.target.id !== 'arrivee') return;
  arrivee = lireHeure(e.target.value); oublierTT(); routes = ranger(trouves()); render();
});
for (const id of ['list', 'm-crans']) $(id).addEventListener('click', e => {
  const b = e.target.closest('button[data-c]'); if (!b) return;
  grandAngle = 'max' in b.dataset && !(grandAngle && b.getAttribute('aria-pressed') === 'true');
  prendreCran(+b.dataset.c);
  $(id).querySelector(`[data-c="${b.dataset.c}"]`)?.focus({ preventScroll: id !== 'list' });
});
$('seuil').addEventListener('click', e => {
  const b = e.target.closest('button[data-s]'); if (!b) return;
  seuil = +b.dataset.s; render(); if (sta) montrerSta();
});
$('plein-min').addEventListener('click', e => {
  const b = e.target.closest('button[data-m]'); if (!b) return;
  pleinMin = +b.dataset.m; render();
});
$('pres').addEventListener('click', e => {
  const b = e.target.closest('button[data-p]'); if (!b) return;
  pres = +b.dataset.p; render();
});
// ---------- Choisir un trajet sur le graphique ou la carte ----------
// Graphique : le point le plus proche du doigt (à 30 px au plus) choisit son trajet ; au clavier, le point visé.
function choisirDansNuage(e) {
  const svg = e.target.closest('.nuage svg');
  if (!svg) return;
  if (e.type === 'keydown') {
    const p = e.target.closest('[data-n]');
    if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choisirSurPlace(+p.dataset.n); }
    return;
  }
  const proches = [...svg.querySelectorAll('[data-n]')].map(p => { const b = p.querySelector('.n-cible').getBoundingClientRect(); return { id: +p.dataset.n, d: Math.hypot(b.left + b.width / 2 - e.clientX, b.top + b.height / 2 - e.clientY) }; });
  const p = proches.sort((a, b) => a.d - b.d)[0];
  if (p && p.d <= 30) choisirSurPlace(p.id);
}
// Téléphone : le graphique ne bouge pas sous le doigt, même si une consigne apparaît au-dessus (3.44.0).
function choisirSurPlace(id) {
  if (ecranLarge()) return choisir(id);
  const haut = () => $('nuage').getBoundingClientRect().top, y = haut();
  choisir(id, true);
  scrollBy({ top: haut() - y, behavior: 'instant' });
}
$('list').addEventListener('click', e => {
  const b = e.target.closest('#feuille, #detail, [data-etape]');
  if (!b) return;
  if (b.dataset.etape) return voirEtape(+b.dataset.etape);
  const cout = b.id === 'detail', ouvrir = !(cout ? detailOuvert : feuilleOuverte);   // un seul volet à la fois
  detailOuvert = cout && ouvrir; feuilleOuverte = !cout && ouvrir; pleinOuvert = false;
  if (etapeVue !== null) voirEtape(etapeVue);   // repliée : tout le trajet
  if (feuilleOuverte) compter('feuille de route');
  render(); $(b.id).focus({ preventScroll: true });
  // Téléphone : « Étapes » monte le panneau pour lire la feuille, et rend la carte une fois repliée (3.122.0, choix de l'auteur), sauf si on l'a bougé entre-temps.
  const avant = volet();
  if (!cout && !ecranLarge()) { if (ouvrir && avant === 1) { poserVolet(2); monteEtapes = true; } else if (!ouvrir && monteEtapes) poserVolet(1); }
  setTimeout(() => montrerCadre(`#${b.id}`, ouvrir), volet() === avant ? 0 : 280);   // une fois le panneau arrivé
});
/** Là où défiler pour voir le bas de la carte du résultat (Maps), sans jamais cacher `debut` : trop longue, elle se lit depuis là (3.88.0). */
function versCadre(debut) {
  const cadre = $('list').querySelector('.cadre'), d = cadre?.querySelector(debut); if (!d) return 0;
  const haut = Math.max(0, ...[$('epingle'), $('poignee')].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect().bottom));
  return Math.max(0, scrollY + Math.min(cadre.getBoundingClientRect().bottom + 8 - innerHeight, d.getBoundingClientRect().top - haut - 8));
}
/** Un volet ouvert par le bouton `debut` (étapes et stations, coût) se montre entier, sans avoir à défiler (3.64.0) ; replié, la carte du résultat revient entière. */
function montrerCadre(debut, ouvert = true) {
  const y = versCadre(ouvert ? debut : '.dist');
  if (ouvert ? y > scrollY : y < scrollY) defilerDoux(behavior => scrollTo({ top: y, behavior }));
}
$('list').addEventListener('click', choisirDansNuage);
$('list').addEventListener('keydown', choisirDansNuage);
// ---------- Volet du téléphone ----------
// Téléphone et pliant fermé : le panneau a trois hauteurs (3.39.0) : rangé (0 : la carte prend l'écran), à mi-hauteur (1),
// monté sous la plaque (2 : la carte passe dessous, sans bouger). Une hauteur de plus ou de moins : par les deux
// flèches de la poignée (3.121.0, demande de l'auteur), ou en la glissant. La toucher entre les flèches ne fait plus rien (3.121.1).
let monteEtapes = false;   // monté par « Étapes », et pas bougé depuis
const volet = () => (document.body.classList.contains('carte-pleine') ? 0 : document.body.classList.contains('volet-haut') ? 2 : 1);
function poserVolet(n) {
  const avant = volet(), c = document.body.classList;
  if (n === avant) return;
  monteEtapes = false;
  c.toggle('remonte', avant === 0);   // la carte rapetisse après le panneau (styles.css)
  c.toggle('carte-pleine', n === 0); c.toggle('volet-haut', n === 2);
  clearTimeout(poserVolet.t); poserVolet.t = setTimeout(() => c.remove('remonte'), 300);
  boutsVolet(n);
  if (n === 0 || avant === 0) defilerDoux(behavior => scrollTo({ top: 0, behavior }));   // entre 1 et 2, ce qu'on lit reste en place
  setTimeout(retrouverTrajet, n === 0 ? 0 : 300);
}
const cartePleine = oui => poserVolet(oui ? 0 : 1);
/** La flèche qui ne mène nulle part se grise ; pas `disabled` : un glissement qui part d'elle serait perdu. */
const fleches = $('poignee').querySelectorAll('[data-volet]'), cranVolet = d => Math.min(2, Math.max(0, volet() + d));
function boutsVolet(n) { for (const b of fleches) b.setAttribute('aria-disabled', n === (+b.dataset.volet > 0 ? 2 : 0)); }
// Barre d'avancement épinglée en haut de l'écran dès que la plaque (départ, arrivée, barre) en sort (demande du
// 11 décembre 2026 : suivre l'exploration en lisant l'escalier).
new IntersectionObserver(([e]) => document.body.classList.toggle('plaque-cachee', !e.isIntersecting)).observe($('plaque'));
// Le panneau part dès 24 px de glissement, sans attendre que le doigt se lève.
let glisse = { y: null, fait: false };
$('poignee').addEventListener('pointerdown', e => {
  glisse = { y: e.clientY, fait: false };
  if (!e.target.closest('button')) e.currentTarget.setPointerCapture(e.pointerId);   // le doigt peut sortir de la poignée ; sur une flèche, la capture volerait son clic
});
$('poignee').addEventListener('pointermove', e => {
  const dy = e.clientY - glisse.y;
  if (glisse.y === null || glisse.fait || Math.abs(dy) <= 24) return;
  glisse.fait = true; poserVolet(cranVolet(dy < 0 ? 1 : -1));
});
for (const fin of ['pointerup', 'pointercancel']) $('poignee').addEventListener(fin, () => { glisse.y = null; });
$('poignee').addEventListener('click', e => {
  if (glisse.fait && e.detail) return;   // la fin d'un glissement n'est pas un toucher
  const b = e.target.closest('[data-volet]');
  if (b) poserVolet(cranVolet(+b.dataset.volet));
});
$('v-graph').addEventListener('click', choisirDansNuage);
$('v-graph').addEventListener('keydown', choisirDansNuage);
$('v-taille').addEventListener('click', () => { vignetteGrande = !vignetteGrande; redessinerNuage(); retrouverTrajet(); });
$('v-ouvrir').addEventListener('click', () => { vignetteOuverte = !vignetteOuverte; redessinerNuage(); recadrerCarte(); });
addEventListener('resize', () => { clearTimeout(redessinerNuage.t); redessinerNuage.t = setTimeout(() => { carteAccueil(); if (dernierClassement && $('list').clientWidth !== depenses.l) render(); else redessinerNuage(); }, 150); });
// « Méthode de calcul », carte des péages et notes de version : plein écran une fois ouvertes (styles.css) ; Échap les referme.
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const ouverts = [$('calcul'), $('autoroutes'), $('notes')].filter(d => d.open);
  for (const d of ouverts) d.open = false;
  if (!ouverts.length) fermerModif();
});
// ---------- Page « Carte des péages » ----------
// Carte des péages (3.80.0, carte-peages.js) : ses données n'arrivent qu'à la première ouverture, puis elle reste prête.
let pagePeages = null;
$('autoroutes').addEventListener('toggle', async () => {
  if (!$('autoroutes').open || typeof L === 'undefined') return;
  $('a-etat').hidden = true;
  try {
    pagePeages ||= Promise.all([...['carte-peages.js', 'autoroutes-data.js', 'aires-data.js', 'aires-fiches.js'].map(charger), lireLesEnseignes()]).then(([m, { AUTOROUTES }, aires, { FICHES }]) =>
      m.dessiner($('a-carte'), { L, fond: fondDeCarte(), couleur: couleurCSS, cadre: FRANCE, flux: sites(), autoroutes: AUTOROUTES, aires, fiches: FICHES, enseignes, logo: logoSta, fiche: $('a-fiche'), legende: $('a-leg') }));
    (await pagePeages).cadrer();
  } catch (e) { pagePeages = null; $('a-etat').hidden = false; }
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { pagePeages?.then(p => p.peindre()).catch(() => {}); });   // une page qui n'a pas pu se charger le dit déjà
addEventListener('resize', () => { if ($('autoroutes').open) pagePeages?.then(p => p.cadrer()).catch(() => {}); });

// ---------- Assistant usure ----------
const cent = v => `${(v * 100).toFixed(2).replace('.', ',')} €/100 km`;   // 0,0844 €/km → « 8,44 €/100 km »
function afficherAssistant() {
  const w = actif().wiz || (actif().wiz = assistantPour(actif().nom));
  $('wbody').innerHTML = w.postes.map((p, i) => `<tr>
<td>${esc(p.nom)}</td>
<td><input type="number" min="0" step="any" inputmode="decimal" data-w="${i}" data-f="prix" value="${p.prix}" aria-label="${esc(p.nom)} : prix en euros"></td>
<td><input type="number" min="0" step="any" inputmode="numeric" data-w="${i}" data-f="km" value="${p.km}" aria-label="${esc(p.nom)} : durée de vie en km"></td>
<td data-out="${i}"></td></tr>`).join('');
  $('dva').value = w.decote.actuelle; $('dvf').value = w.decote.future; $('dkm').value = w.decote.km;
  $('rev').checked = w.revision.actif; $('rvp').value = w.revision.prix; $('rvk').value = w.revision.km;
  calculerAssistant();
}
function calculerAssistant() {
  const w = actif().wiz, u = usureParKm(w);
  u.postes.forEach((v, i) => { const td = document.querySelector(`[data-out="${i}"]`); if (td) td.textContent = (v * 100).toFixed(2).replace(".", ","); });
  $('dout').textContent = cent(u.decote);
  $('revp').hidden = !w.revision.actif;
  $('wtot').textContent = cent(u.total);
  return u.total;
}
const val = id => nombre($(id).value) || 0;
$('wiz').addEventListener('input', e => {
  const w = actif().wiz, t = e.target;
  if (t.dataset.w != null) w.postes[+t.dataset.w][t.dataset.f] = nombre(t.value) || 0;
  w.decote = { actuelle: val('dva'), future: val('dvf'), km: val('dkm') };
  w.revision = { actif: $('rev').checked, prix: val('rvp'), km: val('rvk') };
  calculerAssistant(); store.set(PKEY, profils);
});
$('wapp').addEventListener('click', () => {
  $('usure').value = versChamp('usure', calculerAssistant());
  render();
  $('wapp').textContent = 'Appliqué'; setTimeout(() => { $('wapp').textContent = 'Appliquer au profil'; }, 1500);
});

// Départs vers Maps : comptés sans rien dire du trajet ; le trajet, lui, est retenu sur cet appareil seulement (lance.js).
const partir = id => { const x = id && dernierClassement?.rows?.find(x => x.id === +id); if (x) { compter('maps', CRANS[cranVu()]); lancer(x); } };
$('list').addEventListener('click', e => partir(e.target.closest('a.maps')?.dataset.parti));
/** Au premier lien vers Maps qui a des points de passage (3.155.0, demande de l'auteur) : dire d'où viennent ces « arrêts ». « J'ai compris » ouvre Maps, et la
 *  bulle ne revient plus ; fermée à côté, elle reviendra. Son bouton est un vrai lien : le téléphone ouvre Maps comme d'habitude. */
const BMKEY = 'rr-bulle-maps', bulleMaps = $('bulle-m');
document.addEventListener('click', e => {
  const a = e.target.closest('a.maps'), n = a && a.id !== 'bm-ok' && !store.get(BMKEY) && bulleMaps.showModal ? (new URL(a.href).searchParams.get('waypoints') || '').split('|').filter(Boolean).length : 0;
  if (!n) return;
  e.preventDefault(); e.stopPropagation();
  const station = a.querySelector('.pic');
  $('bm-x').textContent = `À chacun, toucher « Prochain arrêt »${station ? ', sauf à la station' : ''}.`;
  $('bm-ok').href = a.href; $('bm-ok').dataset.parti = a.dataset.parti || '';
  bulleMaps.showModal();
}, true);
$('bm-ok').addEventListener('click', () => { store.set(BMKEY, 1); bulleMaps.close(); partir($('bm-ok').dataset.parti); });
bulleMaps.addEventListener('click', e => { if (e.target === bulleMaps) bulleMaps.close(); });
$('list').addEventListener('click', e => { if (e.target.closest('#garder-l')) garderLance(); });

// ---------- Suggestions d'adresses ----------
const TKEY = 'rr-trajets', FKEY = 'rr-favoris', trace = d => `<svg class="pic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const HORLOGE = trace('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'), POUBELLE = trace('<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10.2 10.5v5.5M13.8 10.5v5.5"/>'), COCHE = trace('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), VISEUR = trace('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'), STYLO = trace('<path d="M4 20h4L19 9l-4-4L4 16v4z"/>');
let trajets = lireTrajets(store.get(TKEY)), favoris = lireFavoris(store.get(FKEY), trajets), renomme = -1;   // `renomme` : le favori dont on change le nom
function autocompletion(id) {
  const inp = $(id), ul = $(id + '-l');
  let items = [], sel = -1, timer = 0, ctrl = null;
  const fermer = () => { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); sel = -1; };
  const surligner = i => {
    sel = i;
    [...ul.children].forEach((li, j) => li.setAttribute('aria-selected', String(j === i)));
    if (i >= 0) inp.setAttribute('aria-activedescendant', `${id}-o${i}`); else inp.removeAttribute('aria-activedescendant');
  };
  // Le clavier couvrait les lieux proposés (3.145.0) : le champ monte s'il le faut ; le lieu choisi, la page revient où elle était.
  let avantHausse = null;
  const hausser = () => {
    const v = window.visualViewport, y = Math.max(0, scrollY + inp.getBoundingClientRect().top - 10);
    if (ul.hidden || !v || y <= scrollY || ul.getBoundingClientRect().bottom <= v.offsetTop + v.height) return;
    avantHausse ??= scrollY; defilerDoux(behavior => scrollTo({ top: y, behavior }));
  };
  const choisir = i => {
    const l = items[i]; if (!l) return;
    choix[id] = l; inp.value = l.name; fermer(); majTrajets(); partirDavance();
    if (avantHausse !== null) { const top = avantHausse; avantHausse = null; defilerDoux(behavior => scrollTo({ top, behavior })); }
  };
  const montrer = l => {
    items = l;
    if (!l.length || document.activeElement !== inp) { fermer(); return; }
    ul.innerHTML = l.map((x, i) => `<li role="option" id="${id}-o${i}" aria-selected="false" data-i="${i}">${x.connu ? HORLOGE : ''}<span>${esc(x.name)}${x.detail ? `<small>${esc(x.detail)}</small>` : ''}</span></li>`).join('');
    ul.hidden = false; inp.setAttribute('aria-expanded', 'true'); sel = -1; hausser();
  };
  window.visualViewport?.addEventListener('resize', hausser);   // le clavier s'ouvre après la liste
  // Lieux déjà utilisés (3.67.0) : au toucher du champ, puis en tête des suggestions dès la première lettre, sans attendre le réseau.
  const connus = n => lieuxRecents(trajets, lieuSu(id) ? '' : inp.value, { sauf: [$('from').value, $('to').value], n }).map(l => ({ ...l, connu: true }));
  let entre = false;
  inp.addEventListener('focus', () => { entre = true; });
  inp.addEventListener('click', () => { if (entre && lieuSu(id)) inp.select(); entre = false; if (ul.hidden) montrer(connus(5)); });   // lieu déjà rempli : la frappe le remplace
  inp.addEventListener('input', () => {
    choix[id] = null; clearTimeout(timer); if (ctrl) ctrl.abort();
    const l = connus(3); montrer(l);
    if (inp.value.trim().length < 3) return;
    timer = suggTimer[id] = setTimeout(async () => {
      ctrl = new AbortController();
      let vus; try { vus = await suggest(inp.value, { signal: ctrl.signal }); } catch (e) { return; /* annulée ou hors ligne */ }
      montrer([...l, ...vus.filter(x => !l.some(y => y.name === x.name))].slice(0, 6));
    }, 350);   // on attend une pause dans la frappe : Photon est un service partagé
  });
  inp.addEventListener('keydown', e => {
    if (ul.hidden) { if (e.key === 'ArrowDown') { e.preventDefault(); montrer(connus(5)); } return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); surligner((sel + 1) % items.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); surligner((sel - 1 + items.length) % items.length); }
    else if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); choisir(sel); }
    else if (e.key === 'Escape') { e.stopPropagation(); fermer(); }   // la liste d'abord, « Modifier » au second Échap
  });
  // Choisie au relâchement (3.101.1) : fermée dès l'appui, la liste laissait la fin du geste au trajet récent caché dessous, et sa recherche partait.
  ul.addEventListener('mousedown', e => e.preventDefault());   // le champ garde le focus, sinon la liste se ferme avant le clic
  ul.addEventListener('click', e => { const li = e.target.closest('li'); if (li) choisir(+li.dataset.i); });
  inp.addEventListener('blur', () => { avantHausse = null; setTimeout(fermer, 150); if (id === 'from' && !inp.value.trim()) departDici(); });
}
autocompletion('from'); autocompletion('to');

// ---------- Favoris et historique (3.67.0, 3.148.0) : un toucher remplit les champs ----------
function garderTrajets(l) { trajets = l; store.set(TKEY, l); majTrajets(); }
function garderFavoris(l) { favoris = l; store.set(FKEY, l); majTrajets(); }
/** L'historique dit d'où l'on avait cherché : la position prend le nom de sa ville (les bourgs, chargés à la demande). */
async function nommerPositions() {
  const bourgs = await charger('bourgs-data.js').then(m => m.BOURGS).catch(() => []), villes = [...VILLES, ...bourgs];
  if (!trajets.some(t => t.from.name === ICI || t.to.name === ICI)) return;
  garderTrajets(trajets.map(t => ({ ...t, from: nommerPosition(t.from, villes), to: nommerPosition(t.to, villes) })));
}
/** L'étoile de l'arrivée saisie et les deux lignes de pastilles ; `touchee` : celle qui vient de remplir les champs reste là, cerclée. */
function majTrajets(touchee) {
  const from = lieuSu('from'), to = lieuSu('to'), i = to ? rangFavori(favoris, to) : -1, l = historique(trajets, from && to ? { from, to } : null), n = x => esc(nomAffiche(favoris, x));
  if (i !== renomme) renomme = -1;
  $('fav').hidden = !to || to.name === ICI; $('fav').setAttribute('aria-pressed', String(i >= 0));
  refaire($('favoris'), favoris.map((f, k) => (k === renomme
    ? `<span class="puce on"><input id="renom" maxlength="${MAX_NOM}" value="${n(f)}" aria-label="Nom du favori" enterkeyhint="done" autocomplete="off"><button type="button" class="stylo jeter" data-jeter="${k}" aria-label="Retirer ${n(f)} des favoris">${POUBELLE}</button><button type="button" class="stylo" aria-label="Garder ce nom">${COCHE}</button></span>`
    : `<span class="puce${k === i ? ' on' : ''}"><button type="button" data-f="${k}" aria-pressed="${k === i}" aria-label="Aller à ${n(f)}"><b>${n(f)}</b></button>${k === i ? `<button type="button" class="stylo" data-renom="${k}" aria-label="Renommer ${n(f)}">${STYLO}</button>` : ''}</span>`)).join(''));
  // La cible à la place de « Ma position » (3.148.1, demande de l'auteur) ; la ville en plus seulement si deux trajets se ressemblent.
  const bout = (t, ici, la) => (!duGps(t[ici]) || rangFavori(favoris, t[ici]) >= 0 ? n(t[ici])
    : VISEUR + (t[ici].name !== ICI && l.some(x => x !== t && duGps(x[ici]) && memeLieu(x[la], t[la])) ? ` ${n(t[ici])}` : ''));
  if (touchee) for (const b of $('histo').children) { b.classList.toggle('on', b === touchee); b.firstChild.setAttribute('aria-pressed', b === touchee); }
  else refaire($('histo'), l.map(t => `<span class="puce h"><button type="button" data-v="${trajets.indexOf(t)}" aria-pressed="false" aria-label="De ${n(t.from)} à ${n(t.to)}"><i>${bout(t, 'from', 'to')}</i> → <b>${bout(t, 'to', 'from')}</b></button></span>`).join(''));
  for (const id of ['favoris', 'histo']) $(id).parentNode.hidden = !$(id).children.length;
  $('trajets').hidden = !favoris.length && !$('histo').children.length;
}
$('fav').addEventListener('click', () => {
  const l = lieuSu('to'); if (!l) return;
  const n = favoris.length; garderFavoris(basculerFavori(favoris, l));
  if (favoris.length > n) $('favoris').scrollLeft = $('favoris').scrollWidth;   // le nouveau se voit, avec son crayon
});
function garderNom(nom) { if (renomme < 0) return; const i = renomme; renomme = -1; garderFavoris(nom === null ? favoris : renommerFavori(favoris, i, nom)); }
$('favoris').addEventListener('mousedown', e => { if (e.target.closest('.stylo')) e.preventDefault(); });   // le champ garde le focus : sinon il se ferme avant que la poubelle soit touchée
$('favoris').addEventListener('focusout', e => { if (e.target.id === 'renom') garderNom(e.target.value); });
$('favoris').addEventListener('keydown', e => {
  if (e.target.id !== 'renom' || (e.key !== 'Enter' && e.key !== 'Escape')) return;
  e.preventDefault(); e.stopPropagation(); garderNom(e.key === 'Enter' ? e.target.value : null);
});
/** Le nom touché glisse jusqu'à son champ, qui s'allume en le recevant (3.147.0, demande de l'auteur : on voit que c'est pris). */
const ENVOL_MS = 420;
function envoler(source, id, nom) {
  const inp = $(id), a = source.getBoundingClientRect(), b = inp.getBoundingClientRect(), g = document.createElement('span');
  inp.value = nom;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  g.className = 'envol'; g.innerHTML = source.innerHTML; g.setAttribute('aria-hidden', 'true'); g.style.left = `${a.left}px`; g.style.top = `${a.top}px`; document.body.append(g);
  const but = `translate(${b.left + parseFloat(getComputedStyle(inp).paddingLeft) - a.left}px,${b.top + b.height / 2 - a.top - g.offsetHeight / 2}px)`;
  g.animate([{ transform: 'scale(.85)' }, { transform: but }], { duration: ENVOL_MS, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' }).finished.catch(() => {}).then(() => g.remove());
  const s = getComputedStyle(document.documentElement), c = n => s.getPropertyValue(n).trim();
  inp.animate([{ color: 'transparent' }, { color: 'transparent' }], { duration: ENVOL_MS });
  inp.animate([{ backgroundColor: c('--bleu-pale'), borderColor: c('--bleu-txt') }, {}], { delay: ENVOL_MS, duration: 800, easing: 'ease-out' });
}
// Un favori remplit l'arrivée, un trajet les deux champs ; la recherche attend « Comparer » : l'heure, les astuces et le véhicule viennent après (3.147.0, demande de l'auteur).
$('trajets').addEventListener('click', e => {
  const b = e.target.closest('button'), { f, v, renom, jeter } = b?.dataset || {}, la = l => (l.name === ICI ? ICI_A_LIRE : l);
  if (renom) { renomme = +renom; majTrajets(); $('renom').focus(); $('renom').select(); return; }
  if (jeter) { renomme = -1; garderFavoris(favoris.filter((x, k) => k !== +jeter)); return; }
  if (b?.matches('.stylo')) { garderNom($('renom').value); return; }
  const t = f ? { to: favoris[+f] } : trajets[v]; if (!t || $('go').disabled) return;
  if (t.from) { choix.from = la(t.from); envoler(b.querySelector('i'), 'from', choix.from.name); }
  const { nom, ...to } = la(t.to); choix.to = to; envoler(b.querySelector('b'), 'to', to.name);
  majTrajets(b.parentNode); partirDavance();
});
$('f').addEventListener('input', e => { if (e.target.id === 'from' || e.target.id === 'to') majTrajets(); });

/** Le lieu choisi dans les suggestions, ou null. */
const lieuSu = id => (choix[id] && choix[id].name === $(id).value ? choix[id] : null);
/** Le trajet lancé, relu au démarrage : le téléphone a pu fermer l'appli pendant que Maps guidait. */
lancee = lance.lire(store.get(LKEY));
function oublierLance() { lancee = null; taireRappel(); try { localStorage.removeItem(LKEY); } catch (e) { /* stockage indisponible */ } store.ecrit.delete(LKEY); }
if (!lancee) oublierLance();   // trop vieux
aMontrer = !!lancee; majReprise(); montrerIci(); situer();
/** « Ma position » lue il y a plus de cinq minutes : on a pu bouger. */
const datee = l => !!l && l.name === ICI && !(Date.now() - l.t < (lancee ? 30e3 : 5 * 60e3));   // un trajet lancé : on roule
/** Le lieu choisi, sinon une recherche d'adresse classique. « Ma position » est relue si elle date (3.67.2 ; avant, la recherche du
 *  lendemain partait de l'endroit de la veille). */
async function lieuDe(id) {
  const l = lieuSu(id);
  if (!l) return geocode($(id).value);
  if (!datee(l)) return l;
  return (await localiser()) || Promise.reject(new Error(SANS_POSITION));
}
// Départs « Ma position » déjà connus (3.78.0, trajets.js departConnu) : tout près, le même point est repris, et les réponses gardées
// servent encore. Maps part quand même du téléphone.
const DKEY = 'rr-departs';
let departs = lireDeparts(store.get(DKEY));
const ancrer = (a, b) => [a.name === ICI ? departConnu(departs, a, b) : a, b.name === ICI ? departConnu(departs, b, a) : b];
function noterDeparts(a, b) {
  for (const [l, autre] of [[a, b], [b, a]]) if (l.name === ICI) store.set(DKEY, departs = noterDepartConnu(departs, l, autre));
}

/** Le départ d'office (3.145.0, demande de l'auteur) : « Ma position », à l'ouverture et quand le champ reste vide. Rien n'est lu ici :
 *  la position l'est une fois l'arrivée choisie (`partirDavance`), ou à « Comparer ». Position refusée dans le navigateur : pas d'office. */
let dOffice = !!navigator.geolocation;
function departDici() {
  if (!dOffice || onglet !== 'trajet' || $('to').value === ICI) return;
  choix.from = ICI_A_LIRE; $('from').value = ICI; majTrajets();
}
/** Un lieu vient d'être choisi. Départ « Ma position » pas encore lu, accord déjà donné : on le lit, et les itinéraires partent d'avance. */
async function partirDavance() {
  const l = lieuSu('from');
  if (l && lieuSu('to') && datee(l) && store.get('rr-place') && !$('go').disabled) {
    const p = await localiser();
    if (!p || lieuSu('from') !== l) return;
    choix.from = p;
  }
  prendreAvance();
}

// Une longueur d'avance (3.67.0) : les deux lieux choisis, les premiers itinéraires partent sans attendre « Comparer », qui les trouve
// prêts (garde.js). Rien ne s'affiche. Quatre au plus : le serveur est partagé, et la recherche ne partira peut-être pas.
const AVANCE = 4;
let avance = '', avances = new Map();   // morceaux partis d'avance : la recherche les reprend tels quels, sans refaire la queue
function prendreAvance() {
  const l0 = [lieuSu('from'), lieuSu('to')], [a, b] = l0.every(Boolean) ? ancrer(...l0) : [], cle = a ? `${a.lat},${a.lon}>${b.lat},${b.lon}` : '';
  if (!cle || cle === avance || occupe() || datee(a) || datee(b)) return;
  avance = cle;
  const l = avances = new Map();
  for (const p of PROFILES.slice(0, AVANCE)) valhalla(() => {
    if (avance !== cle || occupe()) return null;
    const k = cleMorceau(a, b, p), r = route(a, b, p);
    l.set(k, r); r.catch(() => l.delete(k));
    return r;
  }).catch(() => {});
}

chargerReglages();
majDus();
carteAccueil();

// Clé TomTom : reçue par lien privé (`#cle=…`, jamais envoyé au serveur de la page), sinon celle du navigateur.
{
  const lien = location.hash;
  let gardee = null; try { gardee = localStorage.getItem('vpt-tomtom'); } catch (e) { /* stockage indisponible */ }
  if (/[#&](cle|voiture)=/.test(lien)) history.replaceState(null, '', location.pathname + location.search);   // la clé quitte l'adresse
  if (cleDuLien(lien) || voitureDuLien(lien, ENERGIES)) recevoirLien(lien, gardee); else majCleTT(gardee);
}
$('cletomtom').addEventListener('change', e => { const v = e.target.value.trim(); cleDuLien(v.slice(v.indexOf('#'))) || voitureDuLien(v, ENERGIES) ? recevoirLien(v) : majCleTT(v); });
$('lienperso').addEventListener('click', copierLienPerso);
$('partcle').addEventListener('click', partagerCle);
// Cache des réponses (garde.js) : nombre de réponses gardées, lu à l'ouverture des réglages (3.19.0). Sept jours pour les itinéraires.
const reponses = n => `${n.toLocaleString('fr-FR')} réponse${n > 1 ? 's' : ''}`;
async function etatCache() {
  const n = await compterGarde();
  if (n === 0) $('cache-etat').textContent = 'Cache vide';
  else if (n !== null) $('cache-etat').textContent = `${reponses(n)} gardée${n > 1 ? 's' : ''} 7 jours`;
}
$('regl').addEventListener('toggle', () => { if ($('regl').open) etatCache(); });
$('vidercache').addEventListener('click', async () => {
  const n = await compterGarde();
  await viderGarde(); await taireRappel();
  $('cache-etat').textContent = `Cache vidé${n ? ` (${reponses(n)})` : ''}`;
});
// Repartir comme à la première visite (3.70.1). Seulement ce qui est à l'appli : d'autres pages partagent l'adresse du site.
$('toutsuppr').addEventListener('click', async () => {
  if (!confirm('Supprimer véhicules, favoris, réglages et clé TomTom de cet appareil ?')) return;
  await viderGarde(); await taireRappel();
  try { for (const k of Object.keys(localStorage)) if (/^(rr|vpt)-/.test(k)) localStorage.removeItem(k); } catch (e) { /* stockage indisponible */ }
  $('f').reset();   // Firefox remettrait les champs à l'identique
  location.replace(location.pathname);
});
// Lien reçu : …?de=…&a=…&temps=… remplit le trajet (bouton de partage retiré en 2.13.0 ; les anciens liens marchent).
const lien = lireTrajet(location.search);
const od = store.get('vpt-od');
if (od) { $('from').value = od.from || ''; $('to').value = od.to || ''; choix = { from: od.cfrom || null, to: od.cto || null }; }
{
  const avant = { v: $('from').value, l: choix.from }; departDici();
  navigator.permissions?.query({ name: 'geolocation' }).then(d => {
    if (d.state !== 'denied') return;
    dOffice = false; if (choix.from === ICI_A_LIRE) { $('from').value = avant.v; choix.from = avant.l; majTrajets(); }   // le dernier départ, comme avant
  }).catch(() => { /* navigateur sans cette question */ });
}
$('f').addEventListener('submit', run);
if (lien) {
  // Lien reçu : on remplit (avec les coordonnées du lien s'il en a : pas de recherche d'adresse) et on nettoie
  // l'adresse (recharger la page ne relance rien). La recherche attend « Comparer » : le temps de vérifier
  // sa voiture et le mode pro (raccourcis au-dessus du bouton).
  const lieu = l => (l.lat != null ? { lat: l.lat, lon: l.lon, name: l.nom } : null);
  $('from').value = lien.de.nom; $('to').value = lien.a.nom; choix = { from: lieu(lien.de), to: lieu(lien.a) };
  if (lien.limite !== null) { limite = lien.limite; limiteLien = true; }   // la dernière marche dans ce détour (render)
  history.replaceState(null, '', location.pathname);
  $('st').className = ''; $('st').textContent = 'Trajet reçu. Vérifier le véhicule et le mode, puis « Comparer ».'; prendreAvance();
}
majTrajets();
$('swap').addEventListener('click', () => { const t = $('from').value; $('from').value = $('to').value; $('to').value = t; choix = { from: choix.to, to: choix.from }; majTrajets(); prendreAvance(); });
$('stopx').addEventListener('click', arreter);
$('epingle').addEventListener('click', e => { if (e.target.closest('[data-stop]')) arreter(); });
$('list').addEventListener('click', e => {
  if (e.target.closest('#vdom')) { voirDomines = !voirDomines; render(); return; }
  if (e.target.closest('[data-badge]')) { poserBadge(true); return; }
  const ra = e.target.closest('[data-rappel]');
  if (ra) { rappelerPeage(fluxVu, +ra.dataset.rappel); return; }
  const li = e.target.closest('.tr');
  if (li) choisir(+li.dataset.i);
});

// ---------- Appli installable (PWA) ----------
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* pas installable : l'appli marche quand même */ });
// Android (Chrome, Samsung Internet) : bouton « Installer » quand le navigateur le propose.
let invitation = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invitation = e; $('installer').hidden = false; });
$('installer').addEventListener('click', async () => {
  if (!invitation) return;
  invitation.prompt(); await invitation.userChoice.catch(() => null);
  invitation = null; $('installer').hidden = true;
});
addEventListener('appinstalled', () => { $('installer').hidden = true; });

// Plaque départ / arrivée : le crayon rouvre la saisie ; « Calculer » ouvre l'assistant usure.
// « Ma position » : le départ est l'endroit où tu es, comme dans Waze (rien n'est envoyé ailleurs qu'au calcul d'itinéraire).
/** La position du téléphone, ou null avec un message. Une seule lecture à la fois. */
let positionEnCours = null;
const POSITION_REFUSEE = 'Position refusée ou indisponible. Saisir une adresse.';
/** Le départ change : le refus n'a plus lieu d'être (3.154.0). */
$('from').addEventListener('input', () => { $('from').removeAttribute('aria-invalid'); if ($('st').textContent === POSITION_REFUSEE) { $('st').className = ''; $('st').textContent = ''; } });
const localiser = () => positionEnCours ||= lirePosition().finally(() => { positionEnCours = null; });
function lirePosition() {
  const st = $('st'), rate = t => { st.className = 'err'; st.textContent = t; return null; };
  if (!navigator.geolocation) return Promise.resolve(rate('Position indisponible sur cet appareil.'));
  st.className = ''; st.textContent = 'Localisation…';
  return new Promise(ok => navigator.geolocation.getCurrentPosition(
    p => { st.textContent = ''; store.set('rr-place', 1); ok({ lat: +p.coords.latitude.toFixed(5), lon: +p.coords.longitude.toFixed(5), name: ICI, t: Date.now() }); },
    () => { $('from').setAttribute('aria-invalid', 'true'); ok(rate(POSITION_REFUSEE)); }, { timeout: 10000, maximumAge: lancee ? 10000 : 300000, enableHighAccuracy: !!lancee }));
}
$('ici').addEventListener('click', async () => {
  const l = await localiser(); if (!l) return;
  choix.from = l; $('from').value = l.name; majTrajets(); prendreAvance();
});
// « Modifier le trajet » : le formulaire revient, plein écran sur téléphone. La croix (ou Échap) ramène aux résultats, avec le
// départ et l'arrivée de la recherche affichée (3.45.0) ; elle disparaît quand une nouvelle recherche part.
let avantModif = null;
const lireModif = () => ({ onglet, autreDe, from: $('from').value, to: $('to').value, choix: { ...choix }, jour: $('jour').value, heure: $('heure').value, arriver });
$('edit').addEventListener('click', () => {
  avantModif = lireModif();
  $('fermer').hidden = false; $('f').classList.remove('replie'); $('regl').open = false; $('from').focus();
});
function fermerModif() {
  if (!avantModif || $('fermer').hidden || $('f').classList.contains('replie')) return;   // rien à retrouver : Échap à l'accueil
  poserOnglet(avantModif.onglet); autreDe = avantModif.autreDe;
  $('from').value = avantModif.from; $('to').value = avantModif.to; choix = avantModif.choix; $('jour').value = avantModif.jour; $('heure').value = avantModif.heure; arriver = avantModif.arriver; majQuand(); majTrajets();
  if ($('st').classList.contains('err')) { $('st').className = ''; $('st').textContent = ''; }   // l'erreur parlait de la saisie abandonnée
  $('f').classList.add('replie'); $('regl').open = false; $('edit').focus();
}
$('fermer').addEventListener('click', fermerModif);
$('reglbtn').addEventListener('click', () => { $('regl').open = !$('regl').open; });
$('regl').addEventListener('toggle', () => { $('reglbtn').setAttribute('aria-expanded', String($('regl').open)); requestAnimationFrame(placerEtapes); });   // les étiquettes de la carte contournent ce qui la recouvre
$('wizbtn').addEventListener('click', () => { $('wiz').open = true; $('wiz').scrollIntoView({ behavior: 'smooth', block: 'start' }); });

// La recherche ne part que sur « Comparer » (3.26.0, décision de l'auteur) : ni au rechargement de la page (la relance
// de la 3.2.0 surprenait, par exemple pour changer un réglage), ni par la touche Entrée dans un champ. Après un
// rechargement, « Comparer » rejoue les réponses gardées par l'onglet (garde.js) en quelques secondes.
$('f').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) e.preventDefault(); });

compter('ouverture');
