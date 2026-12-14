# État réel — 13 décembre 2026

Main intacte : 4.2.0-beta.2, SHA 98ecbe8b2d1fddc4ba9c99ae2af56cae5037807f. Sauvegarde backup-pre-refonte-20261213. Branche refonte-globale : 4.3.0-integration.1 non publiée. Premier importateur et UI ajoutés; tests d'exécution non réalisés. Aucun univers déclaré finalisé. Packs réels non importés; correspondances, rendu, tablette, voix et personnalisation non validés.

Audit comparatif main : ferme +24/-15, école +7/-12, école immersive +1/-0, maison +17/-12. Toutes modifient index.html; ne pas fusionner aveuglément. Base existante privée music, sea-pack33, farm-pack41, school-pack52 et localStorage; nouvel IndexedDB indépendant. Audit exhaustif restant.

## Avancées suivantes
- CI Node 24 créée et deux exécutions réussies (9 puis 10 tests ZIP/registre/dimensions). Voir TEST_REPORT.md.
- Durcissement des dimensions avant décodage, verrouillage des écritures via Web Locks, récupération des stages interrompus à l’import suivant, commit d3eed2302826412890cc74a857f09389be9f9f13.
- Tâches ZIP et sécurité encore partielles : IndexedDB, données réelles et raccordement aux jeux non vérifiés. Main reste inchangée.

## 4.3.0-integration.2 (non publiée)
- 10 tests Node et 5 tests Chromium réussis : import via UI, global/complément, données synthétiques conservées, manifeste et erreur, verrou/reprise, shell offline. Run 49115902566. Une suite de 6 tests Chromium avec raccordement graphique a réussi run 49116127138.
- Raccordement à la demande : farmPic41/image43, img33, schoolImage53/schoolToy42; anciens fichiers de secours inchangés. Alias initiaux uniquement, aucun menu à coordonnées fixes remplacé. ASSET_REQUIREMENTS partiel : 63 références ferme, 25 mer, 37 école. Aucun univers complet déclaré.
- Export ZIP réimportable, contrôle, aperçu, restauration et suppression isolée codés. Suite de test 7 scénarios ajoutée. Dernier commit fonctionnel 4f84ec2741336d53eb6563acaf756f4c11433e76, validation CI finale à relever.
- Audit comparatif détaillé (déclarations) : ferme ne contient pas les 12 fonctions école de main; école ancienne et maison ne contiennent pas 16 fonctions ferme présentes dans main (notamment countPlan47, familles et son). Maison ajoute houseMenu43, houseCake43, houseLaundry44, houseBabyGame45, houseArloGame46, houseRoomGame47, houseHygieneGame48, houseSprite51, houseShoppingGame49, houseRoutineGame50. École immersive : mêmes noms de fonctions que main, vérifier le comportement et les overrides. Fusion globale brute déconseillée. Audit fonctionnel approfondi restant.

Dernière CI 49116330246 : 10/10 Node et 7/7 Chromium réussis. L’export/restauration/suppression isolée est validé sur fixtures. Main vérifiée inchangée 4.2.0-beta.2. Version de travail non publiée.

CI finale 49116591510 : 10/10 Node et 9/9 Chromium, migration depuis le vrai code de main avec données synthétiques réussie. Bêta préparée sur branche mais pas publiée; associations manuelles, SVG, métadonnées/animations, inventaire et non-régression des jeux restent à compléter.

## Lot SVG
Sous-ensemble SVG statique ajouté, code et deux scénarios de tests committés; résultat CI à relever. Main non modifiée. Les SVG complexes/animés restent volontairement incompatibles; animation par moteur séparé à développer. Prochaine action : relever la CI puis mapping manuel local et mutualisation.

SVG : run 49156461275 réussi (11 scénarios Chromium, job Node réussi). Associations manuelles locales ajoutées pour les emplacements du registre connu ferme/école/mer, source dans n’importe quel pack installé, aperçu et export JSON, repli sur correspondance automatique si source absente. Tests de persistance et rendu ajoutés; résultat CI non encore relevé. Pas de publication.

Associations manuelles : 12/13 Chromium au premier run, sélecteur Illustration corrigé, revalidation à relever. Métadonnées v1 codées : déclarations de correspondances et animations, validation, compléments, stockage, export/restauration, rapport des planches manquantes. Tests ajoutés mais résultat complet à relever. Moteur d'animation non implémenté à ce stade. Main non modifiée.

