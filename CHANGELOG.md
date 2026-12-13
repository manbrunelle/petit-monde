# Historique

## 4.3.0-integration.1 — non publiée
- Première bibliothèque graphique séparée, onze emplacements, stockage IndexedDB indépendant, import ZIP standard progressif, rapports JSON et cache du module.
- Aucune migration destructrice. Validation d'exécution en attente.

## 4.3.0-integration.2 — non publiée
- Contrôle raster avant décodage, verrou multi-onglets, récupération des stages, CI Node et Chromium.
- Premiers alias ferme, mer et école; chargement d’images à la demande et fallback existant.
- Gestion indépendante : aperçu, contrôle, export ZIP, restauration et suppression confirmée. Rapports d’erreur et de références connues manquantes (inventaire partiel).
- Validation du dernier lot encore à relever, voir TEST_REPORT.md.

### Lot SVG statique (intégration non publiée)
- Import et export de formes SVG statiques sous contraintes de sécurité; rejet des scripts, styles, références externes et animations intégrées.
- Deux scénarios Chromium ajoutés, résultats à relever.

- Associations manuelles entre packs, aperçu, filtre de fichiers, remise à zéro, export JSON et fallback ajoutés; tests d’intégration en attente de résultat.

- Correction des libellés accessibles de l'association manuelle.
- Lecture et validation des métadonnées d'animations et de correspondances, compléments, rapports, export et restauration. Lecture animée encore à développer.

- Validation CI des associations manuelles et des métadonnées.
- Moteur de lecture de spritesheets avec aperçu, boucle, déclencheurs, réduction et arrêt/suspension. Test du dernier SHA en attente.

- Diagnostic des correspondances actualisé et export CSV/JSON.
- Collecte des blobs inutilisés sans supprimer la version restaurable.
- Accès aux galeries ferme/mer même sans ancien pack de menu. CI de ces ajouts en attente.

## 4.3.0-beta.1 (candidate non publiée)
- Cache PWA du shell et modules versionnés; activation après téléchargement complet; contrôle de version avant rechargement de la mise à jour.
- Tests de migration et d'accès hors connexion actualisés. Correction du scénario Retour via la navigation visuelle.

## Développement après bêta 4.3.0-beta.1 (non publié)
- Ferme : donner à manger / à boire, illustrations de secours, paniers reliés au registre, cibles de tri agrandies. Validation en cours.

- Ferme : jeu sonore avec fichiers importés localement, niveaux exacts, exclusion des doublons et de la paire mouton/chèvre, lecture réelle et arrêt lors de navigation; noms de fichiers explicites normalisés. Tests à relever.

- Validation du lot sonore sur fixtures. Potager : cycle interactif de cinq cultures, saisons, conservation du tri, 29 slots graphiques supplémentaires. Tests en cours.

- Ferme : imagier des 14 familles, vocabulaire mâle/femelle/petit, reconstruction en trois étapes, choix écoutables, retour contextuel du potager et des familles. Tests en cours.

- Validation du potager et des familles (44/44). Comptage : niveaux 1 à 10, tableaux paginés, adultes uniquement, étoiles de progression, anti-recomptage; tests en cours.

- Validation du comptage (46/46). Quatre activités supplémentaires : œufs, traite, cheval et pain. Accès depuis les deux menus de ferme, tests en cours.

- Validation du premier lot de simulations (49/49). Ajout des abris, promenade fictive avec adulte, cachettes et origines des produits. Tests en cours.

- Validation des huit activités (51/51). Raccordement des décors et premiers déclencheurs d'animation de la ferme. Tests en cours.

- Audit initial de la ferme : images de secours des animaux, corrections pédagogiques, navigation et gestes, diagnostic des packs clarifié. CI à relever.

- Candidat 4.3.0-beta.2 : ferme enrichie, cache versionné distinct, test de migration depuis bêta 1 avec 32 + 148 ressources locales WebP fictives. Publication suspendue jusqu'à validation des tests.

- École (branche isolée non publiée) : 10 couleurs, 8 formes, imagiers et tri par couleur/forme, 80 combinaisons graphiques. Contrôle génératif réussi; tests navigateur à exécuter.

- École non publiée : mélanges de peinture, nuances, encastrement et reproduction de modèles. CI propre à la branche école.

- École non publiée : tracés guidés de huit formes, découverte de six solides et association de cinq objets. Validation du lot 2 : 61/61.

- École non publiée : imagier 0–20, comptage unique, panier réversible, ordre croissant et cadres de dix. Lot tracés/solides validé : 63/63.

- École non publiée : comparaison des quantités, boulier réversible, additions et soustractions visuelles jusqu’à 20. Contrôle génératif 18 000 plans sans erreur; CI à confirmer.

- École non publiée : tracés des chiffres, classement des tailles et balance interactive. Validation calculs : 69/69.

- École non publiée : associations du quotidien, intrus expliqués, suites et tri à deux critères. Validation lot précédent : 71/71. 8000 plans contrôlés sans erreur.

- École non publiée : alphabet 26 lettres, deux écritures, mots illustrés et prénom local à reconstruire. Validation logique : 73/73.

- École non publiée : tracés des 26 capitales, écoute des sons initiaux, rimes et syllabes; correction accès initiales. CI à relever.

- École non publiée : six imagiers, six émotions/ressentis et construction de six phrases. Validation lot précédent : 78/78.

- École non publiée : calendrier local, jours, mois, saisons, météo observée et routines. Validation langage : 81/81.

- École non publiée : huit repères spatiaux et parcours à flèches, longueur exacte garantie; 9000 parcours contrôlés. CI à relever.

- Audit école non publié : correction des retours et flèche contextuelle, tracés cumulés et pictogrammes; premier inventaire vocal école, contrôle registre et tests d'affichage ajoutés.

- Candidat 4.3.0-beta.3 non publié : école et migration bêta 2, tests de conservation 184 ressources synthétiques. Audit initial 89/89 validé.
