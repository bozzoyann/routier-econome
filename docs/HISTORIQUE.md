# Routier économe : historique des chantiers

Le détail de chaque chantier, mesures et essais compris, du plus récent au plus ancien. **À ouvrir seulement pour retrouver une raison ou un chiffre** (chercher un mot, ne pas tout lire) : ce qui reste ouvert et ce qui est écarté tient dans [`IDEES.md`](IDEES.md).
Règle : aucun lieu ni trajet personnel ici (dépôt public).

## Chantiers

### Moins de « Prochain arrêt » dans Maps : **3.156.0 (2 janvier 2027)**

- **Demande de l'auteur** : le moins d'étapes possible. Plus rapide : aucune. Ailleurs : une, là où l'on quitte le plus longtemps le plus rapide, puis une de plus tant que le GPS s'écarte de plus de 2 % du trajet (3 à 10 km), et un ménage retire celles dont il se passe (`alleger`). Sans clé TomTom, le serveur d'itinéraires joue le GPS (une à douze requêtes, la recherche finie).
- **Mesuré sur 20 conseils entre villes**, suivis par Valhalla et jugés par un moteur indépendant (IGN, qui ne sait pas éviter les péages) : 60 étapes → 27. Écart laissé, avec péage : 449 → 299 km ; sans péage : 919 → 1 358 km, le prix de la demande. TomTom et Google non mesurés.
- **Bulle de Maps** réduite à une phrase.

### Les « arrêts » de Maps expliqués : **3.155.0 et 3.155.1 (2 janvier 2027)**

- **Idée de l'auteur** : un nouveau venu ne comprend pas pourquoi Maps affiche plusieurs arrêts. Au premier départ, une bulle le dit ; « J'ai compris » ouvre Maps et elle ne revient plus (`bulleMaps`). Maps ne continue pas seul à chaque point : la bulle cite son bouton, « Prochain arrêt ».
- **Petit trajet** : quatre rues au plus au lieu de six ; les points de passage importants, pas le détail, comme sur un long trajet.

### Ce qui fait hésiter un nouveau venu : **3.154.0 (2 janvier 2027)**

- **Parcours complet joué en découvrant l'appli**, puis corrigé : une ligne au-dessus des pastilles (« Déjà utilisable, le calcul s'affine », puis « Face au plus rapide : 126 €, 4 h 24 ») ; les astuces expliquées jusqu'à la première recherche, puis au toucher ; le refus de position marqué sur le départ, effacé dès la saisie ; les pannes de serveur en français ; « Méthode de calcul » tout court.
- **Petit trajet lu rue par rue** (`feuilleRues`, moins de 30 km, sans péage) : 11 km en ville ne donnaient que « Continuer » ; maintenant les six plus longues rues, 400 m au moins.
- **Gardés par l'auteur** : ouvrir sur « Équilibré », et le nom « Pressé », même si l'accueil promet un petit détour (Paris → Clermont-Ferrand : +34 min en Équilibré, +13 en Pressé).

### Une fiche de véhicule plus courte : **3.153.1 (2 janvier 2027)**

- **La conso moyenne, et trois lignes repliées** qui disent leur valeur : estimation, réservoir, plus de réglages (gabarit, énergie, nom, usure). « Trop longue, elle faisait peur » (auteur). « Créer un véhicule » ouvre les réglages : là, le gabarit et l'énergie sont à donner.
- **Premier véhicule** : trajet et astuces attendent « OK », juste sous la fiche.

### « OK » pour refermer la fiche du véhicule : **3.153.0 (2 janvier 2027)**

- **Friction relevée par l'auteur** : une longue fiche, des réglages pris en compte aussitôt, et « Comparer » ou « Choisir le trajet » en bas : a-t-on validé ? Le même bouton, toujours visible, dit « OK », replie la fiche et ramène au trajet ; « Comparer » revient ensuite.

### Garage vidé, l'accueil revient ; réservoir du turbo 115 ch : **3.152.3 (2 janvier 2027)**

- **Dernier véhicule supprimé** : l'accroche et l'exemple reviennent, en haut ; avant, le seul choix du modèle, dès qu'un trajet avait déjà été cherché. Favoris, historique et dernier trajet sont gardés et reparaissent avec le véhicule.
- **« Compacte turbo 115 ch »** : réservoir de 35 L, plein refait à 10 L (demande de l'auteur ; 45 L par erreur jusqu'à la 3.153.1). Les copies jamais réglées suivent.

### L'exemple de l'accueil part de Paris : **3.152.1 (2 janvier 2027)**

- **Paris → Clermont-Ferrand, −24 €/+10 min** (choix de l'auteur), au lieu de Lille → Amiens : par l'A77 et Nevers puis l'A79, sans petites routes (4 km, comme par l'A71) ; péage 19 € au lieu de 43 €. L'IGN compte +14 min.

### L'A69 sur la carte des péages : **3.152.0 (2 janvier 2027)**

- **Verfeil → Castres**, 50 km dans chaque sens, avec la déviation de Puylaurens, ex-N126. L'IGN la dit encore « en construction » : tracé, péage et limitations viennent du serveur d'itinéraires (`OUVERTES`, `outils/autoroutes.mjs`).
- **Limitation** : à 110 là où la carte du serveur le dit ; ailleurs elle ne dit rien, laissé inconnu.
- **Exemple de l'accueil, depuis Paris** : 31 villes au banc. Rien ne vaut Lille → Amiens (−11 €/+2 min) : Beauvais −5 €/+2, Rouen et Dieppe −8 €/+6, Clermont-Ferrand −24 €/+10.