CI 49157032248 réussie : associations manuelles et métadonnées validées sur données synthétiques, 15 scénarios Chromium et job Node réussis. Moteur spritesheets programmé, aperçu parents et réglage de réduction, cycle de vie, limites et suspension hors écran. Tests ajoutés, CI du SHA e90bb4eb257199f5183b49e2e2a089844bbeeac2 à relever. Pas de raccordement généralisé aux jeux et pas de publication.

Moteur de spritesheets validé par CI 49157251033 (29 tests réussis au total). Réimport JSON des associations manuelles ajouté, fusion atomique et sources différées avec fallback; dernier scénario de test en attente. Prochaine priorité : rapports détaillés, audit de non-régression des jeux existants, cohérence PWA et préparation bêta. Aucun ZIP réel ni tablette testés.

Réimport associations validé CI 49157352935 (30/30 tests). Diagnostic actualisé des associations, sources différées, ressources partagées, export CSV/JSON; collecte des blobs sans référence en conservant la version actuelle et précédente; menus ferme/mer accessibles sans ancien fond à zones fixes. Quatre scénarios supplémentaires ajoutés, CI en attente. Main intacte, aucun ZIP réel ni tablette testés.

Candidat 4.3.0-beta.1 préparé sur refonte-globale. Dernière suite précédente : 33/34, un contrôle du Retour à la ferme utilisait un bouton historique masqué, scénario corrigé. Cache complet par version et attente de confirmation du service worker ajoutés, suite de tests étendue. Publication non effectuée tant que CI candidate non validée. Les ZIP réels et la tablette restent à tester.

Candidat bêta : 34/35 tests réussis, dont migration et cache offline. Ancienne garde de galerie marine supprimée pour accepter les nouveaux packs, pagination ferme corrigée pour le 31e animal. Test supplémentaire ajouté; suite à relever. La publication reste suspendue à la validation complète.

35/36 tests réussis au run 49158351658, dont les galeries ferme/mer et la migration. Trois noms dupliqués dans la ferme corrigés sans supprimer de fiches ni modifier les identifiants 0–30. Contrôle renforcé de l'unicité et des cinq faits par animal. Candidat toujours non publié, en attente de CI.

Bêta 4.3.0-beta.1 validée par 36/36 tests automatisés et code placé sur main sans force. Branche de sauvegarde originale vérifiée. Déploiement GitHub Pages à confirmer, puis essais des vrais ZIP sur la tablette. La refonte complète des huit univers reste à poursuivre sur refonte-globale.

## Ferme — lot alimentation et potager
Bêta 4.3.0-beta.1 sur main, déploiement public non confirmé (version.json inaccessible via outil web). Sur refonte-globale : alimentation et eau séparées, trois choix distincts par consigne, paniers reliés à la bibliothèque, illustrations de secours temporaires pour les aliments et le potager, cibles agrandies, respect du mouvement réduit pour l'effet de dépôt. Test ajouté. Aucun nouveau changement sur main.

Déploiement Pages du SHA e47ab29d862427f10197a0add82c6ec816fca667 retrouvé via événement dynamic : run 49158805826, build et report-build-status réussis, job deploy en cours au contrôle. L'utilisatrice ne voit pas encore la version sur tablette. Ne pas changer le code de production tant que ce déploiement n'est pas terminé.

## Ferme — lot cris
Déploiement Pages 49158805826 réussi, mise à jour confirmée par l’utilisatrice. Lot nourriture/eau et potager validé par CI 49159047519 : 12 Node + 25 Chromium. Jeu des cris raccordé à la bibliothèque locale avec repli ancien pack, niveaux exacts 2/3/4, exclusion mouton/chèvre ensemble et doublons de contenu connus, lecture obligatoire et feedback sans faux son, arrêt sur navigation. Fiches de découverte : cri uniquement pour espèces explicitement disponibles. Noms audio explicites normalisés (accents/espaces) pour import Ferme; noms génériques ambigus non associés automatiquement. Nouveaux tests en attente. Aucun média utilisateur publié, main inchangée.

## Ferme — culture du potager
CI 49159747448 : 39/39 tests réussis (13 Node, 26 Chromium), lot cris validé sur WAV synthétiques. Nouveau menu potager : tri existant conservé, cycle de plantation/arrosage/croissance/récolte pour cinq cultures et découverte des saisons. Pas de temps imposé ni de sanction; ressources locales avec replis. 29 nouveaux slots déclarés. Tests en cours, main inchangée.

