# Audit de finalisation — Notre Univers

Base de référence : 28461221b5d7b8e10539bc99532ca4f019134f9c. Les workflows de cette base ont terminé avec succès (4 418 tests et assertions comptés dans les journaux familiaux ; OCR séparé). Ce registre distingue les tests automatisés de la validation humaine. Aucun appareil familial n'a été testé ici.

| Domaine | Contrôles automatisés existants | Vérification encore nécessaire |
|---|---|---|
| Profils | Accès parental, séparation des données, sauvegardes | Quatre profils sur appareils physiques, verrouillage et reprise |
| Arthur | Adaptation, répétitions, révisions et graphisme | Relecture pédagogique CP et observation d'une séance, compréhension des consignes |
| Giulia | Archives synthétiques, copies médias et réédition, protection de l'original | Export authentique, comparaison des inventaires et essai de restitution sur copie, jamais sur l'original |
| Maison | Pièces, positions, routines et couches | Alignement des graphismes produits, ergonomie tactile |
| Jeux classiques | Règles, coups, sauvegarde avant validation | Essais familiaux, accessibilité et règles complètes |
| Arcades | Moteurs locaux, pause, sauvegarde, clavier | Deux joueurs tactiles, performances, reprise et confort |
| Multijoueur | Jumelage WebRTC Chromium, rejet de snapshots, reprise | Deux appareils physiques sur réseau familial, déconnexion/reconnexion, hôte/participant ; Pong, course et baby-foot arcade : salons directs implémentés, essais physiques nécessaires |
| Rex | Thèmes locaux, garde des entrées, réponses et commandes | Relecture des réponses, voix et micro hors ligne ; pas d'IA conversationnelle générale |
| Histoires et voix | Bibliothèque, favoris, marque-pages, média et OCR | Lecture des enregistrements réels, droits d'usage, OCR sur appareil, minuteur |
| Sauvegardes | Empreintes, import partiel, secours et tests de quota | Restauration complète des données, médias et packs dans environnement séparé |
| Graphismes | Inventaire, import, gabarits et association | 21 références pilotes, 649 ressources réelles, lisibilité, exactitude et rendu |
| Publication | Branche expérimentale et contrôles isolés | Autorisation explicite, installation, bêta et corrections avant stable |

## Scénarios bloquants avant version stable
1. Sur une copie de travail, exporter les données familiales, les médias, les packs et l'archive historique; vérifier empreintes et inventaires. Reconstituer sur un appareil de test et comparer. Conserver l'original.
2. Tester les quatre profils, mode avion, audio, OCR local, reprise de partie, perte de réseau, verrouillage et retour d'arrière-plan.
3. Vérifier les jeux à deux sur même écran et entre appareils; aucune promesse de mode réseau non implémenté.
4. Valider les 21 références puis les lots, avec examen dans les activités et relecture pédagogique.
5. Obtenir l'accord avant toute publication. La mesure de progression n'est ni un nombre de scénarios humains réussis ni une estimation de durée.

Corrections de ce lot : invalidation des approbations par empreinte, détection des cellules animées vides, déplacements de voie au clavier par appui unique, préservation des points de reprise explicitement nuls lors d'une restauration partielle. Les nouveaux tests sont exécutés par le workflow de la branche.

## Contrôles de lancement graphique

La base du lot suivant (5e369515bfbb0e0c5d5e02ea783964d6f3ea3423) a réussi 4 448 tests/ assertions et son workflow OCR. La file proposée couvre les 649 identifiants sans duplication : 21 pilotes et 628 ressources de série. Les dépendances sont vérifiées par empreinte. Les six bases peuvent être produites dès accord explicite; cela ne signifie ni que les séries sont approuvées ni que l’application est prête à publier. Pour Giulia, chaque extraction revérifie l’inventaire et affiche sa base historique, notamment lorsqu’elle provient d’un profil distinct. Aucun transfert réel, aucun essai physique.

## Préparation avant intégration graphique — périmètre et critères

Critères de sortie techniques : tests Node et Chromium verts sur le même commit, vérification hors connexion et OCR, import groupé de ZIP réels de test, export et contrôle du dossier NUB, test de fusion non destructive des souvenirs Giulia, apprentissage adaptatif et calendrier valides, pause et reprise des salons après coupure, fiches Rex locales accessibles, liste explicite des limites. Les tests de données synthétiques ne valident pas les vrais médias familiaux.

