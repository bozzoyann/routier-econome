# Routier économe : le brief

Ce que l'appli fait **aujourd'hui** et ce qui vient. Les raisons et les essais sont dans [`HISTORIQUE.md`](HISTORIQUE.md) ; la version longue d'avant la 3.35.0 est dans l'historique Git de ce fichier.

## Objectif

Comparer plusieurs itinéraires en voiture et montrer, pour chacun, **la durée et le coût réel** (carburant, usure, péage). L'appli recommande, l'utilisateur décide.

- **Pourquoi** : les GPS optimisent le temps seul. Payer 15 € de péage pour gagner une minute, c'est payer son heure 900 €.
- **Ce qui manque ailleurs** : l'usure n'est jamais comptée, et il faut ouvrir les trajets un par un pour comparer.
- **Principe** : le coût marginal. On ne compte que ce qui change avec la route. Assurance, contrôle technique et révision annuelle sont exclus.
- **Trajets de référence** : Toulouse → Lyon (long, l'autoroute fait un grand détour) et Paris → Rouen (court, autoroute et nationale presque parallèles).

## Comment l'appli cherche

`recherche.js`, commun à l'appli et au banc d'essai. Un départ de requête par seconde au plus, une à la fois ; les deux prochaines sont déjà dans la file pendant un calcul, pour qu'elle ne reste pas vide. Les réponses sont gardées sept jours : depuis « Ma position », un départ déjà connu est repris à 1 km près (2 % du trajet sous 50 km, `departConnu`), et Maps part quand même du téléphone.

```mermaid
flowchart LR
  A["Prix du carburant<br/>et vent"] --> B["1. Six réglages<br/>6 requêtes"]
  B --> C["2. Trajets mixtes<br/>8 au plus"]
  C --> D["3. Villes étapes<br/>6 au plus"]
  D --> E["4. Exploration<br/>80 requêtes au plus"]
  B -.-> P["Péages et limitations<br/>carte embarquée"]
  D --> F["Trafic<br/>(avec une clé)"]
  E --> G["5. Sorties-rentrées<br/>vérifiées"]
```

1. **Six réglages** contrastés sur le trajet complet, chacun avec ses variantes. Les péages exacts viennent de la carte embarquée (`autoroutes.js`), avant le premier affichage : le premier prix est le bon. Le serveur ne les lit plus qu'hors de France et sur un trajet quotidien (feux, ronds-points).
2. **Trajets mixtes** : sans autoroute là où elle fait un détour, autoroute là où elle est directe.
3. **Villes étapes** : sur un morceau plus court, le serveur propose des variantes qu'il ignore sur le trajet complet.
4. **Exploration** : entrées et sorties d'autoroute, doubles bascules, cinq villes étapes des deux côtés, six villes à l'écart de toutes les routes trouvées, et trois où ne passent que des routes lentes. Elle change le trajet recommandé sur 7 trajets d'essai sur 20 : elle reste, et tourne à chaque recherche. Quatre réglages de plus sur le trajet complet y passent après les écarts et les doubles bascules ; s'ils apportent une route, les pistes qu'elle ouvre sont ajoutées à la fin.
5. **Recollage** (`recoller.js`) : tous les trajets reçus deviennent un seul réseau, et l'appli y cherche elle-même les meilleurs mélanges. Aucune requête ; après chaque étape, pour que le bon prix arrive tôt. Pendant l'exploration, tous les six morceaux nouveaux. L'exploration, elle, se décide sur les seuls trajets du serveur. Son réseau est gardé d'un passage à l'autre : seuls les nouveaux trajets s'y ajoutent. Chaque mélange se cherche au péage estimé, puis au vrai, lu sur la carte embarquée.
6. **Ruses** : chaque trajet reçoit un double à 110 sur autoroute, et une version « sortie puis reprise » quand deux tickets coûtent moins qu'un (détour vérifié par le serveur).

Doublon : moins de 1 % d'écart en km **et** en temps, **et** autant de km payants (à 8 km près), **et** la même route à 3 km près (`memeRoute`). Rien n'est retiré en route : le moins cher des deux reste, au vrai prix (`sansJumeaux`). La même recherche donne donc toujours le même résultat.

## Comment l'appli choisit

Une seule règle (`cost.js` classer), depuis le trajet le plus rapide :

- une **marche** est le premier trajet qui fait gagner au moins **2 €** et **1 € toutes les N min** (N : seuil d'économie, 4 min par défaut, réglable de 30 s à 10 min) ;
- à 2 min ou 2 € près, on prend le moins cher s'il le vaut ;
- **recommandé** : la dernière marche dans le détour accepté (Pressé, **Équilibré**, Économe ou Max, au choix : 30 min, 1 h ou 2 h au-delà de 4 h de trajet, moins sur un trajet plus court, en pente entre 3 h et 4 h ; dépassé de 10 % au plus si ça rapporte le double du seuil ; en Pressé et Équilibré, dépassé de moitié au plus si chaque minute de plus rapporte 1 € et quatre fois le seuil, sauf au quotidien, `AFFAIRE`, 3.64.0 ; Max : sans limite, tant que ça rapporte 1 € toutes les 10 min) ; toucher un point du graphique change ce détour ;
- **Pressé prend le plus rentable** (`versRentable`, `plusRentable`, `CASSURE`) : dans son détour, la marche où l'escalier casse, si chaque minute rapporte ensuite au moins deux fois moins ; sinon, la dernière marche comme les autres. Les trajets rentables que l'escalier saute comptent aussi ;
- **Pressé au même trajet qu'Équilibré et Économe recule d'une marche** (`avant`) : la moins chère qui garde un quart du gain au moins, pour trois quarts du détour au plus ; sinon, les pastilles restent ensemble. Pas au quotidien ;
- **Équilibré au même trajet qu'Économe, ou à moins de 2 € de lui, prend la marche du milieu** (`entreDeux`) : celle qui passe le plus loin sous la droite de Pressé à Économe, sans regarder les aires ; s'il n'y en a pas, les deux pastilles restent ensemble ;
- à quelques euros près (réglage « Favoriser l'autoroute », de 0, désactivé, à 5 €, 3 par défaut), **une aire le plus souvent possible** (`versAires`, `aires.js`) : le trajet où l'on attend la prochaine aire au moins 3 min et un dixième de moins, en moyenne, devient le recommandé, pour 5 min de plus au maximum et sans 20 km de petites routes de plus, sauf en Max. Voies express comprises ; le premier quart du trajet, et la première heure, ne comptent pas ;
- à même prix (1 € près), **la grande route** (`versGrande`, `GRANDE_KM`, `GRANDE_MIN`) : un trajet avec 20 km de petites routes de moins (ni autoroute, ni nationale) devient le recommandé, pour 5 min de plus au maximum, sauf en Max, au quotidien et pour un détour choisi à la main ;
- **retirés** : moins de 1 € de gain sur le plus rapide, ou battus de loin (`enLice`) : seulement des points gris sur le graphique ; **écartés** (en gris) : un autre trajet est plus rapide et moins cher, ou presque pareil.

**Centimes** (`auCentime`, `regles`) : trajet unique dont le plus rapide coûte **moins de 10 €**. Prix au centime, une marche dès **50 centimes**, toutes les règles en euros quatre fois plus fines ; le prix de la minute ne change pas. Partout ailleurs, à l'euro ; les péages d'« Étapes » et du détail du coût restent exacts.

**Petit trajet** (moins d'une heure, `estPetit`) : ville ou route jugée aux vraies limitations (`villeLimites`), feux et ronds-points comptés, douze trajets retirés lus en plus (`LUS_PETIT`).

**Deux modes, deux seuils** (tableau « Détour accepté » de « Méthode de calcul », 3.93.0) : trajet quotidien, 4 €/mois pour 3 min (Max : 1,60 €, 3.95.0) et 2 €/mois au moins ; trajet unique, 1 € pour 4 min (réglable), 2 € au moins, 50 centimes sous 10 €. Mêmes minutes de détour sous 30 min. Le réglage du seuil n'agit que sur le trajet unique.

**Trajet quotidien** (moins de 30 min, bêta ; la plus courte entre la durée de l'appli et celle affichée, `dureeRef`) : la même règle avec des euros **par mois** (20 jours, l'aller seul : 20 trajets, 3.90.0) contre des minutes par trajet ; avec une clé TomTom, trafic à l'heure d'arrivée voulue.

**Heure de départ ou d'arrivée** (3.62.0, 3.147.0, avec une clé TomTom) : maintenant, partir à, ou arriver à, un jour sur 14 et une heure, de 10 en 10 minutes ; trafic habituel et vent prévu à cette heure. Arrivée choisie : chaque trajet a son départ (`departDe`), sans marge, à côté de la durée (`heureHtml`) ; l'heure choisie est en petit sous le trajet, en haut (`pQuand`).

## Modèle de coût

```math
C = \\frac{L_v c_v + L_r c_r + L_a c_a}{100} \\, p + L \\, u + \\text{péage}
```

`L` : km, en ville, route et autoroute ; `c` : conso (L/100 km) ; `p` : prix du litre ; `u` : usure (€/km).

| Terme | D'où il vient |
|---|---|
| **Type de route** | Autoroute : champ `highway` ou nom en A ; ville : moins de 50 km/h de moyenne ; route : le reste |
| **Temps** | Valhalla corrigé : autoroute × 0,90, route × 0,82 (110 km/h au plus ; × 0,74 avant la 3.49.0), dans les 10 premiers et derniers km : ville × 1,20, petite route loin d'une ville × 0,72 (`enCampagne`) ; villages × 0,60 |
| **Péage** | Ticket officiel de gare à gare (`tickets.js`), sinon tarif au km de l'autoroute, sinon 9 €/100 km ; ponts, tunnels, bacs et vignette suisse à leur prix (`ouvrages.js`) |
| **Carburant** | Prix moyen du jour à moins de 30 km du départ |
| **Relief** | ≈ 0,17 L d'essence par 100 m de montée, la moitié rendue en descente |
| **Vent** | Prévision à l'heure de passage, sur la part de l'air dans la conso |
| **Bouchons** | ≈ 1 L par heure perdue (avec une clé TomTom) |
| **À 110** | Autoroute limitée à 130 : temps × 130/110, conso −20 % (mesuré sur un aller-retour) |
| **Voyage pro** | Indemnités km − coût ; péage remboursé, hors coût |

## Coût au km d'une compacte essence à fort kilométrage

Valeur retenue : **8,5 c€/km** d'usure, affichée **8,5 €/100 km** dans l'appli (fourchette 6 à 11), hors carburant. On n'additionne que les postes qui augmentent avec les kilomètres. Les prix sont ceux d'un garage, main-d'œuvre comprise (devis moyens en ligne relevés en décembre 2026), et les valeurs viennent d'annonces relevées en 2026. Revu le 7 décembre 2026 (v1.45.0, 7 c€/km auparavant) pour être exhaustif : distribution, appoint d'huile, bougies et courroie d'accessoires, géométrie et volant moteur ont leur ligne, amortisseurs au prix garage.

| Poste | Base de calcul | c€/km |
| --- | --- | --- |
| Pneus | 4 pneus posés, 400 à 560 €, environ 40 000 km ([fiches-auto](https://www.fiches-auto.fr/articles-auto/argent-economie/s-2951-quel-est-le-cout-d-usage-d-une-voiture-pour-100-km-.php), dimensions courantes 195/60 R16 ou 205/50 R17) | 1,2 |
| Géométrie | Parallélisme, environ 80 €, à chaque train de pneus | 0,2 |
| Freins | Disques et plaquettes avant et arrière, environ 700 €, plus un jeu de plaquettes avant (≈ 200 €), tous les 80 000 km environ (devis moyens en ligne) | 1,1 |
| Embrayage et volant moteur | Kit et volant (souvent bimasse sur les petits turbos), environ 900 €, durée de vie de 150 000 à 200 000 km | 0,6 |
| Amortisseurs | 4 amortisseurs posés, environ 900 € au garage, environ 100 000 km (un poste souvent oublié) | 0,9 |
| Distribution et pompe à eau | Courroie (environ 120 000 km) ou chaîne qui s'allonge (150 000 à 200 000 km) : environ 750 € avec la pompe | 0,5 |
| Appoint d'huile | Consommation normale ≈ 0,25 L aux 1 000 km, au-delà de 0,5 L anormale ([L'argus](https://www.largus.fr/actualite-automobile/enquete-fiabilite-surconsommation-dhuile-les-moteurs-a-risque-7671384.html)) ; environ 12 € le litre. Certains petits turbos essence en brûlent jusqu'à 1 L aux 1 000 km ([Que Choisir](https://www.quechoisir.org/actualite-moteur-1-2-renault-400-000-voitures-en-danger-n67215/)) | 0,3 |
| Bougies et courroie d'accessoires | Environ 100 € et 150 €, tous les 60 000 à 80 000 km | 0,3 |
| Autres pièces et imprévus | Batterie, échappement, turbo, silentblocs, optiques… Une voiture de 10 ans demande 2,59 c€/km de maintenance selon Audatex ([L'argus](https://www.largus.fr/actualite-automobile/les-vieilles-25-plus-cheres-a-lusage-4891379.html)), révision comprise | 0,8 |
| Décote liée aux km | Compacte d'une dizaine d'années à fort kilométrage : de 5 000 à 7 000 € selon les annonces relevées en 2026. Au-delà de 100 000 km, la perte par km ralentit ([Capcar](https://www.capcar.fr/blog/impact-kilometrage-prix-voiture)) | 2,5 |
| **Total** | 8,4, arrondi | **8,5** |
| Révision, seulement au-delà de 20 000 km/an | 120 à 170 € tous les 20 000 km ou tous les ans (devis moyens en ligne) | +1,0 |

- **Exhaustif, donc plutôt haut** : hors décote, ces postes font 5,9 c€/km, plus du double de la moyenne Audatex (2,6), qui mêle des voitures bien et mal entretenues et des pièces moins chères que le garage. Un propriétaire qui achète ses pièces en ligne ou ne fait que le nécessaire peut baisser chaque ligne.
- **Profil « Compacte turbo 115 ch »** : son propre détail, à environ 9 c€/km (petit turbo essence 1.2 à chaîne, en fin de vie) : volant bimasse, amortisseurs ≈ 940 €, chaîne et pompe ≈ 800 €, appoint d'huile doublé (≈ 0,5 L aux 1 000 km, moteur réputé gourmand), décote de fin de vie ≈ 3 c€/km (1 500 € sur 50 000 km).
- **La révision** a lieu tous les 20 000 km ou tous les ans, au premier des deux termes atteint. En dessous de 20 000 km par an, c'est l'échéance annuelle qui tombe en premier : c'est alors un coût fixe, exclu du calcul.
- **La décote** est l'estimation la plus fragile. Elle vient de quelques annonces, pas d'une cote officielle.
- **Le barème fiscal** (37,4 c€/km au-delà de 5 000 km pour une 6 CV) inclut l'assurance et la décote d'une voiture moyenne, neuves comprises. Il ne mesure donc pas ce qu'on cherche ici ([economie.gouv.fr](https://www.economie.gouv.fr/particuliers/gerer-mon-impot-sur-le-revenu/impot-sur-le-revenu-tout-savoir-sur-le-bareme-des-frais)).
- **Les vraies factures sont la meilleure source.** Chaque ligne de ce tableau se remplace dans l'appli (« Affiner »).

## L'interface

Mobile d'abord ; **référence : un téléphone 21:9** (412 px de large), pour l'encombrement et les maquettes (auteur, 1er janvier 2027) ; le pliant ouvert (1031 × 689 : panneau à gauche, carte à droite) est un bonus, plié il ne compte pas.

- **La carte est toujours là** : en haut de l'écran sur téléphone, la liste défile dessous ; à droite en écran large, dès l'accueil.
- **Saisie** : départ (« Ma position » d'office, lue une fois l'arrivée choisie ou à « Comparer », jamais à l'ouverture, 3.145.0), arrivée (lieux déjà utilisés, puis suggestions pendant la frappe ; le nom dit la commune et le département), trois astuces sur une ligne (3.146.0 ; en tuiles avec leurs gains dans les réglages d'un résultat), le garage, « Comparer ». Le reste est replié dans « Paramètres de l'appli », sur un seul niveau. Les deux lieux choisis, les premiers itinéraires partent d'avance (`prendreAvance`).
- **Favoris et historique** (`trajets.js`, 3.67.0, 3.148.0) : deux lignes de pastilles sous « De » et « À », qui défilent du pouce. Un favori est une destination (l'étoile dans « À »), dans l'ordre d'ajout ; un crayon le renomme ou le jette quand il est choisi ; un seul logo par ligne, en tête. L'historique garde trente trajets, avec l'endroit d'où l'on avait cherché (`nommerPosition`), montré par la cible GPS (`duGps`). Un toucher remplit, les noms glissent vers les champs, sans lancer : l'heure, les astuces et le véhicule viennent après.
- **Première visite** : l'accroche, un exemple animé et le choix du véhicule, seuls à l'écran ; la saisie vient ensuite (3.150.0). De même quand le garage est vidé (3.152.2).
- **Péages sans barrière** (`flux-libre.js`) : une note sous le trajet qui en franchit (où payer, un rappel pour l'agenda), sauf avec un badge de télépéage ; en rouge sur la carte des péages (3.150.0). Le trajet lancé, ce qui reste à payer s'affiche à l'accueil jusqu'à la fin des 72 h, ou « C'est fait » (3.151.0).
- **Mon garage** (`garage.js`) : à la première ouverture, « Choisir un modèle, puis l'ajuster » propose neuf modèles courants et « Créer un véhicule », sans bouton « Comparer » tant que le garage est vide (départ, arrivée et garage cerclés de bleu tant qu'ils manquent, 3.125.0 ; « Choisir un véhicule pour comparer » à la place du bouton, 3.125.1 ; garage en tête, 3.126.0, jusqu'à ce que la fiche du premier véhicule se referme, 3.128.0 ; fiche ouverte, le bouton du bas dit « OK » et la replie, 3.153.0) ; celui qu'on touche entre au garage avec ses chiffres moyens, sa fiche ouverte. Conso : repliée, la moyenne seule, l'appli estime ville, route et autoroute ; dépliée, chacune se règle et la moyenne s'efface (`enDetail`, `basculerDetail`) ; réglée à la main, replier se confirme. Réservoir et jauge repliés ; gabarit, énergie, nom et usure sous « Plus de réglages », ouvert d'office par « Créer un véhicule » (3.153.1). Ensuite, une ligne par véhicule (conso, usure), le crayon pour le régler sur place (nom, gabarit, énergie, conso, usure), « Ajouter » pour un autre. Pas sur les résultats : on en change par « Modifier ». Fiche ouverte, « Supprimer » prend la place d'« Ajouter » (3.151.1).
- **Prix des carburants** (`carburant.js`) : dans les réglages, un par énergie du garage ; celui du jour autour du départ, ou celui qu'on saisit.
- **Résultat** : en tête, hors de la carte du trajet, les quatre détours et leur gain, ceux qui donnent le même trajet, ou deux trajets au même prix et au même temps (3.66.0 : celui de la première, `classerCrans`), réunis en une pastille, « Pressé (idem Équilibré et Économe) » ; Max se montre seulement s'il fait gagner au moins 5 € de plus qu'Économe, aux prix affichés, et une fois la recherche finie (`replierMax`, 3.142.0 ; toujours là de la 3.96.0 à la 3.141.0) ; caché, il n'a ni zone ni place sur le graphique, qui l'avait choisi voit Économe, et toucher Économe ouvre le graphique sur tous les trajets ; « Le plus rapide » quand il n'y a pas de détour utile (séparées et en tirets tant que la recherche tourne, 3.50.0 ; leurs noms seuls avant 20 %, 3.51.0 ; le résultat principal attend aussi, 3.52.0, un seul réglage : `MONTANTS_PC` ; la choisie s'ouvre sur la carte du résultat, comme un onglet, 3.53.0) ; puis le nom du trajet, les astuces à appliquer en route (limiteur à 110, sortie-rentrée ; 3.88.0), le prix et la durée ; la barre des dépenses (carburant, usure, péage, économie, montants dedans ; sa longueur est le prix du plus rapide ; la toucher ouvre le détail du coût, un relevé de ce qui l'explique : litres et prix du litre, relief, vent, bouchons, limiteur, sections payantes et leur prix, gain de la sortie-rentrée (astuces sur fond gris, comme en haut ; au quotidien, tout est par trajet, 3.89.1), km par type de route), « Étapes » et « Maps », puis le **graphique** (temps en plus, prix ; toucher un point choisit ce trajet ; en Max, tous les trajets y sont), puis l'escalier, qui ne sert qu'à comparer (3.86.0 ; toucher une ligne la choisit et ramène à la carte du résultat) : une ligne par trajet, dix au plus (les marches serrées passent dans « Voir N trajets de plus »), son écart avec la ligne du dessus, ses routes, ses villes. Une option qui rapporte affiche son gain.
- **Étapes** (`etapes.js` feuilleRoute, 3.61.0) : un bouton à côté de « Maps », dans la carte du résultat seulement, déplie les grandes lignes du trajet choisi, douze étapes au plus, avec l'heure de chaque changement, le trait de la couleur de la route, km et péage à sa gauche ; pour chacune, la route, le panneau à suivre dans sa couleur (bleu, vert, blanc ; en pointillés s'il est déduit), la sortie, le péage, le limiteur à 110, les km. Un point de 36 px par étape, puis 34 px pour le trait ; à l'ouverture, l'appli défile juste assez pour la montrer entière. Quand la ville du panneau est passée bien avant la fin de l'étape, le texte gris dit la direction suivante (`suite`). Une banlieue laisse la place à sa grande ville, et un panneau de carrefour ne sert pas de direction à une longue étape. Sur un panneau qui nomme plusieurs lieux, l'arrivée d'abord, sinon la ville où l'on passe et qui sert le plus longtemps (`nomsPanneau`) ; sur l'autoroute, une grande ville d'arrivée s'annonce de loin. Sans panneau connu, la direction vient d'un autre trajet qui l'a lu sur la même route, sinon du cap habituel de l'autoroute (`caps-data.js`), sinon de la ville où mène la route. La carte dit la même direction. Toucher une étape la montre sur la carte ; la toucher encore remontre tout. Le plein est une étape, en bande bleue (`poserArrets`) : la toucher ouvre la liste des stations.
- **Le plein compté** (`stations.js` `nbPleins`, `reserve`) : 10 min par arrêt (« Durée d'un plein », 5 à 20, 3.117.0) dans `r.min` (`r.pause` les dit, `brutMin` les ôte), avant d'entamer la réserve du véhicule (3.133.0 ; avant, 20 % de marge). À partir de 100 km : plus court, rien n'est compté.
- **La jauge du plein** (`jauge.js`) : un curseur gradué, de 5 % en 5 %, en litres ; à gauche ce qui reste, à droite ce qu'on met ; il vibre à chaque cran, plus fort aux quarts (Android). Trois fois : dans la fiche du véhicule, sous la taille du réservoir, « Je refais le plein quand il reste » (la réserve, de quelques litres à la moitié) ; dans l'onglet Station, « Réservoir maintenant » ; sous la pompe d'un trajet, « Réservoir au départ ». Au départ sur la réserve, il manque donc le plein habituel ; à partir de 100 km, réservoir à moitié plein (3.137.0 ; plein avant), et un bouton « Plein déjà fait » sur la carte dès qu'un plein est compté (`faitHtml`, 3.141.0 ; oublié à chaque recherche), qui annonce le trajet s'il change (`autreTrajet`). Les prix suivent le doigt ; carte, classement et trafic, quand on lâche.
- **Trouver une station** (`autour.js`) : l'onglet Station, autour de la position ou d'une adresse. « Le meilleur choix » (3.134.0 ; ce qu'on met, plus l'aller et le retour en euros, plus leurs minutes au seuil d'économie, `ranger`, 3.141.0 ; à moins de 20 centimes, la plus proche) ou la plus rapide ; ouverte à l'arrivée ; les autres et leur écart dessous.
- **Le plein sur un petit trajet**, moins de 100 km (`stations.js` `stationsPetit`) : le meilleur choix au seuil d'économie (`ranger`), les deux moins chères ensuite, et la plus rapide, étiquetées. Vingt détours mesurés au plus, cinq par requête ; rien ne s'affiche avant la fin. Après le meilleur choix, rangées par le prix de ce qu'on met, détour compris : c'est le chiffre affiché, à 10 centimes près ; les minutes du détour à côté. À moins de 20 centimes, la plus proche passe devant (`parPrix`). Horaires inconnus : écrits, sans pénalité.
- **La vraie place des stations** (`lirePlaces`) : celle d'OpenStreetMap quand l'État se trompe de 20 m à 3 km (6 669 stations, `enseignes-data.js`), sur la carte, pour les détours et dans Maps.
- **Ce qu'il reste en arrivant** (`resteA`) : « reste 12 L » sous le km de chaque station, à partir de 100 km, d'après la jauge et la consommation, une fois le départ dit (jauge ou « Plein déjà fait », 3.141.0).
- **Enseigne et carte** : l'enseigne de chaque station (`enseignes-data.js`, 98 % des stations de l'État), sinon la ville ; dans la liste, sur la carte, dans l'onglet Station, l'étape du plein et la fiche des aires ; son logo devant (`logos-data.js`), sinon la pompe ; sur la carte, il est dans un rond, toujours visible, et son étiquette s'il y a la place ; liste fermée, un petit logo seul, sous les villes : la route d'abord.
- **Le plein sur la route**, à partir de 100 km (`stations.js`) : la pompe, une icône entre « Étapes » et « Maps » ; ouverte, une station au départ, puis une tous les 200 km environ, trois au moins, aires d'autoroute comprises, ajoutées d'un toucher à Maps. Chaque détour est mesuré et s'affiche seul sous le prix. S'il faut un plein, le meilleur choix est coché d'office (`aCocher`, 3.140.0 ; la moins chère en 3.138.0) : détour payé, minutes comptées au seuil d'économie, à 10 min au plus, là où le réservoir le permet ; la moins chère reste dans la liste ; elle part dans Maps et s'écrit dans les étapes. Décochée, elle le reste. Son détour, et le plein même sans besoin (petit trajet, rien n'y est coché d'office), comptent dans la durée, l'arrivée et les étapes, pas dans les écarts (`halte`). Au-delà d'une par portion, les meilleures, minutes comptées ; plus de 10 min de détour seulement s'il en manque. Sous la ville : « Ouvert 24 h/24 » (automate, ou aire d'autoroute) ou « Horaires à vérifier ».
- **Signaler un problème** (`mesure.js`), dans les réglages : un message prêt à partager, sans lieu ni trajet. Compteurs anonymes dans le même module (GoatCounter, 3.70.0) : une liste fermée d'événements, refusables dans les réglages.
- **Graphique, sur écran large** : en vignette sur la carte, à réduire en pilule ou à agrandir (toute la largeur à droite du panneau ; la carte garde une bande au-dessus, recadrée sur le trajet). La courbe relie tous les trajets que rien ne bat ; les marches y sont les points pleins. Toutes les pistes de la recherche y sont, en points gris, même plus chères que le plus rapide ; celles qui dépassent le cadre se serrent dans une bande à droite, qui finit au temps de la plus longue. **En titre, « 602 trajets comparés »**, qui monte pendant la recherche ; les nouvelles pistes arrivent en bleu et passent au gris en une seconde ; la légende compte (« 8 rentables, 5 petits gains, 589 écartés », sa somme fait le titre : `etiquettes.js`).
- **Graphique, sur téléphone** : toujours grand, sous la barre des dépenses, « Ouvrir dans Maps » et la consigne d'un ticket coupé (« Limiteur à 110 », le 110 dans son panneau, s'écrit en tête, à côté de « Recommandé ») ; il reste en place quand on touche un point. Le même titre, au-dessus. Plié, il passe sous le bas de l'écran : c'est la **barre d'avancement** qui montre le travail, avec le même nombre, puis l'étape en cours, sur une ligne.
- **Panneau, sur téléphone** : trois hauteurs, par les deux flèches de la poignée ou en la glissant ; « Étapes » le monte tout seul. Rangé (la carte prend l'écran), à mi-hauteur (par défaut, carte visible), monté sous la plaque pour lire la liste.
- **Recherche en cours** : une voiture roule vers un drapeau, une seule barre pour toutes les étapes ; prix, bouton, graphique et carte bougent, sans un mot. À la fin, tout se pose et le bouton devient plein.
- **Carte** : les trajets des quatre pastilles, chacun dans sa couleur, le choisi en trait épais avec ses étapes ; ni prix ni trajets écartés. Le fond est repeint aux couleurs de l'appli (`fond.js`) ; les villes de passage y sont nommées avec leur route, dans sa couleur de panneau (`villesCarte`) : quatre grandes, puis un bourg dans chaque long trou, sept au plus ; une étiquette ne cache pas plus d'un dixième du trajet, sinon elle ne garde que la ville, ou s'efface. Les noms du départ et de l'arrivée se posent du côté qui montre le plus de trajet (`cadrerNoms`).
- **Un trajet se nomme par ses villes**, celles qui le distinguent des autres d'abord ; aux mêmes villes, ses routes font la différence. Tout est écrit en entier, sans rien déplier.
- **Méthode de calcul** (sans « et réglages », 3.154.0) : un terrain de jeu. En haut, épinglés, les pastilles, le résultat et le graphique, dont les points glissent ; dessous (à droite en écran large), tous les réglages qui changent les propositions : seuil d'économie, autoroute, À 110, sortie-rentrée, pro, prix du carburant, consommation, usure, jours par mois. Le résultat dit ce qu'il était avant les essais ; « Garder » les retient, « Annuler » ou fermer les oublie. Le seuil et l'autoroute ne se règlent que là. Puis la lecture du graphique, le prix, le tableau des limites de détour (tiré de `TRANCHES`), et des sujets repliés.
- **Charte** (`styles.css`, en tête) : bleu = la marque et le recommandé, vert = les euros gagnés ; la barre des dépenses reste dans la famille : bleu de la marque, bleu ciel et or (conso, usure, péage) ; six tailles de texte, trois arrondis. Jamais une couleur seule : le chiffre est écrit à côté.

## Architecture

Une page statique (GitHub Pages), sans serveur, sans compte, sans dépendance à installer. Réglages dans le navigateur.

| Fichier | Rôle |
|---|---|
| `index.html`, `styles.css`, `app.js` | La page, la charte, l'interface |
| `suivi-maps.js` | Étapes ajoutées au lien Maps là où le GPS quitterait la route |
| `lance.js` | Le trajet lancé dans Maps : retenu, repris en route, remplacé seulement à partir de 5 min ou 5 € ; est-on dessus |
| `recherche.js`, `mixtes.js`, `explore.js`, `recoller.js` | Le moteur de recherche, sans DOM ni réseau |
| `cost.js` | Le coût, les temps, le classement, les profils |
| `routing.js`, `garde.js` | Adresses et itinéraires, gardés sept jours ; trafic, vent et prix, quelques minutes à quelques heures |
| `autour.js` | Station autour d'un lieu : prix et horaires de l'État, détours Valhalla, trafic et horaires TomTom |
| `trajets.js`, `garage.js`, `stations.js`, `jauge.js` | Favoris et historique ; véhicules ; plein sur la route ; la jauge du plein |
| `enseignes-data.js`, `logos-data.js` | L'enseigne de chaque station, sa vraie place et son logo, chargés avec les prix (`outils/enseignes.mjs`, `outils/logos.mjs`) |
| `mesure.js` | Signalement, compteurs anonymes |
| `tickets.js`, `ouvrages.js`, `suisse.js`, `gares-data.js`, `peages-data.js` | Les péages |
| `trafic.js`, `meteo.js`, `carburant.js` | Trafic, vent, prix du jour |
| `autoroutes.js`, `autoroutes-data.js` | Où l'autoroute est payante et limitée à 130, chaussée par chaussée : péages exacts sans requête |
| `flux-libre.js`, `flux-libre-data.js` | Péages sans barrière d'un trajet, page de paiement, rappel d'agenda |
| `aires.js`, `aires-data.js` | Aires de repos et de service du côté du trajet, pour départager un match nul ; celles qui ont une station |
| `carte-peages.js`, `aires-fiches.js` | Page « Carte des péages » : payant, gratuit, aires avec station ; toucher une aire donne son nom, sa route, ses services et sa page Maps (chargée à son ouverture) |
| `villes.js`, `etapes.js`, `villes-data.js`, `bourgs-data.js`, `panneaux-data.js`, `caps-data.js` | Noms des trajets, repères sur la carte, feuille de route |
| `etiquettes.js`, `fond.js`, `silhouettes.js` | Place des prix sur le graphique ; couleurs du fond de carte ; dessins des véhicules |
| `vendor/` | Leaflet et les polices, servis par l'appli |
| `notes.js`, `sw.js` | Notes de version (chargées à la demande) ; installation sur l'écran d'accueil, second essai si le réseau manque (sans cache) |
| `outils/` | Tarifs annuels, banc d'essai (`banc.mjs`), plan du code (`plan.mjs`) |

| Service | Usage | Clé | En panne |
|---|---|---|---|
| Valhalla (FOSSGIS) | Itinéraires ; péages et limitations hors de France | non | Message, réessayer |
| Photon | Adresses | non | Géoplateforme (IGN) prend le relais |
| data.economie.gouv.fr | Prix du carburant, stations sur la route | non | Prix de repli, pas de pompe |
| Open-Meteo | Vent | non | Sans vent |
| TomTom | Trafic | celle de l'utilisateur | Temps de l'appli |

## Feuille de route

| Étape | État |
|---|---|
| **v1** Une appli fiable, utilisable sur téléphone | ✓ |
| **v2** Des chiffres plus justes (tarifs réels, trafic, relief, vent) | ✓ |
| **v3** Les ruses de l'économe (ticket de gare à gare, sortie-reprise, à 110) | ✓ |
| **v4** L'économe du quotidien | en bêta |

**v4, reste à faire** : seuil du quotidien à trancher. Terminée quand, sur un vrai trajet domicile-travail, le trajet recommandé à 8 h tient compte du trafic et reste le même d'un jour à l'autre.

## Limites connues

- **Temps sans trafic**, sauf avec une clé TomTom.
- **Un seul véhicule mesuré** : conso, relief et trajet à 110 calés sur une compacte essence ; les autres gabarits sont déduits.
- **Hypothèses, pas des mesures** : bouchons (1 L/h), feux (0,01 L), usure en ville.
- **Péage** : une gare non reconnue retombe sur le tarif au km (signalé dans le détail).
- **Trajet lancé dans Maps** : gardé sur l'appareil. Un nouveau calcul depuis « Ma position », vers la même destination, part de lui ; il reste le conseil de sa pastille, sauf 5 min ou 5 € de mieux (`lance.js`)
- **Au retour de Maps** : la feuille de route s'ouvre, un même point bleu montre la position sur son trait et sur la carte, et « Recalculer d'ici » relance d'un geste. Hors du trajet (plus de 300 m) : un bandeau, avec « Reprendre dans Maps ». La position est suivie seulement tant que l'appli est à l'écran, sans jamais quitter l'appareil
- **Appli fermée par le téléphone** : la feuille de route du trajet lancé, gardée sur l'appareil, se rouvre à l'accueil avec le point, sans rien recalculer ; une croix l'oublie, et elle s'efface à l'arrivée ou 3 h après l'heure prévue. **Retard** : les heures des étapes à venir et l'arrivée suivent la position (temps prévu qui reste, à partir de maintenant) ; les étapes faites restent à l'heure prévue, en gris
- **En route, d'un coup d'œil** : dès que la position est sur le trajet lancé, la prochaine étape s'écrit en grand au-dessus de la liste (« dans 120 km », la route, le panneau, l'heure), l'étape en cours dit les km qui restent, les étapes faites se replient (`surLaRoute`). L'écran reste allumé tant que l'appli est affichée, jusqu'à l'arrivée ou 3 h après l'heure prévue. **Ni guidage, ni carte qui suit** : le point avance sur le trajet, c'est tout
- **Petit trajet** (moins de 30 km, sans péage) : la feuille de route nomme les rues, quatre au plus, quand elles en disent plus que les numéros (`feuilleRues`)
- **Villes traversées** : sous une départementale, quatre au plus avec leur heure, décalée du retard en route ; sans ville, les numéros des routes.
- **Étapes en notification** (3.119.0, éteint d'office) : à l'appui sur « Maps », les étapes et leurs heures dans une notification muette, lisible sans quitter Maps. Sans position. La décocher la retire.
- **Première ouverture de Maps** avec des points de passage : une bulle explique ces « arrêts », jusqu'à « J'ai compris » (`bulleMaps`)
- **Google Maps** refait son tracé entre les étapes du lien : trois pendant la recherche ; ensuite le moins possible (3.156.0) : aucune pour le plus rapide, une pour un détour, d'autres là où le GPS (TomTom, sinon Valhalla) quitterait la route, neuf au plus, aucune à moins de 8 km des deux bouts (`suivi-maps.js`). Chaque étape se pose loin des carrefours (3.97.0, `mixtes.js` `auCalme`) : Maps y demande un toucher, et son tracé peut rester gris jusqu'à la manœuvre suivante. Deux étapes restent à 5 km l'une de l'autre au moins, sauf si le GPS partait ailleurs.
- **Serveur public** : partagé, sans garantie. Au-delà d'un cercle privé, il faudrait un serveur à soi.