## Ferme — lot familles
CI 49160322658 : 40/41 (13 Node, 27 Chromium). Cycle plantation/récolte validé; dernier échec sur bouton contextuel du menu des saisons masqué par nav39. Retour explicite visible et flèche contextuelle corrigés. Familles : 14 fiches avec vocabulaire mâle/femelle/petit, reconstruction en trois étapes, écoute des choix pour prélecteurs, jeu bébé et association conservée. 20 slots complémentaires pour adultes spécifiques, repli textuel/illustration générique en absence du bon média. Aucun changement de main. Tests à relever.

## Ferme — lot comptage
CI 49160634957 : 44/44 tests réussis (13 Node, 31 Chromium), familles et retour du potager validés. Comptage 1 à 10 ajouté : adultes seulement, exactement n cibles et 3n distracteurs (4n animaux au total), au moins trois familles de distracteurs, zones de 12 animaux maximum pour faciliter les interactions, étoiles de progression, sélection unique persistante lors des changements de zone, erreurs sans sanction et nouvelle partie volontaire. Tests génératifs et parcours 10 ajoutés. Visuels réels et confort tablette à vérifier. Main inchangée.

## Ferme — simulations, premier lot
CI 49160841586 : 46/46 tests réussis (13 Node, 33 Chromium), comptage validé. Quatre activités ajoutées : collecte de cinq œufs dans huit nids, traite (observation avec adulte), soins du cheval, fabrication du pain (four par adulte). Les routines proposent des actions ordonnées et choix sonores, sans pénalité. Accès nouveau et ancien menu, 17 slots graphiques supplémentaires. Tests en cours, illustrations de secours temporaires, main inchangée.

## Ferme — simulations, deuxième lot
CI 49161098175 : 49/49 (13 Node, 36 Chromium), premier lot validé. Huit activités au total : ajout des abris (6 associations), promenade fictive avec adulte (4 lieux, aucune commande de conduite), cachettes (3 animaux uniques), produits (5 origines précises). 22 slots graphiques supplémentaires. Tests en cours, main inchangée. L’utilisatrice a indiqué avoir importé le ZIP univers 00; contenu non inspecté.

## Ferme — premiers décors et animations intégrés
CI 49161479492 : 51/51 (13 Node, 38 Chromium), huit activités validées. Décors locaux raccordés au menu à boutons, alimentation, tri, comptage, culture, poulailler, routines, promenade; repli ancien fond conservé. Déclencheurs de spritesheets dans alimentation/tri, comptage, culture, œufs, routines et promenade. Pas de hotspot déduit d'un décor inconnu. Ressources et manifeste réels non vérifiés, animations non déclarées ignorées. Tests en cours, main inchangée.

## Ferme — audit initial
Contrôle de la photo tablette : 32 ressources communes classées, 148 ferme classées, 52 fichiers associés au registre initial, 8 références manquantes selon la bêta installée. Les archives réelles ne sont pas accessibles au développeur; aucun contrôle des fichiers individuels. Correctifs : repli visible des 31 animaux (également alimentation), vocabulaire poney adulte/taureau, retour imagier, feedback nommé, déplacement du fantôme de glisser-déposer dans le jeu, nettoyage à perte de capture, mélange Fisher-Yates, limite de fin de synthèse vocale. Interface parents distingue pack enregistré, emplacements repérés et absence de manifeste d'animation. Tests ajoutés. Main inchangée.

## Préparation 4.3.0-beta.2 — migration des packs locaux
Version, modules et cache distincts préparés sur refonte-globale. Test de migration depuis le SHA réellement publié de bêta 1, avec 32 ressources communes et 148 ferme en WebP synthétique, vérification des fichiers avant/après, association manuelle, profil, préférence d'animation et relecture hors connexion. Ce test reproduit les nombres observés sur la photo, pas le contenu des archives réelles. Main non modifiée. CI finale à confirmer avant publication.

## Bêta 2 validée, main mise à jour
CI 49162334827 terminée avec succès : 13 Node, 67 Chromium réussis (44 tests du candidat et 23 tests de la copie bêta 1; 1 test de migration historique de la copie imbriquée ignoré faute de baseline dans cette copie). Le scénario candidat bêta 1→2 avec 180 WebP a réussi. Main avancée sans force de e47ab29d862427f10197a0add82c6ec816fca667 à 56ea9064e89cf8710156554cd7ef7638db76be35, version.json vérifiée. Pages non encore confirmé. École lot 1 commencé sur branche isolée refonte-ecole-lot1 (tête 2fcbf39d9569571abc5424b7a8bbaa32c81fc61b), non publié.