### L'accroche : **3.151.3 (2 janvier 2027)**

- **« Le petit détour qui paie le déjeuner. »**, et dessous « Presque aussi vite, beaucoup moins cher. » : positif, on voit ce qu'on gagne (choix de l'auteur).
- **Écartés** : « Une minute ne vaut pas 15 € de péage » (faux : 2 à 5 € la minute), un chiffre dans le titre, et la provocation (« Le plus rapide ? Pour vider le compte, oui. »).

### Un exemple au tout petit détour : **3.151.2 (2 janvier 2027)**

- **Principe (auteur)** : ce qui accroche, c'est le détour minuscule, pas le plus gros gain. Lille → Amiens, −11 €/+2 min : l'autoroute fait 145 km, sortir à Bapaume en fait 118.
- **Cherché** : 69 trajets entre villes connues au calcul rapide, dix au banc. Sous 10 min depuis Paris : Caen −9 €/+8 au plus, Rouen −8 €/+6, Le Mans −7 €/+8 ; Lyon, Bordeaux, Lille, presque rien.
- **Réserve** : l'IGN compte +15 min pour Lille → Amiens.

### « Supprimer » un véhicule, et un exemple connu : **3.151.1 (2 janvier 2027)**

- **Supprimer** : la corbeille était au fond de « Plus de réglages », l'auteur ne la trouvait pas. Le mot est en tête de la fiche ouverte, à la place d'« Ajouter », avec la même confirmation.
- **Exemple de la première visite** : Le Mans → Orléans, −37 €/+18 min ; personne ne connaît Vitry-le-François (auteur). Seize villes connues depuis Paris essayées au calcul rapide : 0,7 €/min au mieux (Clermont-Ferrand), contre 2 à 2,5.

### Le péage qui reste à payer, et les vrais prix de l'A69 : **3.151.0 (2 janvier 2027)**

- **Rappel à l'accueil** : un trajet lancé dans Maps laisse ses péages sans barrière sur l'appareil (société, autoroutes, heure : ni lieu ni trajet) ; « Payer » ou « C'est fait », effacé au bout de 72 h. Rien avec un badge.
- **A69** : grille officielle d'Atosca (2,00 + 2,80 + 1,90 + 1,80 = 8,50 € ; 12,90 € en classe 2), au lieu du tarif moyen ; aucun autre couple de gares n'a bougé. L'autoroute neuve manque encore sur la carte des péages.
- **Exemple de la première visite** : il contredisait l'accroche (9 € pour 14 min). Passés au banc : Paris → Vitry-le-François −28 €/+10 min (retenu, changé en 3.151.1), Le Mans → Orléans −37 €/+18 min, Paris → Nancy −27 €/+19 min, Paris → Troyes −19 €/+21 min. L'IGN compte +23 min pour le premier.
- **Veille mensuelle** : `.github/workflows/flux-libre.yml` relit les portiques le 5 du mois et ouvre un ticket si la liste change ; sans Claude, donc sans jeton. Active une fois dans `main`.

### Péages sans barrière, et un accueil : **3.150.0 (2 janvier 2027)**

- **Péages sans barrière** (`flux-libre.js`) : une note sous le trajet, « Payer », « Rappel agenda » (le lendemain à 18 h), « J'ai un badge » (se règle aussi dans les paramètres). Cercles rouges sur la carte des péages, avec leur fiche.
- **Mesuré sur 8 trajets réels** : à 30 m, tous les portiques franchis sont vus, mais Metz → Strasbourg payait la sortie de Boulay, à 16 m de l'A4. Un portique de bretelle ne compte que si le trajet change de route à moins de 1,5 km : 8 sur 8.
- **Écartés du relevé** : Tours Nord et Tonnay-Charente, où les barrières restent.
- **Première visite** : l'accroche du tout premier commit, un exemple animé, puis le véhicule ; onglets, trajet, astuces et paramètres attendent ce choix.
- **« Réglages » devient « Paramètres de l'appli »** : ne se confond plus avec « Méthode de calcul et réglages ».

### Un plan du code, pour lire moins : **31 décembre 2026**, sans nouvelle version

- **Demande de l'auteur** : le contexte de Claude se remplissait dès le début de chaque conversation. Mesuré : 21 % avant toute lecture, 47 % après une quinzaine.
- **`outils/plan.mjs`** : le plan des fichiers et des sections, la recherche d'un sujet (fonctions, style, documents, chantiers), le code d'une seule fonction, ses usages. Calculé à la demande, donc jamais en retard ; `tests/plan.test.js` vérifie que chaque fonction sort entière. `app.js` gagne quinze titres de section, rien d'autre.
- **Consignes** : plus de document à lire en entier avant de commencer.
- **Gain** : la même exploration, 55 000 caractères au lieu de 110 000.
- **Reste** : découper `app.js` par écran. Risqué, donc à part, après la mise en ligne.

### Le risque d'une sortie-rentrée : **3.149.3 (1er janvier 2027)**