Restent indépendants des images : contrôles de restauration de bout en bout sur copie isolée, audit des fonctions et de l'accessibilité des écrans, relecture des contenus pédagogiques. Restent après intégration : alignement des couches d'avatars, rendu réel des 649 ressources et des 41 sprites, test physique des quatre profils, récupération de l'archive authentique de Giulia, essais tactiles et réseau familial. Les arcades Pong, course et baby-foot ont un mode salon direct distinct depuis exp.54 ; Rex est un tuteur local à réponses préparées et non une IA générale. Ne pas déclarer ces limites résolues par les tests.

Exp.45 : simulation parentale de restauration/récupération des rubriques familiales dans une mémoire isolée, sans écriture réelle. Test Chromium de l'archive NUB contenant une sauvegarde, une histoire, une voix et un WebP de test, restauration média et graphique dans des bases IndexedDB temporaires et suppression des bases de test. L'archive authentique de Giulia et le volume de production restent à essayer sur appareils physiques. Validation du nouveau workflow à relever.

Exp.46 : assemblage tactile par déplacement continu des pièces pour fossiles, voiture, corps et système solaire, avec toucher en deux temps et souris conservés ; annulation du geste et contrôle de la cible. Personnalisation : libellés accessibles, états sélectionnés et réinitialisation individuelle de l'avatar, sans changement des pièces ni des autres profils. Tests ciblés Node/Chromium ajoutés. Les alignements des ressources finales et le confort physique restent à valider.

Exp.47–48 : tracé continu de la maison à l'école, progression ordonnée sur sept repères, test navigateur du geste et refus d'un saut de repère. Les boutons désactivés ne capturent pas le doigt. Le mode alternatif par bouton reste accessible. Tests exp.46 confirmés verts ; CI exp.48 à relever. La relecture pédagogique, les essais d'accessibilité approfondis et les limites multijoueurs demeurent distincts des vérifications graphiques.

Exp.49 : missions quotidiennes différenciées selon l'horizon scolaire, bilan agrégé par domaine et révisions proposées, dictée avec validation clavier et consigne adaptée. Tests ciblés ajoutés. Pas de certification pédagogique ; aucun essai physique ni import réel.

Exp.50 : quatre fiches Rex locales et huit intrigues supplémentaires, libellés accessibles des champs de création et des commandes réseau, limite du nombre de joueurs selon le jeu. Les tests de cohérence ne constituent pas une certification pédagogique ni un audit d'accessibilité complet. Les modes réseau Pong/course/baby-foot ne sont pas ajoutés ; aucun essai physique ni import réel.

Exp.51 : correction du test historique qui rejetait encore la troisième variante d’histoire désormais autorisée ; le rejet de la quatrième variante est conservé. Précisions pédagogiques Rex sur les carrés, les graphèmes, la fusion et la flottabilité. Deux assertions ajoutées. CI à relever ; les limites réseau et la validation humaine restent ouvertes.

Exp.52 : première intégration des trois arcades dans le salon direct, simulation autoritaire hôte, commandes bornées et séquencées, expiration des commandes, pause sur coupure, sauvegardes distinctes des arcades locales. Tests simulés ajoutés ; validation CI et essais sur appareils distincts encore nécessaires.

## Audit de sortie avant intégration — exp.55

Base exp.54 (25020e49534c219a6c74b55efc927d4bd7e87900) : workflows tests isolés 49863092655 et OCR 49863095182 réussis. Journaux vérifiés : 18 suites Node, Chromium WebRTC, cache hors connexion, ZIP WebP synthétiques et restauration dans bases isolées. Les trois variantes arcade réseau ont des identifiants distincts des jeux historiques et des sauvegardes locales. Correctif exp.55 : renouvellement des commandes de course pendant un maintien tactile immobile, arrêt au relâchement/annulation ou si la liaison devient indisponible. CI exp.55 à vérifier. Les tests réseau réels de ces trois arcades sur deux appareils et les audits humains pédagogiques et d'accessibilité ne sont pas acquis. Les 649 ressources et 41 planches doivent être vérifiées lors de l'intégration ; aucun import réel, aucune migration authentique de Giulia, aucune publication. La préparation des imports n'est pas conditionnée à la réussite de ces essais physiques.
