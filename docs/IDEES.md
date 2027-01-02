# Routier économe : idées et décisions

Ce qui est ouvert, ce qui est écarté, et rien d'autre, sans date (`git blame` les donne) : le détail des chantiers faits est dans [`HISTORIQUE.md`](HISTORIQUE.md).
Règle : aucun lieu ni trajet personnel ici (dépôt public).

## Principes tenus (décisions de l'auteur)

- **Le trajet se voit toujours sur une carte** ; seuls la poignée et « Étapes » font passer le panneau par-dessus ; il revient à mi-hauteur à chaque recherche.
- **Un écart dans la liste se lit face à la ligne du dessus**, jamais face au plus rapide ; celui de la synthèse et des pastilles, face au plus rapide.
- **La carte ne montre que les trajets des quatre pastilles**, chacun dans sa couleur, sans prix, et le trajet choisi ; les autres sont sur le graphique. Le trajet choisi y nomme ses villes, chacune avec sa route dans la couleur du panneau.
- **Chercher un maximum de pistes, ne proposer que celles en lice** : ce qui est battu de loin, en temps et en prix, sort du classement, mais **reste en point gris sur le graphique**, pour montrer que l'appli a essayé. La carte, elle, n'en montre rien.
- **Le graphique reste**, et l'appli exploite **un maximum de pistes** : ne jamais proposer d'en réduire le nombre pour aller plus vite.
- Usage privé : l'auteur, quelques proches et collègues. Un peu d'inconfort est accepté (saisir une clé). Piste préférée pour aller plus loin : proposer l'idée à une appli de navigation française.
- **Au quotidien, une minute coûte cher** : détour par défaut de 5 min, pas plus, et 4 € par mois au moins pour 3 min (22 décembre 2026, après un tour de table entre collègues : le moindre ajout pèse beaucoup dans la tête).
- **Tout est visible sans cliquer** : les villes de passage de chaque trajet, les noms de toutes les étapes de la recherche.
- **À quelques euros près, le trajet où l'on croise une aire le plus souvent**, autoroute et voie express, même pour 5 min de plus. Rien ne compte dans le premier quart du trajet. Le prix se règle, de 0 (désactivé) à 5 € (« Favoriser l'autoroute ») ; seule une vraie aire compte, pas une station de village ni une halte de départementale ; Pressé, Équilibré et Économe suivent ce réglage, Max l'ignore : lui ne regarde que le prix ; qui ne veut pas d'autoroute a déjà les trajets sans péage (remplace « l'autoroute », du 22 décembre).
- **À même prix, la grande route** plutôt que les départementales, pour 5 min de plus au maximum.
- **Un seul seuil pour Pressé, Équilibré et Économe** (1 € toutes les 4 min, réglable) : seul le détour accepté les sépare, et ses limites ne bougent pas, même sur un très long trajet.
- **Pressé prend le plus rentable**, la bonne affaire évidente ; Équilibré, Économe et Max disent jusqu'où gratter. Équilibré tombe au même endroit qu'Économe, ou à moins de 2 € : il prend le meilleur palier entre Pressé et lui.
- **Une très bonne affaire vaut un dépassement** : Pressé et Équilibré vont jusqu'à une fois et demie leur limite, à 1 € la minute au moins. Économe et le quotidien gardent la leur.
- **Lire le trajet avant de partir** : la feuille de route à côté de Maps, avec la vraie couleur des panneaux. **Un point = quelque chose à faire, à cette heure ; le trait = la route où l'on roule**, dans sa couleur, avec ses km et son péage à gauche. Chaque changement de direction a son point ; des départementales qui se suivent vers la même ville n'en font qu'un ; pas de lignes serrées.
- **L'ordre de la saisie : trajet (de, à, favoris et récents, quand), astuces, garage.** Garage vide : il passe tout en haut. Les astuces restent là, pas dans les réglages, mais sur une ligne, avec leur titre, et « au péage » sous « Sortie-rentrée » : elles se touchent peu.
- **Le départ est « Ma position » d'office**, toujours.
- **On voit où l'on va avant de voir comment** : le temps du calcul, la carte montre l'arrivée de près, sans étape de validation.
- **Favoris et historique** : un favori est une destination seule, que l'on peut nommer ; l'historique, des trajets entiers, avec l'endroit d'où l'on a cherché. Deux lignes qui défilent, préférées à une seule (l'historique s'y cachait) et à une horloge à ouvrir.
- **Un toucher pour un trajet connu** : favoris et récents à l'accueil. Il remplit, il ne lance pas : restent l'heure, les astuces, le véhicule.
- **L'encombrement se juge sur un téléphone 21:9** ; le pliant ouvert est un bonus, plié il ne compte pas.
- **Le résultat ne répète pas ce qu'on vient de choisir** : l'heure voulue va en petit sous le trajet, en haut.
- **Rien de personnel ne quitte le navigateur** : véhicules et favoris y restent.
- **Mesurer l'usage, sans suivre personne** : un compteur anonyme et « Signaler un problème ». Jamais un lieu ni un trajet ; allumé d'office, toujours refusable, et muet si le navigateur refuse le suivi. Un bloqueur n'est pas contourné.
- **Trafic gardé 15 min**, puis redemandé.
- **Deux formats d'écran** : le pliant ouvert et le téléphone classique (21/9). Le pliant fermé ne compte pas, on ne l'essaie pas.
- **Les quatre zones de détour toujours visibles sur le graphique**, dans la couleur de leur pastille.
- **On joue sans rien dérégler** : dans la méthode de calcul, les essais ne tiennent que si l'on touche « Garder ». « Seuil d'économie » et « Favoriser l'autoroute » n'existent que là.
- **Une fonction, un seul endroit** : les pastilles choisissent, la carte du résultat fait tout, l'escalier compare.
- **Première visite** : une accroche positive et sans chiffre (« Le petit détour qui paie le déjeuner. », 3.151.3), un exemple animé au détour minuscule entre deux villes connues, et le choix du véhicule ; le reste de la saisie attend. Elle revient quand le garage est vidé, favoris et historique gardés (3.152.2).
- **Une fiche se referme par « OK »** : tout s'enregistre au fil de l'eau, mais sans bouton on ne sait pas si c'est validé (3.153.0). **Courte** : la conso moyenne, le reste replié sur une ligne qui dit sa valeur (3.153.1).
- Une information, une place ; textes courts et factuels ; rien qui ne soit demandé.

## À trancher par l'auteur

- **Le risque d'une sortie-rentrée** (`RISQUE_COUPE`, 3 min, 3.149.3) : une estimation. Attendre de vraies durées, de la sortie au retour sur l'autoroute ; une sortie proposée paraît encore ridicule : l'auteur envoie une capture, sinon passer à 7 min en tout.
- **Max un cran au-dessus du seuil réglé** (idée de l'auteur) : au réglage par défaut (4 min), il y est déjà (10 min) ; aux autres réglages, il reste à 10 min.
- **Vignette suisse** (3.67.2) : comptée en entier (43 €) tant que « Déjà achetée » n'est pas touché. L'autre choix : ne la compter que sur demande.
- **Doser l'exploration** (3.78.0) : jusqu'à 94 requêtes. À 60 au plus, un long trajet finit 25 s plus tôt, 29 trajets sur 30 gardent leur conseil, le dernier perd 1,20 €, un cinquième des points gris disparaît. L'auteur : la carte des péages d'abord, ne rien limiter pour l'instant.

## Pistes ouvertes

| Piste | Ce qui manque |
|---|---|
| **Maps, fiabilité** : l'auteur ne sait pas si Maps suit. Fait : la prévision avant de partir, un lien complet pour tout trajet choisi (3.118.0), les étapes en notification, au choix (3.119.0) | Comparer la prévision à de vraies traces ; iPhone ; sans clé TomTom |
| **Péages sans barrière** (3.150.0) : signalés, avec un rappel pour l'agenda | Un vrai passage : la page de paiement, le rappel. **En suspens : « Rappel agenda » sur iPhone** (Safari, Paris → Caen) : le calendrier s'ouvre-t-il, ou un fichier se télécharge-t-il ? l'alerte y est-elle ? |
| **Serveur d'itinéraires à soi** : lève la limite d'une requête par seconde, qui fait presque toute l'attente | L'auteur est d'accord, plus tard |
| **Compteurs anonymes** (3.70.0) : branchés ([GoatCounter](https://www.goatcounter.com)) | Quelques semaines de chiffres, puis décider : ce qui casse, ce qui ne sert pas |
| **Heure de départ, fiabilité** (3.62.0) : le trafic habituel d'un jour et d'une heure, sans les incidents. Comparer les heures voisines n'est pas demandé | Un trajet prévu la veille, puis comparé au temps réel |
| **Feuille de route, directions déduites** : en pointillés quand la carte ne connaît pas le panneau. Panneaux cachés, la bonne ville est trouvée trois fois sur quatre sur autoroute, une sur deux ailleurs (3.82.1 : 56 % sur nationale, 54 % sur départementale) | Un trajet fait avec la feuille en main : noter les panneaux qui ne collent pas |
| **Voie express comptée en autoroute** : dans une manœuvre de 150 km à numéro européen, 55 km de voie express prennent la conso d'autoroute | Mesurer l'écart de prix ; au plus ≈ 1 € attendu |
| **Le plus confortable** : le moins de feux et de ronds-points. Les ronds-points sont déjà dans chaque réponse du serveur (30 trajets : 8 en moyenne au plus rapide, 35 en Équilibré, 71 en Max) | Vérifier que les comptes reflètent le ressenti |
| **Rennes → Paris** : par Laval et la N12, 79 € à +46 min, trouvé par TomTom seulement (l'appli a 70 € à +58 min) | Un second cas du même genre, avant d'ajouter des requêtes |
| **Voiture louée (LOA, LLD)** : l'usure n'y pèse pas pareil. Sous le forfait de km, elle est déjà payée par le loyer, au plus près de 0 ; au-delà, chaque km est facturé, [5 à 10 centimes](https://www.maif.fr/vehicule-mobilite/guide-achat-voiture/depassement-kilometrage-loa) ou plus selon le contrat, l'ordre de grandeur de l'usure actuelle | Chantier à prévoir : voir un ou deux vrais contrats (forfait, prix du km en trop, pneus et entretien compris ou non). En attendant, le champ « Usure » se règle à la main |
| **Départ à froid** : ≈ 0,1 L par départ, coût fixe | Quelques petits trajets mesurés de plus |
| **Coût d'une relance** (feu, rond-point) : 0,01 L par feu, supposé | Traces GPS en ville et sur départementale |
| **Relief** : part rendue en descente supposée (la moitié) | Une montée et une descente mesurées |
| **Appoint d'huile** du petit turbo | Quantité ajoutée entre deux niveaux, km à l'appui |
| **Traversées de villages** : temps parfois trop longs | D'autres comparaisons sur départementales lentes |
| **Questions prêtes pour son assistant** (conso, usure) : un texte à copier | Rien : petit chantier |
| **Ce que vaut une minute au quotidien** : le sujet fait débat entre collègues | Recueillir leurs réponses (minutes acceptées, pour combien par mois, régularité ou durée) |
| **Seuil d'économie** : le garder ou non | L'auteur l'essaie (30 s à 10 min). Sur 30 trajets, passer de 4 à 10 min change le prix de moins de 1 € |
| **Réponse de Valhalla** à l'annonce de l'appli ([discussion 6639](https://github.com/valhalla/valhalla/discussions/6639), postée le 22 décembre 2026) | La charge leur convient-elle ? L'en-tête `Origin` suffit-il pour reconnaître l'appli ? Suivre la limite qu'ils donneraient |
| **Plein sur la route** (3.67.0) : une station tous les 200 km environ, trois au moins, depuis la 3.83.0 ; sur tous les trajets depuis la 3.102.1 ; sous 100 km, les trois plus rentables et la plus rapide, étiquetées (3.130.0) | Quelques longs trajets, pour voir si la liste sert ; quelques petits, pour comparer les prix affichés à la pompe |
| **Le plein complet dans l'onglet Station** (il y montre l'écart avec la station choisie) | L'accord de l'auteur |
| **L'écart en euros à côté du détour**, petits trajets : une station moins chère et aussi proche peut passer derrière une autre, ses km de détour ne se lisent pas. Les euros ont été retirés en 3.102.1 | L'avis de l'auteur |
| **Plein compté dans la durée** (3.116.0) : 10 min par arrêt (réglable), supposées ; la réserve de chacun à la place des 20 % de marge (3.133.0) ; détour jusqu'à la station montré, pas compté | Chronométrer quelques vrais pleins |
| **Maps sur iPhone** (3.72.0) : le lien ouvre-t-il l'appli Google Maps, avec toutes ses étapes ? Dans un navigateur mobile, trois seulement | Un essai sur un iPhone ; sinon, le lien propre à iOS (`comgooglemapsurl://`) |
| **Étapes Maps sans arrêt** : Google sait « passer sans s'arrêter » (`via`), mais dans son service payant ; rien de documenté pour le lien de l'appli | Un essai sur téléphone d'un lien copié depuis un trajet déformé à la souris |
| **Pays voisins** (3.67.2) : péages italiens et espagnols au tarif moyen français ; vignettes d'Autriche et de Slovénie, billets des ferries non comptés | Quelqu'un qui y va |

## Écarté, ne pas reproposer

| Idée | Raison |
|---|---|
| Un gain minimum fixe (5 €) par sortie-rentrée | Le seuil d'économie juge tout ; le risque compte en minutes, 5 par sortie (3.149.3) |
| Adresses des contacts du téléphone | Une page web ne peut pas les lire seule, il faudrait choisir chaque contact à la main, et pas sur Firefox. À revoir si l'appli devient une vraie appli Android |
| Marge d'office avant une heure d'arrivée (dix minutes, comme Waze) | Chacun prend la sienne |
| Garage au-dessus des astuces, pour voir le véhicule écran plié | Ordre déjà tranché : trajet, astuces, garage |
| Fermer le clavier tout seul une fois l'arrivée choisie | L'auteur préfère le fermer lui-même, puis toucher « Comparer » |
| Guidage dans l'appli, mode route (carte qui suit, flèches, sons) | « On ne refait pas un GPS » (28 décembre 2026, redit le 1er janvier 2027 en acceptant la prochaine étape en grand, 3.144.0) : Maps guide, l'appli montre la position sur la carte et la feuille de route (3.111.0) |
| Le plus régulier (quotidien) : même arrivée du lundi au vendredi | Quatre trajets, trafic habituel de TomTom : la route la plus rapide en moyenne est aussi la meilleure le pire jour, partout. Aucun conseil ne changerait. Écart entre jours : moins d'une minute à la campagne, jusqu'à 9 min à l'entrée d'une grande ville |
| Plus de routes cherchées sur un trajet quotidien (passages de côté) | Neuf trajets, six requêtes chacun, 42 routes nouvelles : un seul gain, 1,40 €/mois. Les réglages de l'appli trouvent déjà le moins cher |
| Régler le seuil du trajet quotidien | 4 € par mois pour 3 min, fixe |
| Ouvrir le trajet dans Waze | Son lien n'accepte que la destination : il prendrait sa propre route |
| Numéro de sortie de l'IGN quand le serveur se tait | Souvent celui de la route d'à côté, 3.80.0 : un faux numéro est pire que pas de numéro |
| Villes traversées sur nationale ou autoroute | Non : sur départementale seulement (3.120.0) |
| Bouton aller-retour | Non (les favoris, écartés eux aussi au début, sont faits en 3.67.0 à la demande de l'auteur) |
| Thème « luxe » | Doublait le coût de chaque nouveauté |
| Détour en pourcentage, valeur de l'heure en €/h | Pas parlants |
| Détour accepté en pente à toutes les durées | Deux trajets de 1 à 2 h plus chers (5 et 9 €) ; la pente ne sert qu'entre 3 h et 4 h (3.45.0) |
| Forcer l'affichage du trajet à 110 | Proposé seulement s'il gagne |
| Interrupteur « prix garage / prix économe » | Prix garage, chaque ligne modifiable |
| Demander un point de passage | L'appli doit le trouver seule |
| Temps corrigés par catégorie de route | Aucun gain hors calage, une requête de plus |
| Recolleur : le temps du trajet le plus proche pour chaque tronçon | Jusqu'à 6 min d'erreur ; deux avis par tronçon font mieux |
| Conso et « à 110 » calculés par TomTom | Moins justes que nos mesures |
| Relance automatique d'une recherche | « Super pénible » |
| Interdire un tronçon payant pour chercher ailleurs | 1 € de mieux au plus pour 9 requêtes |
| Barre des dépenses en violet, brique et jaune | Laid : rester dans la famille du bleu de la marque |
| Détour par défaut à 20 % de la durée, jusqu'à 3 h | Trop pour les uns, pas assez pour les autres : quatre crans au choix (3.37.0) |
| Détour par défaut de 10 min au quotidien | 5 min : au-delà, personne n'en veut chaque jour |
| Liste des trajets repliée, étapes de la recherche réduites à celle en cours | Il faudrait cliquer pour voir par où on passe |
| Graphique grand d'office sur écran large, sans bouton | Agrandir y prend de la place à la carte : le bouton reste ; sur téléphone, il est toujours grand |
| Retirer de l'exploration les sorties et les doubles bascules, même contre d'autres villes | Ensemble, elles évitent jusqu'à 9 € de perte (mesuré sur 30 trajets) |
| Tous les trajets d'office dès que Max partage une pastille | Toucher la pastille ouvre le graphique, la retoucher le resserre : gardé |
| Séparer autoroute et voie express, par une couleur ou un trait | Les couleurs des panneaux suffisent : c'est ce qu'on voit sur la route |
| Quatre pastilles toujours différentes | Au moins trois si possible (3.77.0, 3.85.0) ; quand rien d'intéressant n'existe entre deux, elles restent ensemble : pas de mauvais trajet pour remplir une case |
| Économe au palier du milieu quand il rejoint Max | Économe doit rester économe : les deux restent réunis |
| Numéro de route seul sur la carte | L'auteur ne le situe pas : la ville d'abord, la route avec |
| Pressé moins strict (cassure à 3 au lieu de 2) | Deux trajets changent sur vingt, 3 à 6 € pour 10 min ; et il saute les marches du milieu au lieu de s'y arrêter |
| Écart avec le plus rapide à côté du prix | En double avec la pastille ; il ne revient que pour un trajet choisi à la main |
| Barre grise au milieu de la poignée du panneau | Les deux flèches suffisent |
| Barre des dépenses avec sa légende dessous | Trop haut, trop de texte : les montants sont dans la barre |
| Autoroute payée au kilomètre (un bonus par km) | À 10 € d'écart sur un long trajet, le moins cher l'emporte, même avec 224 km d'autoroute de moins et 14 min de plus : la règle des 3 % suffit |
| Ouvrir sur « Pressé » à la première visite, ou l'appeler « Petit détour » | L'auteur garde Équilibré et Pressé (3.154.0) |
| Pressé plus exigeant, 1 € toutes les 2 min (3.55.0, retiré en 3.58.1) | Il ne proposait presque plus rien : le plus rapide sur 13 trajets sur 40 |
| Limites de détour qui grandissent au-delà de 6 h de route | L'auteur garde 30 min, 1 h et 2 h, même sur un très long trajet ; seule une très bonne affaire les dépasse (3.64.0) |
| Max sans aucun seuil | Absurde : 1 h 43 de plus pour 3 € |
| Grande route à même prix : jusqu'à 10 min de plus sur un long trajet | L'auteur garde 5 min partout : simple à retenir |
| Feuille de route : taire la direction suivante quand la ligne d'en dessous la redit | L'auteur la garde : chaque ligne se lit seule |
| Feuille de route : cacher une direction déduite quand elle est peu sûre | L'auteur la garde, en pointillés |
| Feuille de route sans le petit texte gris (routes suivantes, entrée, péage) | L'auteur le garde : il tient sur la ligne |
| Export GPX (retiré en 3.63.0) | Personne ne s'en servait ; la feuille de route dit par où on passe, Maps guide |
| Plusieurs écarts sur une même ligne de la liste (taux « 1 € toutes les N s », écart avec le plus rapide) | « Un bordel » : un seul écart par ligne, avec celle du dessus |
| Retirer « Vider le cache », le détail du relief ou « Affiner » l'usure pour alléger | L'auteur y tient : deux actions différentes, un détail amusant, un vrai réglage |
| Note d'explication sous la liste des stations | Du bruit : les explications vont dans « Méthode de calcul », en restant courtes ; un titre d'une ligne au-dessus suffit (3.84.1) |
| Adresse sous le nom de la station (retirée en 3.85.1) | La ville suffit ; l'arrêt s'ajoute à Maps d'un toucher |
| La carte du résultat ouverte dans l'escalier, à la place de la marche choisie | Maps change de place à chaque pastille et sort de l'écran sur téléphone (3.86.0) |
| Boutons ou détail sur les marches de l'escalier | Une fonction, un seul endroit : la carte du résultat ; l'escalier ne sert qu'à comparer (3.86.0) |
| Quatre boutons côte à côte (détail, étapes, plein, Maps) | Trop chargé : « Étapes », la pompe et « Maps » (3.102.0) ; le détail s'ouvre par la barre des coûts |
| Aucune étape Maps sur un détour dont le GPS semble se passer | Une au moins (3.156.0) : Google peut choisir une autre route ; un second moteur s'écartait de 1 450 km au lieu de 962 sur six trajets sans péage |
| Péages moins chers à certaines heures : A1 vers Paris le dimanche, A14 aux heures creuses, duplex A86 | Trop rare |
| Abonnement de péage signalé au-delà de 30 min de trajet | L'appli ne sait pas si le trajet est régulier : on laisse au quotidien |
| L'abonnement de péage compté dans le prix et le classement | Vingt-deux trajets : aucun conseil ne change. Et il faut l'avoir pris : signalé seulement (3.101.0) |
| Limiteur à 120, ou à 100 sur les voies à 110 | Vingt trajets : 4 choix changent à 120, au mieux −1,40 € ; aucun à 100. Le 110 suffit |
| Sortir du péage pour un plein moins cher | 4 à 5 € gagnés sur 40 L, 7 à 12 min perdues : au bord du seuil |
| Tirelire, question « trajet fait ? », carnet du réel face au prévu, véhicule recalé d'après la conso relevée | Trop : retirés en 3.104.0 |
| Pastille « Le plus écologique », et son trajet gardé dans la liste | Retirée (décision de l'auteur, 3.104.1) |
| Garantir une station ouverte 24 h/24 parmi les trois | Mentionner suffit : « Ouvert 24 h/24 » ou « Horaires à vérifier » |
| Astuce « À plusieurs » : prix par personne | Évident |
| Astuces « coffre de toit » et « pneus » en tuiles | Évident aussi : un simple rappel en bas de page suffit (3.99.0) |
| Astuce « Partir au bon moment » : comparer les heures de départ | Du temps (11 à 31 min sur cinq trajets, 20 h au lieu de 17 h), presque pas d'euros ; ne plaît pas à l'auteur |
| Étape courte sans panneau lu : prendre la direction de l'étape d'après | Panneaux cachés un par un, 57 étapes de 10 à 25 km : 75 % justes → 65 %. Gardé pour le périphérique seul (3.98.1) |
| Jamais deux étapes Maps à moins de 5 km | Jusqu'à 7,7 km suivis en moins : l'étape en trop se déplace, si le GPS suit aussi bien (3.98.1) |
| Recoller au vrai péage seul, sans l'estimé | Jusqu'à 3,70 € perdus sur un trajet neuf : moins de pistes. Les deux péages ensemble sont en place (3.98.0) |
| Équilibré au-delà de sa limite dès que le gain est gros | Paris → Rouen : −9 € pour +14 min, dans la limite de 20 min, plutôt que −21 € pour +28 min, qu'Économe propose déjà. La règle actuelle reste, très bonne affaire comprise |
| Montants, total et couleurs répétés dans le détail du coût | Déjà dans la barre juste au-dessus : le détail n'explique que ce qui a besoin de l'être (3.88.0) |
| Détail du coût : retirer « Distance », ou écrire « Coupures » pour « sorties-rentrées » | L'auteur garde les deux tels quels |
| Seuil du quotidien à 2 € par mois, pour compenser le passage à 20 trajets | L'auteur garde 4 € par mois pour 3 min de plus par trajet |
| Heure du relevé du trafic dans le détail (retirée en 3.86.0) | Ne sert à rien : « dont 9 min de bouchons » suffit |
| « Même durée » à la place de « +0 min » | L'auteur garde « +0 min » |
| La taille du réservoir seule | Mauvais critère : certains ne descendent jamais sous la moitié. Elle se demande avec la réserve, ce qui reste quand on refait le plein (3.133.0) |
| « Un plein », en litres, seul (3.115.0 à 3.132.0) | Il se lisait comme la taille du réservoir |
| Un bouton « Mal placée » pour les stations | L'auteur envoie une capture quand il en voit une (3.135.0) |
| La plus rentable au centime près | 5 centimes de moins pour 2 min de détour : à moins de 20 centimes, la plus proche d'abord (3.133.0) |
| Remettre « Leaflet » et son drapeau sur la carte | Ni la licence ni l'outil ne l'exigent (option prévue pour l'ôter) ; Leaflet reste cité dans « Méthode de calcul » |
| Le mot « radin » dans l'appli (retiré en 3.84.0) | Il vexe des utilisateurs : « économe » et sa famille |
| Coche devant le prix, anneau qui tourne pendant la recherche (3.37.0, retirés en 3.82.2) | N'apportent rien : la barre, les tirets et les reflets disent déjà que ça cherche |
| Changer de véhicule à côté du prix (3.67.0, retiré en 3.67.4) | Alourdit le résultat pour rien : la voiture se choisit avant de comparer. Depuis la 3.68.0, plus dans les réglages des résultats non plus : « Modifier » |
| Prix du trajet avec chaque véhicule (3.67.0, retiré en 3.68.0) | Servait au changement de véhicule en pleine recherche, jugé inutile |
| Tous les véhicules types d'office dans la liste (retirés en 3.68.0) | Le garage ne montre que les siens |
| Coût de 100 km sous chaque consommation (retiré en 3.67.6) | Trop chargé, et il change avec le prix du jour |
| Décor de saison (3.67.0, retiré en 3.67.5) | Du code mort à charger toute l'année |
| Pilules « Détour acceptable » (retirées en 3.35.0) | Le graphique fait le même travail en montrant ce qu'on gagne |

## Mise à jour des chiffres

Procédure : [`MAINTENANCE.md`](MAINTENANCE.md) et le skill `maj-annuelle` (tâches programmées en février et en mai). Une ligne ici à chaque passage : date, ce qui a changé, ce qui attend.

- 9 décembre 2026 : prix de repli du carburant ramenés à 1,95 (essence) et 2,05 €/L (gazole).