- **Auteur** : 3 € pour 10 min de sortie-rentrée, non : il y a les files et les bouchons. Pas de minimum fixe en euros : toujours le même seuil, 1 € pour 4 min, mais sur un temps plus vrai.
- **Maintenant** (`RISQUE_COUPE`) : 5 min par sortie au lieu de 2 pour juger, en plus du détour, à la recherche des coupes comme au classement ; la durée affichée garde 2 min. 5 min : une estimation, pas une mesure.
- **Bug ancien trouvé au passage** : une coupe remplaçait tout le péage de la suite et oubliait ses bretelles à péage ; 1,10 € de gain en paraissait 2,80 (`avecRampes`).
- **Écarté** : un seuil à 1 € pour 3 min, qui durcissait tous les choix.

### La route avant la station, sur la carte : **3.149.2 (1er janvier 2027)**

- **Vu par l'auteur** : la station du plein, avec son nom et son prix, prenait la place de deux panneaux D ; on croyait suivre la nationale de bout en bout. Comprendre la route passe d'abord.
- **Maintenant** : liste fermée, un petit logo de 20 px, sans texte, sous les villes, qui ne leur prend aucune place et n'élargit pas la carte. Le toucher ouvre la liste (avant, il retirait la station). Liste ouverte, rien ne change : noms et prix.

### « Plein déjà fait » annonce un autre trajet : **3.149.1 (1er janvier 2027)**

- **Vu par l'auteur** : le plein fait, le prix monte de 3 €. Le plein n'y est pour rien : le plus rapide perd un arrêt, la limite de temps avance, et l'appli conseille un autre trajet, plus court et un peu plus cher.
- **Maintenant** (`autreTrajet`) : une ligne sous le bouton, « Autre trajet : 10 min de moins, 3 € de plus », face à ce qui s'affichait avant (comparé aux arrêts d'aujourd'hui, l'écart ne collait pas à l'écran). Rien si le trajet ne change pas ; elle part au premier autre choix.
- **Écarté** : choisir sans compter les arrêts. L'auteur veut justement trouver le trajet qui en évite un.

### L'arrivée de près, le temps du calcul : **3.149.0 (1er janvier 2027)**

- **Demande de l'auteur** : dans Waze, on ne sait pas où pointe l'adresse sans zoomer longtemps. Ici, pas d'étape de validation : on regarde pendant que ça calcule, et on arrête si ce n'est pas le bon endroit.
- **Mesuré au vrai rythme** : le prix n'apparaît qu'au bout d'une dizaine de secondes ; d'ici là, la carte montrait des routes de loin, encore changeantes.
- **Maintenant** (`viserArrivee`) : une adresse se voit à la rue près (400 m de large), une commune dans son ensemble (4 km) ; la carte recule sur le trajet quand le prix arrive, 6 s au moins. Une fois par arrivée ; toucher une pastille ou un trajet l'abrège ; recherche finie, elle n'attend pas. Rien n'est retardé.
- **Le recul** : celui de Leaflet, d'un niveau à l'autre, passait par une seconde de carte vide ; un cadrage direct, avec un court fondu, le remplace.
- **Favoris et historique** : un seul logo, en tête de ligne (auteur : sur chaque pastille, il prenait la place du texte) ; une poubelle à côté du nom qu'on change.
- **Réglette** : une petite vibration à chaque cran, plus forte à l'heure pleine (Chrome ; Firefox ne vibre pas). Un trait sépare l'heure des favoris.

### Favoris et historique : **3.148.0 (1er janvier 2027)**

- **Demande de l'auteur** : « les favoris, c'est juste les destinations », l'historique garde le trajet entier, avec l'endroit d'où l'on avait cherché ; facile à toucher, sans encombrer.
- **Deux lignes de pastilles** (94 px), qui défilent du pouce, choisies sur maquette parmi trois ; « Comparer » reste à l'écran sur un téléphone 21:9.
- **Favori** : l'étoile, dans « À », ne dépend plus du départ. Choisi, il montre un crayon : le nom se change dans la pastille (20 lettres), et vaut aussi dans l'historique. Le champ, lui, garde l'adresse : on voit où l'on va. Les trajets épinglés avant deviennent leur destination.
- **Historique** : « Ma position » y prend le nom de la ville la plus proche (`nommerPosition`), calculé sur l'appareil ; le point reste exact. Avant, tous les départs se confondaient en un seul « Ma position ».

- **3.148.1** : la cible GPS remplace « Ma position » et la ville d'où l'on avait cherché, trop longues dans une pastille (auteur). La ville se lit dans « De » une fois le trajet touché, et dans la pastille si deux trajets vont au même endroit depuis deux positions.

### Partir à, ou arriver à : **3.147.0 (1er janvier 2027)**