## Préparation 4.3.0-beta.2 — migration des packs locaux
Version, modules et cache distincts préparés sur refonte-globale. Test de migration depuis le SHA réellement publié de bêta 1, avec 32 ressources communes et 148 ferme en WebP synthétique, vérification des fichiers avant/après, association manuelle, profil, préférence d'animation et relecture hors connexion. Ce test reproduit les nombres observés sur la photo, pas le contenu des archives réelles. Main non modifiée. CI finale à confirmer avant publication.

## École — lot 1 sur branche isolée refonte-ecole-lot1
Pendant la CI de bêta 2, ajout de 10 couleurs et 8 formes, imagiers parlés, tri manipulable de six objets en trois boîtes, choix explicite sans pénalité ni double comptage. Les 8 entrées historiques et les autres apprentissages restent accessibles. 80 combinaisons formes/couleurs et 10 ballons déclarés. Replis vectoriels si aucune illustration locale. Aucun changement de main ni de refonte-globale par ce lot.

## École — lot 2
Atelier enrichi de quatre activités : mélanges de peinture (six exemples de pigments, teintes indicatives), nuances du clair au foncé, encastrement de quatre formes, reproduction d'un modèle de quatre pièces. Sélection volontaire, retour sans pénalité. Tests navigateur ajoutés et workflow déclenché sur la branche école, sans publication.

## École — lot 3
CI 49163380697 : 61/61 (13 Node + 48 Chromium). Ajout de huit tracés guidés sur SVG, avec geste continu, reprise, effacement et alternative point par point; six solides en imagier, cinq associations aux objets. Onze slots graphiques supplémentaires. Tests lot 3 ajoutés; validation à relever. Solides représentés en perspective 2D (pas de rotation 3D interactive).

## École — nombres, lot 1
CI 49163668990 : 63/63 tests (13 Node + 50 Chromium), tracés et solides validés. Imagier des nombres 0–20, comptage individuel (zéro compris), panier réversible et ordre croissant, niveaux 0–5, 0–10, 0–20. Affichage en cadres de dix, retour volontaire et 21 slots graphiques. Tests ajoutés, résultats à relever. Comparaisons, tracés de chiffres, boulier et calcul restent à développer.

## École — nombres, lot 2
CI 49163973776 : logs 13 Node réussis et 53 Chromium réussis, job navigateur annulé après les résultats par la concurrence; revalidation dans la suite suivante. Ajout de comparaisons de quantités (plus, moins, autant), boulier à 5/10/20 perles avec gestes réversibles, additions et soustractions manipulées, zéro compris. Contrôle génératif exécuté : 6 000 comparaisons et 12 000 calculs, aucune erreur. Tests navigateur ajoutés. Tracés des chiffres restent à développer. Pages bêta 2 déploiement réussi précédemment.

## École — chiffres et grandeurs, lot 3
CI 49164206502 : 69/69 (13 Node + 56 Chromium), calculs et conservation des données validés. Tracés des chiffres 0–9 avec moteur commun aux formes, 4 en deux traits successifs, classement de quatre tailles et balance réversible avec masses identiques. Deux tests navigateur ajoutés. Les autres jeux de logique et les lettres restent à compléter.

## École — logique, lot 2
CI 49164761881 : 71/71 (13 Node + 58 Chromium). Ajout de six associations du quotidien, quatre intrus avec explications et passage volontaire, trois types de suites répétitives, tri de huit objets à deux critères en quatre boîtes. 24 slots graphiques supplémentaires. Contrôle génératif exécuté : 6000 suites + 2000 tris sans erreur. Deux tests navigateur ajoutés; CI suivante à relever. Illustrations définitives non vérifiées.

## École — alphabet et prénom, lot 1
CI 49165162839 : 73/73 (13 Node + 60 Chromium), logique validée. Alphabet 26 lettres, fiches majuscule/minuscule avec 26 mots illustrés, écoute des noms de lettres et mots (TTS), correspondances et initiales écrites, reconstruction du prénom local avec accents, séparateurs et occurrences répétées. 78 slots graphiques ajoutés. Pas de prénom privé codé ni envoyé. Sons phonémiques isolés et tracés des lettres restent à faire. Tests ajoutés, CI à relever.