- **Demande de l'auteur** : « je pars à 10 h » ou « j'ai rendez-vous à midi, à quelle heure faut-il que je parte ? ». Partir à une heure existait, caché dans une liste ; arriver à une heure, seulement au quotidien.
- **Saisie** : trois boutons, Maintenant, Partir à, Arriver à ; à l'ouverture, toujours Maintenant. L'heure se glisse du pouce sur une réglette, de 10 en 10 minutes, avec − et + pour finir. Aujourd'hui à une heure passée devient demain.
- **Résultat** (`heureHtml`) : « partir à 9 h 44 », à côté de la durée, là où se lit d'habitude l'arrivée ; chaque trajet a son propre départ (`departDe`), dans la liste et la feuille d'étapes aussi. Trop tard : l'arrivée, en rouge. L'heure choisie se rappelle en petit sous le trajet, en haut : un premier essai en grand, dans le résultat, prenait trop de place (auteur). Le trafic est demandé pour cette arrivée (`arriveAt`).
- **Pas de marge** (choix de l'auteur, après avoir pensé à dix minutes comme Waze) : chacun prend la sienne.
- **Départ et arrivée** : « De », « À », dans les champs, l'un sous l'autre sur tous les écrans ; les titres au-dessus sont retirés, l'étoile du favori passe dans le champ, comme la cible. Les favoris et les récents viennent juste dessous, avant l'heure : ce sont eux qui remplissent ces champs (demande de l'auteur). Un toucher ne lance plus la recherche : les deux noms glissent jusqu'aux champs (`envoler`), la tuile reste cerclée, et « Comparer » attend l'heure et les astuces.
- **Piège** : `.pas` était déjà une classe (les lignes − et + des réglages), les signes se décalaient ; vu sur l'image, pas par les tests.
- **Bug ancien trouvé au passage** : changer l'heure pendant que les détours des stations attendaient leur tour pouvait figer l'écran. Une mesure qui n'avait rien mesuré redessinait, et le dessin relançait la mesure. Présent depuis la 3.67.5, vu seulement avec le vrai trafic : les réponses simulées arrivaient trop vite.

### Les astuces sur une ligne : **3.146.0 (1er janvier 2027)**

- **Demande de l'auteur** : elles prennent beaucoup de place pour ce qu'on y touche, sans pour autant partir dans les réglages. Bloc de 132 à 68 px : dessin, nom, coche, sans titre ni sous-titre. Écran plié, le nom du véhicule repasse au-dessus de « Comparer ».
- **3.146.1, retour de l'auteur** : le titre « Astuces » revient, et « Sortie-rentrée » dit « au péage » sous son nom : sans lui, on ne savait pas de quoi l'on sortait. Bloc de 94 px.
- **Après une recherche**, dans les réglages du résultat, les tuiles gardent leur taille et disent ce que chacune rapporte. Les sous-titres restent lus par les lecteurs d'écran.

### « Ma position » d'office : **3.145.0 (1er janvier 2027)**

- **Critique de la page de départ** : un trajet connu part en un toucher ; un nouveau demandait d'abord de toucher la cible. Le départ de la dernière recherche revenait à l'ouverture, même loin de là.
- **Changé** (`departDici`, `ICI_A_LIRE`) : le départ est « Ma position » à l'ouverture, et revient si l'on vide le champ. **Rien n'est lu à l'ouverture** : la position l'est une fois l'arrivée choisie si l'accord est déjà donné (`partirDavance`, les itinéraires partent d'avance), sinon à « Comparer ». Position refusée dans le navigateur : le dernier départ, comme avant. L'arrivée de la dernière recherche reste.
- **Le champ monte** quand le clavier couvre les lieux proposés (`hausser`, d'après `visualViewport`), et la page revient à sa place une fois le lieu choisi : quatre lieux connus sur cinq au moins se voient, contre un ou deux. Clavier simulé : à revoir sur un vrai téléphone.
- **Écarté par l'auteur** : fermer le clavier tout seul, remonter le garage au-dessus des astuces.
- **Piège** : deux noms de fonctions existaient déjà (`avancer`, `lecture`) ; `node --check` le dit en une seconde.

### En route, la feuille se lit d'un coup d'œil : **3.144.0 (1er janvier 2027)**

- **Critique de la feuille demandée par l'auteur**, qui s'en sert surtout en roulant, en passant de Maps à l'appli. Dix trajets simulés, neuf positions, trois écrans : la prochaine étape était à l'écran, mais en texte de 16 px (1,7 mm de haut sur un pliant ouvert ; 24 px au moins conseillés en voiture, 32 pour l'essentiel) ; les km étaient ceux de l'étape entière (80 dits, 34 restants, en médiane) ; le point posé à 45 % de la hauteur, presque la moitié de ce qui se voyait était déjà passé.
- **Changé** (`surLaRoute`) : la prochaine étape en grand, les km qui restent sur l'étape en cours, les étapes faites repliées (un bouton les rouvre, même en roulant). Seulement pour le trajet lancé, quand la position est dessus ; sinon, la feuille de toujours.
- **Écran allumé en route** (`occupe`, `feuilleLancee`), demandé par l'auteur ; rendu à l'arrivée, ou quand on oublie le trajet.
- **Limite de l'auteur** : pas de guidage visuel comme un GPS. La carte ne suit pas, ne tourne pas ; le point avance sur le trajet.
- **Piège** : `.pro` était déjà la classe du voyage professionnel ; l'essai au doigt l'a vu, pas les tests.

### Le graphique montre le travail : **3.143.0 (1er janvier 2027)**

- **Critique du graphique demandée par l'auteur**, qui s'en sert parfois pour choisir, « mais surtout, il rend visible le travail de l'appli ». Dix trajets : de 43 à 2 153 trajets comparés par recherche. Écran large, on le voit se remplir 99 % du temps ; téléphone ou plié, jamais. Les points se recouvrent (2 153 trajets, moins de 400 taches) : sans le nombre, l'ampleur ne se voit pas.
- **Le nombre, le même partout** : en titre du graphique (à la place de « Graphique »), dans l'avancement, en bas de la liste (`compteTxt`). Il monte pendant la recherche.
- **Avancement** : le nombre puis l'étape en cours (choix de l'auteur), au lieu de toutes les étapes à venir et de « 207 testés · 7 nouveaux ». Une ligne au lieu de deux sur téléphone ; à 360 px, deux seulement pour « Sorties-rentrées ».
- **Nouvelles pistes en bleu** pendant une seconde (`grisVus`, `.n-neuves`), sauf si l'appareil demande moins d'animations. **Légende chiffrée** (`legendeNuage`), à jour en même temps que le titre (3.143.1) ; « Toucher pour choisir » retiré, toucher un point marche toujours.
- **Gardé** : les noms des zones, même quand la place manque pour tous (choix de l'auteur).

### Le bas de la liste était perdu : **3.142.1 (31 décembre 2026)**

- **Bug de la 3.111.0** : en ajoutant la position sur la feuille de route, le bas de la liste s'est retrouvé calculé puis jeté (`montrerIci() + pli + …`). Pendant trois jours, « Voir N trajets de plus », « N trajets comparés » et « Pour consommer moins » n'apparaissaient plus. Aucun test ne le voyait.
- **Trouvé en mesurant le graphique**, réparé, et contrôlé (`tests/page.test.js`) : aucune ligne d'`app.js` ne calcule un texte sans s'en servir.

### Max, seulement s'il apporte quelque chose : **3.142.0 (31 décembre 2026)**

- **Critique des pastilles demandée par l'auteur**, dix trajets, trois voitures. Une heure de route de plus rapporte 109 € avec Pressé, 37 € avec Équilibré, 24 € avec Économe et 13 € avec Max, pour un seuil à 15 € (1 € pour 4 min).
- **Max répétait Économe 6 trajets sur 10** (« Déjà le moins cher », « Rien de mieux »). Choix de l'auteur : il se montre à partir de 5 € de plus qu'Économe (`replierMax`, `MAX_EUR`), aux prix affichés. Sinon, trois pastilles plus larges. Sous 10 € de trajet, où toutes les règles en euros sont quatre fois plus fines, 1,25 €.
- **Pendant la recherche**, trois pastilles ; Max arrive à la fin, sur deux de ces dix trajets. Qui l'avait choisi le garde en mémoire et voit Économe quand il est caché.
- **Écarté** : une pastille « Rapide » à sa place (le plus rapide n'est sous aucune pastille 8 fois sur 10). « Pressé » garde son nom, Équilibré reste le choix de départ.

### « Plein déjà fait », et une seule règle : **3.141.0 (31 décembre 2026)**

- **Suite de la critique** ; l'auteur a laissé le choix (« fais ce que tu penses être le mieux »), maquette montrée avant.
- **« Plein déjà fait »** (`faitHtml`) : il part le plus souvent à moitié plein, « mais ça varie ». Avant, il fallait ouvrir la pompe et pousser la jauge. Une touche sur la carte, à côté de « dont 10 min de plein » : plus d'arrêt, plus de station dans Maps ; une autre touche l'annule. Écarté : la jauge entière sur la carte, trop haute.
- **« Le meilleur choix » suit le seuil d'économie partout** (`ranger`) : sous 100 km et dans l'onglet Station, il ne regardait que le prix. Les autres stations restent rangées par prix, la moins chère en deuxième quand ce n'est pas elle.
- **« reste 12 L »** : caché tant que le départ n'est pas dit. C'était un chiffre précis tiré d'une supposition.

### La station cochée, au seuil d'économie : **3.140.0 (31 décembre 2026)**

- **Critique demandée par l'auteur**, mesures à l'appui : quatre longs trajets, toutes les stations possibles mesurées (14 à 41 chacun). La station cochée était bien la moins chère à 10 min au plus, 4 fois sur 4, mais une fois elle coûtait 6 min de détour pour 0,94 €, contre 1 € pour 4 min entre deux trajets.
- **Choix de l'auteur** : la station cochée suit le seuil d'économie réglé (`aCocher`), comme les trajets. À 20 centimes près, la plus proche ; 10 min au plus, comme avant. La moins chère reste dans la liste.
- **Un seul mot, « meilleur choix »**, dans les titres de la liste (« les plus rentables », « la moins chère » avant). Pas « la moins chère » : avec le seuil, ce serait parfois faux.
- **Gardé, choix de l'auteur** : la réserve de la fiche aussi sur un long trajet, et le réservoir à moitié plein au départ.
- **Écarté après mesure** : conseiller le plein avant de partir. Moins cher une fois sur quatre, de 1,05 €.

### Le détour dans l'heure d'arrivée : **3.139.0 (31 décembre 2026)**

- **Demande de l'auteur** : le détour jusqu'à la station cochée compte dans la durée et l'heure d'arrivée ; la limite de 10 min pour la cocher d'office reste ; sous 100 km, jamais de plein automatique, seulement s'il coche une station.
- **Changé** (`halte`, `tempsDe`) : durée, arrivée (carte et liste), étapes et suivi en route ; la carte dit « dont 10 min de plein et 7 min de détour ». Une station cochée sans besoin de plein (petit trajet surtout) donne aussi son étape et ses minutes ; avant, elle partait dans Maps sans rien changer à l'heure.
- **Pas dans le classement ni les écarts** : seules les stations du trajet affiché sont mesurées ; le regarder l'aurait fait reculer.

### La moins chère, cochée d'office : **3.138.0 (31 décembre 2026)**

- **Demande de l'auteur** : quand il faut un plein, la station la moins chère du trajet est cochée sans ouvrir la liste. Avant, c'était la mieux placée (prix et minutes), à l'ouverture seulement.
- **La règle** (`moinsChere`) : le prix d'un plein, carburant et usure du détour compris ; à 10 min de détour au plus, sauf s'il n'y a que cela ; à 20 centimes près, la plus proche ; à 1 € près, une station sûrement ouverte. Elle est toujours dans la liste.
- **Corrigé** : pour deux pleins, la station cochée pouvait être plus loin que ce que permet le réservoir. Elle est maintenant avant la réserve, et assez loin pour finir le trajet.
- **Aussi** : un chevron sur la bande « Faire le plein », et « horaires à vérifier » quand ils sont inconnus. Une station touchée remplace la cochée ; décochée, aucune ne revient avant la recherche suivante ou un geste sur la jauge.

### Au départ, le réservoir à moitié : **3.137.0 (31 décembre 2026)**

- **Demande de l'auteur** : à partir de 100 km, le réservoir est compté à moitié plein au départ, et non plus plein. La jauge, sous la pompe, le change toujours.
- **Effet** : un arrêt (10 min) dès que le trajet entame la réserve depuis la moitié, soit vers 230 km pour 50 L, 10 L de réserve et 6,5 L/100 ; avant, vers 600 km. Les durées et le classement le comptent.
- **Inchangé** : sous 100 km, la jauge part de la réserve, pour chiffrer le plein habituel ; un calcul repris en route ne compte aucun plein.

### Le plein, une étape à lui : **3.136.0 (31 décembre 2026)**

- **Demande de l'auteur** : dans les étapes, l'arrêt au plein se perdait en petit gris (« plein, 10 min ») sur la ligne de la route.
- **Changé** : « Faire le plein » a sa ligne, une bande du bleu de l'appli, avec son heure et les km jusqu'à la suite ; l'enseigne, son logo, la commune et le prix si une station est cochée. La toucher ouvre la liste des stations, comme la pompe.
- **Comment** : `poserArrets` (`etapes.js`) coupe en deux l'étape où l'arrêt tombe ; péages, sorties-rentrées, villes et « puis » vont chacun de leur côté. Le suivi en route, la feuille gardée et la notification le comptent donc comme les autres lignes.
- **Refusés sur maquette** : violet, rose, orange (« trop moche ») ; une étiquette bleue, trop proche des panneaux d'autoroute.

### Samsung Internet, essai annulé : **3.135.3 (31 décembre 2026)**

- **Vu par l'auteur** : couleurs grises et éteintes dans Samsung Internet, téléphone en sombre. Ce navigateur transforme lui-même les couleurs des pages.
- **Essayé en 3.135.2, puis retiré** : le thème sombre mis d'office dans ce navigateur, avec la balise `color-scheme`. Pire sur un vrai téléphone : il assombrit aussi une page déjà sombre, les cartes disparaissent dans le noir et les textes pâlissent.
- **À retenir** : l'inversion forcée de Chromium ne reproduit pas la sienne. Ne plus corriger ces couleurs sans un essai sur un vrai téléphone, avant la mise en ligne.
- **Écarté** : une bulle avec les litres au-dessus du doigt sur la jauge, et un son à chaque cran, à la place de la vibration dans Firefox, qui l'a retirée pour tous les sites. La bulle répétait le chiffre déjà affiché et cachait le titre.

### Une vibration plus longue : **3.135.1 (31 décembre 2026)**

- **Vu par l'auteur** : la jauge du plein ne vibre pas sur son téléphone.
- **Vérifié** : la page demande une vibration à chaque cran (17 sur une glissade lente, 14 sur une vive), et le navigateur les accepte toutes. Les durées étaient très courtes : 8 ms, 22 aux quarts.
- **Changé** : 20 ms, 45 aux quarts. À confirmer sur le téléphone ; en mode silencieux ou « Ne pas déranger », certains appareils ne vibrent pas du tout.

### Relecture avant la mise en ligne : **3.135.0 (31 décembre 2026)**

Dix trajets relus, trois défauts, tous plus vieux que cette version :

- **« Max » plus cher qu'« Économe »** (« −9 € » à côté de « −10 € ») : les aires départageaient Économe, pas Max, et la règle de la 3.76.0 laissait passer une pastille plus chère si elle était plus rapide d'une minute. Maintenant, une pastille plus chère que la précédente prend son trajet (`classerCrans`).
- **Heures de passage** : le temps passé en ville était étalé à la même allure sur toutes les villes du trajet. Les mêmes 3 km de sortie de ville prenaient 13 min dans une pastille, 5 min dans une autre, qui traverse aussi des villages ; le serveur dit 13. Chaque rue garde maintenant son temps (`rv[].tc`, `minutesA`). L'heure d'arrivée ne change pas.
- **« 1,11 € » de péage** : deux petites estimations additionnées perdaient leur « ≈ ». C'est leur somme qui compte (`environ`, feuille de route).

### La vraie place des stations : **3.135.0 (31 décembre 2026)**

- **Vu par l'auteur** : la route vers une station traversait le terrain d'une entreprise. L'État la plaçait 220 m trop loin, de l'autre côté d'un carrefour ; le GPS s'accrochait à l'allée la plus proche, privée.
- **L'ampleur** : 5 809 des 9 846 stations de l'État ont une place arrondie à trois décimales ; 24 % sont à plus de 100 m de leur place dans OpenStreetMap, 7 % à plus de 500 m.
- **Qui a raison** : 623 stations à plus de 100 m d'écart, dont l'adresse a un numéro, situées par le service d'adresses de l'IGN. OpenStreetMap est le plus près 70 % du temps entre 100 et 200 m, 82 % jusqu'à 500 m, 90 % au-delà, à 30 à 50 m de l'adresse. Trois erreurs franches d'OpenStreetMap.
- **La règle** (`places`, `outils/enseignes.mjs`) : celle d'OpenStreetMap remplace celle de l'État de 20 m à 3 km d'écart, 6 669 stations ; au-delà, le rapprochement est douteux, l'État reste. Même source que les enseignes, au dix-millième de degré : 37 Ko de plus, chargés avec les prix.
- **Ce que ça change** : la carte, la route, le lien vers Maps, les détours, donc le classement. Pour cette station, l'aller et retour passe de 5,9 à 2,7 km, de 22 à 11 min : elle devient la plus rapide et le meilleur choix.
- **Reste** : une station mal placée dans OpenStreetMap aussi, ou ouverte depuis la dernière mise à jour du fichier.

### Le meilleur choix, et ce qu'il reste dans le réservoir : **3.134.0 (31 décembre 2026)**

- **« Le meilleur choix »** remplace « La plus rentable » (choix de l'auteur) : à moins de 20 centimes, la plus proche passe devant, et la première coûte parfois un peu plus que la deuxième.
- **« reste 12 L »** sous le km de chaque station, à partir de 100 km (`resteA` ; en dessous, le même chiffre partout : caché, choix de l'auteur) : la jauge, moins ce que le trajet brûle jusque-là, détour compris ; après la réserve, le plein d'avant est compté. Rien quand le calcul est repris de la route sans toucher la jauge : le réservoir est inconnu.
- **Long trajet** : réservoir plein au départ tant qu'on ne touche pas la pompe ; la jauge n'apparaît qu'à ce moment-là, comme un réglage avancé (confirmé par l'auteur).
- **Corrigé au passage** : « La mieux placée est cochée » s'affichait même sans station cochée (voiture changée pompe ouverte, ou station décochée).

### La jauge du plein : **3.133.0 (31 décembre 2026)**

- **Demande de l'auteur** : « Un plein » se lisait comme la taille du réservoir. Il voulait les deux, la taille et ce qu'on met d'habitude, et un curseur gradué qui vibre à la place de ¼ ½ ¾ Plein. Dessin validé sur maquette, posée dans de vraies captures.
- **Une seule jauge, trois endroits** (`jauge.js`) : la fiche du véhicule, l'onglet Station, la pompe d'un trajet. En litres, sans pourcentage : à gauche ce qui reste, à droite ce qu'on met. Un vrai curseur, transparent, sous le dessin, pour le clavier et les lecteurs d'écran.
- **La réserve remplace les 20 % de marge** (`nbPleins`, `reserve`) : l'arrêt se fait avant de l'entamer. Quelques litres pour l'un, la moitié du réservoir pour l'autre. Sur un long trajet de référence, un petit réservoir descendu à 5 L passe d'une traite ; un moyen jamais sous la moitié : un plein, avant 340 km.
- **Moins de 100 km** : la jauge part de la réserve, il manque le plein habituel. Aucun arrêt n'est ajouté à la durée : la jauge dit combien mettre, pas qu'il faut s'arrêter. Au-delà : réservoir plein au départ, comme avant.
- **Les vingt candidates se choisissent pour le plein habituel**, pas pour la jauge : la bouger ne redemande aucun détour au serveur.
- **À moins de 20 centimes de la moins chère, la plus proche passe devant** (`parPrix`, trajets et onglet Station), et les prix d'un plein s'arrondissent à 10 centimes. Celle qui a l'étiquette peut donc afficher 10 ou 20 centimes de plus que la deuxième.
- **Sous le doigt** : seuls les litres et les prix changent ; refaire la liste ferait perdre le curseur. Le reste suit quand on lâche. Un affichage venu d'ailleurs (trafic, péages) attend aussi.
- **Reprise** : l'ancien « Un plein » reste le même, les quatre cinquièmes du réservoir (40 L deviennent 40 L dans 50). À chacun de corriger la taille.
- **Le doigt est suivi par l'appli** : le curseur du navigateur sautait dès qu'on posait le doigt dessus pour faire défiler la page. Un toucher ou une glissade de côté le déplacent, un défilement non.
- **Écueil trouvé à l'essai** : sur un trajet quotidien, les litres sont au mois ; la portée du réservoir s'y divisait par vingt et cachait des stations.
- **Logos** : Eni, Dyneff et Vito (Wikimedia Commons, domaine public), puis Elan, Match et Netto, retracés d'après des images trouvées par l'auteur (contours simplifiés, 1 à 5 Ko, sans dégradé) ; attention, le « Netto » de Commons est l'enseigne allemande ; Eni en jaune uni : un dégradé demande un `url(`, interdit dans un logo. 95 % des stations. Commons répond avec un contact dans l'en-tête (accord de l'auteur), un fichier toutes les dix minutes au mieux.

### Logos des stations, et le prix du plein : **3.132.0 (31 décembre 2026)**

- **Choix de l'auteur, sur maquettes** : le logo devant le nom ; sous 100 km, le prix d'un plein complet, détour compris, avec les litres de la fiche du véhicule ; stations rangées par ce prix. « L'utilisateur choisira si le détour vaut le coût en temps » : les minutes s'affichent, elles ne classent plus, dans l'onglet Station non plus (elles comptaient depuis la 3.117.0). Au-delà de 100 km, rien ne change : dans l'ordre de la route.
- **Contrôle** : dix petits trajets, tous les détours mesurés. La moins chère en tête 10 fois sur 10, les trois premières 30 sur 30, la plus rapide montrée 10 sur 10, à 28, 40 et 60 L.
- **Ce que ça change** : la première est parfois loin (16 min de plus pour 6 centimes, une fois sur dix). Le classement dépend des litres : 1 centime au litre vaut 40 centimes sur 40 L, le détour, lui, coûte toujours pareil.
- **Logos** (`outils/logos.mjs`, dans le skill `maj-annuelle`, demande de l'auteur) : Intermarché, Système U, Carrefour, E.Leclerc, Auchan, Shell et Monoprix (simple-icons, CC0), Avia et Esso (Wikimedia Commons, domaine public), TotalEnergies (theSVG ; symbole non libre de droits, montré pour reconnaître la station, choix de l'auteur). 89 % des stations. Des pastilles à initiales, « TE », « U », ont vécu quelques heures : « c'est affreux ». Sans vrai logo, la pompe : Eni, Netto, Elan, Dyneff, Vito, Match. Commons refuse les robots sans contact : rien n'y est automatisé.

### L'enseigne partout : **3.131.0 (31 décembre 2026)**

- **Demande de l'auteur** : l'enseigne dans tous les endroits possibles. Ajoutée à l'onglet Station (fiche, liste, carte), à l'étape du plein (« plein Avia à … »), à la lecture vocale du bouton Maps et à la fiche des aires de la carte des péages.
- **Aires** : `aires-fiches.js` porte le numéro des stations possibles (`stationsDesAires`, la règle des services) ; l'enseigne se lit dans `enseignes-data.js`. Connue pour 410 aires sur 514 ; deux stations possibles de noms différents : rien d'écrit.

### Petit trajet : la plus rentable et la plus rapide, avec leur enseigne : **3.130.0 (31 décembre 2026)**

- **Demande de l'auteur**, pour les petits trajets : les trois stations les plus rentables, plus la plus rapide, étiquetées ; l'enseigne écrite ; une pompe sur la carte. Il doutait que la station proposée soit la plus rentable.
- **Il avait raison.** Dix trajets de 9 à 45 km, tous les détours mesurés (14 à 43 stations possibles) : la vraie meilleure n'était à l'écran que 6 fois sur 10, 21 des 30 du vrai trio, et la première de la liste n'était la meilleure que 2 fois, la liste suivant la route.
- **Trois causes** : le détour estimé avant la mesure (6,7 min par km à vol d'oiseau) écartait de bonnes stations sans les mesurer ; une station voisine d'une autre devait rapporter 3 € de plus ; l'ordre de la route ne disait pas laquelle gagne.
- **La règle, sous 100 km** (`stationsPetit`) : vingt stations mesurées au plus, un tiers les plus près de la route, les autres au détour le plus court possible. Puis les trois plus rentables, plein, km et temps du détour comptés, et la plus rapide à la minute affichée. Après : 10 sur 10, 30 sur 30, en tête 10 fois sur 10 ; pareil avec un plein de 28 ou 60 L, et de 1 à 10 min par euro (29 sur 30 au plus bas).
- **Autant de requêtes qu'avant** : cinq détours par requête (`detoursPar`, 100 couples), quatre au plus contre 4,3 en moyenne. La liste attend la dernière : elle ne change pas sous le doigt.
- **Horaires inconnus** : le handicap de 1 € (3.103.0) tombe sous 100 km. Il donnait l'étiquette à une station plus chère de 1 € en tout ; « Horaires à vérifier » reste écrit.
- **L'enseigne** : l'État ne la donne pas. Référentiel de Chiffrex d'après OpenStreetMap, sur data.gouv.fr (ODbL), 24 Ko compressés, lu avec les prix. 98,3 % des stations ; sinon la ville seule. Contrôle par le prix moyen du SP95-E10 hors autoroute : TotalEnergies Access 1,866 €, E.Leclerc 1,873, Intermarché 1,879, TotalEnergies 1,906, Esso 1,947, Avia 1,988. L'ordre attendu : les noms tombent sur les bonnes stations.
- **La carte** : une étiquette sans place emportait la station avec elle. La pompe est maintenant dans un rond, toujours visible ; l'étiquette (enseigne, prix) vient s'il y a la place. La carte s'élargit si une station en sort. Même repère dans l'onglet Station.

Avant la 3.130.0 : [`archives/HISTORIQUE-3.129.md`](archives/HISTORIQUE-3.129.md).