## École — langage, lot 2
26 capitales guidées, traits séparés pour les lettres qui en nécessitent, 6 jeux de sons initiaux, 4 rimes, 12 mots à compter en syllabes orales, frappes réversibles. 34 slots illustrés supplémentaires; correction de l'ouverture du jeu des initiales et de son rejeu. CI précédente 49165945197 : 13 Node réussis, navigateur annulé avant résultat par concurrence. Dernière CI entièrement validée : 73/73. Nouvelle suite reprend l'alphabet et le langage.

## École — langage, lot 3
CI 49166248782 : 78/78 (13 Node + 65 Chromium), alphabet, tracés, syllabes et rimes validés. Six imagiers thématiques (36 mots), reconnaissance par écoute, six émotions/ressentis avec exemples et conseils, six phrases à reconstruire en deux ou trois groupes de mots. Les activités sur les émotions précisent que les réactions peuvent varier. 57 slots graphiques supplémentaires. Trois tests navigateur ajoutés; CI suivante à relever. Temps et espace restent à développer.

## École — temps et espace, lot 1
CI 49166560947 : 81/81 (13 Node + 68 Chromium), imagiers, émotions et phrases validés. Calendrier avec date locale et repères hier/aujourd’hui/demain, imagiers et ordre des sept jours et douze mois, cycle des quatre saisons, six observations météo à choix réversibles (aucune prévision externe), deux routines de quatre étapes. 18 slots graphiques supplémentaires. Trois tests navigateur ajoutés, résultats à relever. Repères spatiaux et parcours restent à développer.

## École — espace et parcours
Huit repères spatiaux illustrés par schémas SVG (dessus/dessous, dedans/dehors, gauche/droite, devant/derrière), jeu de choix et trois niveaux de parcours à flèches. Générateur corrigé par recherche avec retour arrière pour garantir 2, 3 ou 5 déplacements sans impasse; 9000 parcours générés après correction, zéro erreur. Personnage importable. Tests navigateur ajoutés. CI temps précédente 49166888568 : 13 Node réussis, navigateur annulé par concurrence; dernière CI entièrement validée 81/81.

## École — audit initial
CI 49167242166 : 13 Node + 72 Chromium réussis, 1 échec navigateur (retour calendrier masqué par navFix39). Correction dans 682bea574ccd0fd838fd23b55d24f6cb7ffd6745 : libellés de retour visibles, flèche contextuelle des nouveaux écrans, maintien des traits précédents dans les lettres/chiffres à plusieurs traits, corrections de deux pictogrammes et schéma dedans. Registre 336/336 identique à ASSET_REQUIREMENTS (aucune divergence d'alias), 45 scripts inline compilés sans erreur. 3 tests supplémentaires (registre, retours, dimensions paysage/portrait); CI 49167650336 à relever. VOICE_RECORDINGS.csv : 361 phrases stables à enregistrer + 6 modèles dynamiques, inventaire initial non exhaustif, sans données personnelles. Aucun vrai ZIP, capture physique, enregistrement ni validation graphique finale disponible; ne pas publier avant tests et migration.

## École — audit technique et candidat bêta 3
CI 49167650336 : 89/89 (13 Node + 76 Chromium), retours et tracés cumulés corrigés, contrôles structurels portrait/paysage réussis. Candidat 4.3.0-beta.3 préparé sur branche école, version du shell, des modules, SW et version.json alignée. Test de migration depuis la bêta 2 publiée ajouté : 32 ressources communes, 148 ferme, 4 école fictives, association et préférences, vérification hors ligne et rendu de ressources locales. CI à relever; aucune publication.

## Bêta 3 — publication et monde marin, lot 1
CI 49168084345 : 90/90 (13 Node + 77 Chromium), migration des 184 ressources synthétiques réussie. Main avancée sans force au SHA 346490e294ef64863292558a1c82267728c4d864; Pages 49168349246 : build, deploy et report-build-status réussis. Branche isolée refonte-marin-lot1 créée depuis ce SHA. Huit groupes des 25 espèces historiques, deux imagiers et jeux de classification/respiration (22 espèces pour le choix air/branchies), écoute et correction douce, illustrations locales avec repli. Aucun média réel ou tablette vérifié. 6000 plans générés sans erreur, 48 scripts compilés. CI 49168627096 en attente de résultat.

## Monde marin — lot 2
CI 49168627096 : 13 Node + 78 Chromium réussis, échec unique du rendu du poulpe local (fallback span non pris en charge par attach en mode image). Correctif : mode conteneur school réutilisé pour les illustrations marines, y compris anciennes images et pictogrammes. Six habitats et cinq types d'aliments, imagiers et jeux à indices explicites, réponses douces, écoute et retour. Onze slots graphiques supplémentaires (36 au total), noms candidats non vérifiés sur les vrais ZIP. 6000 plans générés, zéro erreur; 49 scripts inline compilés. Deux nouveaux tests Chromium ajoutés, CI à relever. Méditerranée et bébés restent à développer.

## Monde marin — lot 3
CI 49168930069 validée : 94/94 (13 Node + 81 Chromium), correctif des images, habitats et alimentation réussis. Huit espèces méditerranéennes (dorade, sar, rouget, pageot, pagre, saupe, langouste, loup), quinze couples adulte-petit, imagiers et jeux de reconnaissance, trois cycles de croissance ordonnés (tortue, dauphin, hippocampe). 23 emplacements supplémentaires, noms alignés sur Giulia_plan.json de l'inventaire utilisateur (loup_mer, poussin_manchot notamment), 59 slots marins. 6000 plans générés, zéro erreur, 50 scripts compilés. Trois tests Chromium ajoutés, résultats à relever. En l’absence des illustrations les poissons peuvent partager un pictogramme; noms et indices disponibles, les voix définitives et médias réels restent non contrôlés.

## Monde marin — lot 4
CI 49169232551 : 96/97 (13 Node + 83 Chromium), échec unique du bouton quiz Méditerranée transmettant l’événement au lieu d’un plan. Corrigé. Comptage 1–10 sur les quinze tableaux historiques, accès classique préservé, zones de dix éléments maximum, distracteurs, score unique, aide volontaire et fin explicite. Galerie des quinze décors du plan graphique et raccordement aux jeux compatibles, repli sur décor historique ou gradient. Trois scènes de camouflage (poulpe, seiche, raie), six cachettes, indice et explication. Camouflage stylisé, pas de simulation biologique ni rendu réel validé. 9000 plans contrôlés, zéro anomalie, 51 scripts compilés; 15 nouveaux slots (74 total), 4 tests Chromium ajoutés, résultats à relever.

## Monde marin — lot 5, protection de la mer
CI 49169618437 : 101/101 (13 Node + 88 Chromium), correctif Méditerranée, comptage, décors et camouflage validés. Trois niveaux de nettoyage virtuel (4/6/8 déchets, trois éléments naturels), signalement à un adulte obligatoire pour les objets risqués et toujours accepté, animaux préservés, passage au décor propre en fin de partie. Tri de 6 ou 15 objets du quotidien, quatre destinations, explications et correction douce. Cinq situations d'écogestes et sécurité. 21 slots graphiques supplémentaires (95 total), noms issus de Giulia_plan.json; 10000 plans contrôlés sans anomalie, 52 scripts compilés. Consignes vérifiées sur https://www.agglopole.fr/cest-parti-pour-oekotri/ et https://quefairedemesdechets.ademe.fr/categories/emballages/ ; distinction vaisselle jetable vendue vide https://quefairedemesdechets.ademe.fr/dechet/vaisselle-jetable/ ; tri du verre https://quefairedemesdechets.ademe.fr/categories/emballages/emballages-en-verre/ . Tri domestique séparé des déchets trouvés en mer; l'enfant ne manipule pas de vrais déchets dangereux. Quatre nouveaux tests Chromium, résultats à relever. Main et bêta 3 inchangées.

## Monde marin — lot 6, pêche artisanale
CI 49169955926 : 105/105 (13 Node + 92 Chromium), nettoyage, tri et écogestes validés. Imagier de 13 équipements, quatre questions de sécurité et conservation au froid, récit d'une journée possible en six étapes et jeu de remise en ordre, trois niveaux de paniers de poissons (2/3/5 poissons, sélection réversible, validation exacte). Seuls les professionnels manipulent les engins et le bateau; aucune action réelle demandée. 14 slots supplémentaires conformes aux noms du plan (109 total); 8000 plans contrôlés sans anomalie, 53 scripts compilés. Quatre nouveaux tests Chromium, résultats à relever. Main et bêta 3 inchangées.

## Monde marin — lot 7, carnet de découvertes
CI 49170271218 : 108/109 (13 Node + 95 Chromium); échec du jeu d'ordre de la journée du pêcheur, carte « Retour au port » masquée par navFix39. Correction : les écrans marins modernes disposent désormais d'un retour explicite, aucune carte de jeu n'est masquée par détection de texte. Carnet de 48 découvertes (25 adultes, 8 méditerranéens, 15 bébés), sept groupes, photo virtuelle par sélection puis déclenchement, nouvelle découverte prioritaire, aucun doublon. Sauvegarde locale de clés uniquement, pas de caméra, reprise après rechargement prévue, avertissement si écriture impossible. 7000 plans contrôlés sans anomalie, 54 scripts compilés, deux nouveaux slots (111 total). Quatre tests Chromium ajoutés, résultats à relever. Main et bêta 3 inchangées.

## Monde marin — audit 1
CI 49170659498 : 113/113 (13 Node + 100 Chromium), correctif pêche, carnet et photo validés. Audit statique : 129 emplacements graphiques, 118/125 identifiants exacts du plan marin reconnus (hors médias réels). Sept restants : poisson_raye, poisson_rond, poisson_long (SVG), perle, poulpe_propulsion, coquillage_ouvert, meduse_contractee. Correction étoile de mer, alias habitats/aliments, sept visuels de menus, sept fiches petits habitants/aliments et cinq équipements d'observation; 55 scripts compilés. Première liste voix marin : 65 phrases stables + 8 modèles dynamiques, non exhaustive, non enregistrée. Trois tests d'audit ajoutés : ressources, onze menus et retours en deux formats, carnet et images hors connexion. CI 49171003759 à relever (116 tests attendus). Audit pédagogique : activités sans chronomètre sur les nouveaux écrans, erreurs sans pénalité, prévention des gestes dangereux, exemples et non exclusivité des habitats; certaines classifications avancées et consignes textuelles nécessitent accompagnement pour trois ans. Médias réels, tablette, voix française hors connexion physique et migration bêta 3→4 non vérifiés. Main inchangée.

## Monde marin — candidat bêta.4
Version 4.3.0-beta.4 préparée sur la branche (index, modules versionnés, cache, version.json). Les 125/125 identifiants du plan sont reconnus; 136 slots et registre concordant. Sept dernières ressources raccordées aux jeux de reconnaissance de formes et d'observation de mouvements. 56 scripts inline compilés. Voix : 77 phrases stables + 8 modèles dynamiques recensés, liste non exhaustive et enregistrements à faire. Campagne audit 49171003759 annulée par la concurrence des nouveaux commits, sans résultats navigateur; ses tests sont repris dans la campagne 49171383779, 13 Node + 105 Chromium attendus. Migration bêta.3→4 ajoutée avec 188 ressources synthétiques (32 commun, 148 ferme, 4 école, 4 marin), préférences, mapping et carnet hors ligne après migration. Tests non encore validés. Main bêta.3 inchangée. Ne pas publier avant résultats et corrections.

## Maison — lot 1
Bêta.4 marine validée 118/118 (13 Node + 105 Chromium), CI 49171383779; main avancée au SHA 57071a5173d648a4ff94f370456dcc59e1ad9c86, déploiement Pages 49171814217. Nouvelle branche refonte-maison-lot1 depuis ce SHA. Entrée Maison remplace véhicules sur accueil standard, véhicules conservés dans le sous-menu, accueil personnalisé préservé avec bouton visible. Cuisine : 11 ustensiles, 13 ingrédients, quatre recettes imaginaires, choix réversible et étapes vocales; 26 slots maison, mutualisation ferme. 4000 plans sans erreur, 57 scripts compilés; 3 nouveaux tests navigateur, 121 tests attendus. Réel ZIP maison/tablette à vérifier. Prochain : dresser la table, vaisselle, pesée et courses, puis bébé/Arlo/hygiène et maison.

## Maison — lot 2, table, vaisselle, pesée et courses
CI 49172115433 : 121/121 (13 Node + 108 Chromium), cuisine et accueil validés. Dresser la table pour 1/2/3 personnes (4 objets par place, repères illustrés, choix puis pose, validation unique); vaisselle de quatre objets (laver/rincer/sécher dans l'ordre, sécurité adulte); pesée virtuelle de farine/sucre/beurre, cinq cibles de 50 à 250 g, tare et portions réversibles; courses 3/5 produits, liste, panier réversible conservé au retour de caisse, scan unique, paiement en jetons fictifs. 18 nouveaux slots maison (44 total), mutualisation de la cuillère/bol/balance école et ingrédients ferme. 10000 plans contrôlés sans anomalie (6000 table + 4000 courses), 58 scripts compilés; 5 nouveaux tests navigateur, 126 attendus. Réels packs et tablette non contrôlés; pesée et monnaie imaginaires. Prochain : bébé, chien Arlo et hygiène, puis ménage, linge, rangement, routines, jardin, valise, anniversaire et saison.

## Maison — lot 3, bébé, Arlo et hygiène
CI 49172520268 : 126/126 (13 Node + 113 Chromium), table, vaisselle, pesée et courses validées. Trois imagiers (16 bébé, 14 chien, 16 hygiène), 16 situations à deux choix avec correction douce et réponses mélangées, trois séquences (couche imaginaire avec adulte, repas du chien avec adulte, lavage des mains). 48 nouveaux emplacements maison, 92 total; deux ressources école mutualisées. 19000 plans vérifiés sans anomalie, 59 scripts compilés; 4 nouveaux tests navigateur, 130 attendus. Médias réels/tablette non contrôlés. Prochain : ménage, linge, rangement, routines quotidiennes, puis jardin, valise, anniversaire et fêtes.

## Maison — lot 4, ménage, linge, rangement et routines
CI 49172841000 (lot 3) : 13 Node réussis, navigateur annulé par concurrence lors des nouveaux commits; les 117 tests navigateur précédents sont conservés dans la nouvelle campagne. Lot 4 : six missions ménage, imagier de 15 objets, cycle du linge en sept étapes, quatre vêtements à plier puis ranger; trois pièces à ranger (chambre, entrée, salon), lit à faire en deux gestes; routines matin/soir en six étapes chacune, observation jour/nuit. Les routines et emplacements sont des exemples de jeu, les appareils et lessives restent réservés aux adultes. 39 nouveaux emplacements graphiques (131 total), 7000 plans contrôlés sans anomalie, 61 scripts compilés; 5 nouveaux tests navigateur, 135 attendus. Réels packs/tablette non contrôlés. Prochain : jardin, valise, anniversaire, fêtes et dernières ressources, puis audits.

## Maison — lot 5, jardin, valise, anniversaire et fêtes
CI 49173194486 : 135/135 (13 Node + 122 Chromium), y compris soins et ménage. Lot 5 : cinq gestes pour faire pousser une tomate, quatre saisons, deux listes de valise (soleil/froid), sélection réversible, anniversaire 1–6 bougies décoratives sans feu, sapin 4 boules et 1 guirlande, imagiers appareils et moyens de paiement fictifs. 15 derniers slots déclarés, 146/146 maison, ressources mutualisées ferme/école. 6000 plans contrôlés sans anomalie, 63 scripts compilés; 4 nouveaux tests, 139 attendus. Réels packs/tablette non contrôlés. Prochain : audits pédagogiques, graphiques et techniques, inventaire vocal et migration avant bêta.5.

## Maison — audits
CI 49173604398 : 139/139 (13 Node + 126 Chromium), lot jardin/voyages/fêtes validé. Comparaison exacte du plan : 146/146 identifiants maison reconnus, tous référencés textuellement dans le code; registre concordant. 14 correspondances d'alias supplémentaires pour école/ferme (anciens noms conservés). Retour contextuel explicite, bouton de réécoute de la consigne sur les écrans concernés, cibles tactiles 44 px minimum, repères focus/sélection, CSS portrait et mouvement réduit, consignes jardin précisées. Inventaire vocal maison initial : 453 phrases fixes et 10 modèles dynamiques, non exhaustif, non enregistré. Trois tests d'audit ajoutés : 11 menus en deux formats, voix/retour, alias et hors ligne, concordance des registres et voix. 142 tests attendus. Analyse pédagogique : pas de chronomètre/pénalité dans les nouvelles activités, erreurs réversibles, adultes responsables de chaleur, électricité, soins, animaux et produits; routines et listes fictives non normatives. Rendu des médias réels, tablette et voix réelle non testés. Prochain : relever audits, corriger, préparer migration bêta.4→5 et publier uniquement après validation.

## Bêta 7 publiée — reprise de la musique
CI 49308491480 : 176/176 réussis; Pages 49309443599 : succès. Ouverture externe non vérifiée. Audit ROADMAP/TASKS actualisé. Branche refonte-musique-beta7 : reprise des 4 tests et du moteur musical de la branche divergente refonte-musique-lot1 (ancien run 49284836627 réussi), sans écraser les nouveaux correctifs graphiques. Menu sept entrées incluant l'imagier de 16 instruments. Favoris et modes de lecture ajoutés, 2 tests synthétiques sur comptines. Aucun changement de main. Nouvelle CI intégrale attendue.
