# Rapport des tests

13 décembre 2026 : lecture GitHub des branches, fichiers et comparaison des divergences effectuée. Aucun test d'exécution du nouveau module effectué à ce stade. Aucune validation ZIP réelle, tablette ou mode avion. Ajouter les résultats des tests réels avec commit et environnement.

## Exécution automatisée réelle — 13 décembre 2026
- V8, module relu depuis GitHub : 4 contrôles registre/CRC/chemins/classification réussis, 4 contrôles ZIP stocké/traversée/CRC faux/troncature réussis avec adaptateur binaire simulé.
- GitHub Actions Node 24 : syntaxe et 9 tests du parseur/registre réussis, run 49115476749, commit d151f8cab221fa41a53c02db9835e4dd3e9f139b (stocké, deflate, rejet corruption inclus).
- GitHub Actions : deuxième suite de 10 tests réussie, run 49115580887, commit 3f39d83f0fa641790ed7ecd8e0b5761148b5ff52. Dimensions PNG/JPEG/WebP et rejet des dimensions excessives ajoutés.
- Récupération des stages et verrouillage multi-onglets : code ajouté, tests navigateur restant à réaliser. Le run 49115674304 a été lancé pour d3eed2302826412890cc74a857f09389be9f9f13, résultat non encore relevé.
- Aucun test IndexedDB réel, import d’images réelles, cache PWA, tablette ni test visuel effectué. Ne pas publier de bêta avant validation.

## Tests d’intégration Chromium
- Run 49115674304 : 10 tests Node réussis après récupération de stages.
- Run 49115837355 : échec infrastructure, Ubuntu latest (26.04) incompatible avec Playwright 1.56.1; scénarios navigateur non exécutés. Corrigé en épinglant Ubuntu 24.04 et en limitant les déclenchements aux chemins code/tests.
- Run 49115902566 (65355f540a25da2004797b20370bb0e9a07a4327) : 10 tests Node + 5 scénarios Chromium réussis; import via espace parents, ZIP global/complément, conservation localStorage et DB audio synthétique, manifeste et rejet corruption/traversée, stage orphelin/verrou, offline après rechargement. Pas de test des 32 véritables comptines.
- Run 49116127138 (d68cec1e9cf21103cb6fda10452f237ee597f37d) : suite Node + 6 scénarios Chromium réussis, ajout du rendu effectif de trois PNG synthétiques (ferme, école, mer) via composants historiques et fallback. Pas de test visuel de qualité artistique.
- Test export/restauration/suppression isolée ajouté (ee7bd2ba8d98ed1649e9ab22a62a7dd64da72016); run 49116254318 à vérifier. Dernier lot associations partielles/doublons/rapports 4f84ec2741336d53eb6563acaf756f4c11433e76 à vérifier également.

- Dernier run 49116330246, commit 4f84ec2741336d53eb6563acaf756f4c11433e76 : succès confirmé dans les logs, 10/10 tests Node et 7/7 scénarios Chromium. Le 7e scénario vérifie export ZIP réimportable, contrôle, restauration et suppression isolée. Le run intermédiaire 49116254318 a été annulé par la concurrence CI, remplacé par cette suite complète réussie. La migration depuis la version publique et les ZIP réels restent non testés.

- Run 49116591510, commit 909aec83370165672502095ef397a17ae0298285 : 10/10 Node et 9/9 Chromium, aucun test ignoré. Nouveau scénario : véritable commit main pré-refonte (98ecbe8b2d1fddc4ba9c99ae2af56cae5037807f) servi sur la même origine, mise à jour via bouton parents, ancienne DB ferme/mer/école/audio et prénom synthétiques conservés et lus, nouveau pack persistant après rechargement hors ligne. Doublons et diagnostic d'erreur avec inventaire partiel également réussis. Les contenus réels de la tablette ne sont pas accessibles et n'ont pas été testés.

## SVG — 13 décembre 2026
Commits 70fe584a8236708ad234b6004330183c7d58ebd9 (code), 087479cb5d033ed87e796ecdf485385c9267bb15 (tests). Deux scénarios Chromium ajoutés : import/rendu/export/réimport SVG statique; rejet de 14 variantes interdites avec conservation des ressources précédentes. Run 49156461275 déclenché, résultat non encore vérifié.

Run SVG 49156461275 : les deux jobs sont terminés avec succès, 11/11 scénarios Chromium confirmés dans les logs, dont les deux SVG. Job Node réussi. Aucun test tablette. Lot associations manuelles : commits fdd344c5c9df46082532a73b79492810e9061339, d4516d2726f2e933dd64ccda55580491372982fb, tests 01ea0166394d0c4fdf1d937d3112c1cf300e3eb2. Deux scénarios supplémentaires ajoutés; résultat CI à relever.

Run 49156637311 : Node réussi, Chromium 12/13; échec du scénario association manuelle au sélecteur Illustration, avant validation du rendu. Libellé aria-label ajouté dans 29d0180f35d84ba23a30ab0f1203c101415ddd92; run isolé annulé par la CI suivante. Métadonnées v1 : commit 11746f15ea991d45b0f200f4dcb0855acc64a6c6, test Node 230121c6ce8f3b2bc65bdf37f6197fb4e922e623, deux scénarios Chromium e9246428d3ff2840aa96578a42ecb0814057a598, affichage 58055cbe29f0036b28e7662fb51514d19a41ea1e. Résultats de la suite complète à relever.

Run 49157032248 terminé avec succès, jobs Node et Chromium réussis, 15/15 scénarios Chromium confirmés dans les logs (association manuelle, métadonnées et restauration compris). Lot moteur d’animation : code 50ee33c3bff12f18c8b243a36aeedcf42db5c80c, découpage Node 920a9880212dff39e31dbd336f3a89df1ffb07c9, scénarios navigateur 67d5374c7f768d8a02b13ad754d1ae5f708fe4d8, suspension hors écran e90bb4eb257199f5183b49e2e2a089844bbeeac2. Résultats de ce dernier SHA à relever. Fixtures uniquement.

Run 49157251033 : succès vérifié dans les logs, 12/12 Node et 17/17 Chromium (29/29), dont lecture de spritesheet, arrêt à la navigation et réduction dans l’espace parents. Réimport associations : code 9fed0adc9305ba37856241894c7c360be94d1383, scénario navigateur 9a2cdad1bf03e00fdcc03687a61b20ecc7c2047d; CI à relever.

CI 49157352935 réussie : 12/12 Node + 18/18 Chromium, réimport associations validé. Diagnostic et CSV 4e60513330697dfb273aa47d40f4ef3d80f111ff, nettoyage f9359cea2cc0496a5399b0729de1900e5e99179f, accès aux menus sans ancien pack 65348f045611f4c6bbcf20a0da0933ddc91909f9. Quatre nouveaux scénarios ajoutés, dernier SHA fa7cbe80dc99e49025556cbcef7cf1cb68025c7a : résultat à relever. Navigation de huit menus historiques (véhicules toujours présents), galerie ferme et mer, école et règles de comptage testées par les nouveaux scénarios si CI réussie. Ne pas déclarer ces tests réussis avant résultat.

CI 49157775070 : Node réussi, Chromium 21/22; diagnostic, collecte des orphelins et non-régression des huit menus réussis. Échec du test galerie au bouton Retour historique masqué par la navigation visuelle. Sélecteur corrigé vers .nav39. Candidat 4.3.0-beta.1 : shell et scripts versionnés, confirmation du service worker, installation du cache complet avant activation, tests de migration et de navigation offline actualisés. Commits 3823c6eb35cf10570459970fe11c8b72a4065d46, c0c81de50e29c2d4d1e6b05812b3fb554d33226a, 6bf9fe0781ce170a3538b6553e2d83e804646b31, c1cce362e628eb9b069d3ff14e19cf228927e6dc. Run 49158111232 à relever; aucune validation tablette physique.

CI 49158111232 : 12/12 Node, 22/23 Chromium; migration sur même origine et nouveau cache hors connexion réussis. Échec de la galerie marine : garde historique art33['a0.png'] empêchant l'accès avec bibliothèque nouvelle seule, corrigée dans 4349509e73c079a72c085ef740423baf32be1bd4. Pagination de la ferme ajustée pour 31 animaux (f8f4d35f2d379ce1d18bd57c500a2762fd2d8570), scénario de test ajouté 44781659437df2e42d8fb7cabb4922fd69649d18. CI de ce dernier SHA à relever avant publication.

CI 49158351658 : 12/12 Node, 23/24 Chromium; le scénario d'accès ferme/mer et la migration hors connexion réussissent. Le contrôle des 31 animaux a identifié une duplication de trois noms déjà présents dans le tableau initial. Suppression du push historique (4707e345425a7d4c516932d984d1793e29030e91), test renforcé d'unicité et de cohérence des 31 fiches (28796232df7465f4e532a387df3a315604548839). Dernière CI à relever avant publication.

CI 49158524759 validée : 12/12 Node et 24/24 Chromium (36/36), logs contrôlés. Le commit testé 28796232df7465f4e532a387df3a315604548839 et le SHA publié sur main e47ab29d862427f10197a0add82c6ec816fca667 ne diffèrent que par quatre documents. Main avancée sans force depuis 98ecbe8b2d1fddc4ba9c99ae2af56cae5037807f. Version.json main vérifié : 4.3.0-beta.1. Site Pages inaccessible au contrôle externe : déploiement public non confirmé. Aucune tablette physique ni ZIP réel testé.

Ferme : 4e2eac4396c6a94993dd47ea341a0d89c9a0a032 (code), 3c98896ce44c4a356ef87e4fabc34d024bf6b3da (slot eau), 08b82b55e319353c3522658b313a67d22c24def1 (tests). Test navigateur : 100 plans nourriture/eau, dépôt correct, rejet mauvais panier, rendu des deux paniers depuis ZIP synthétique. CI à relever. La dernière suite validée reste 49158524759, 36/36.

CI 49159047519 : 37/37 (12 Node, 25 Chromium), logs vérifiés. Lot cris : code 4f814d5539be41ef459c437843cd77c37df284ca, b0906709335bdd2c551f5bfd12bbdda46c85ef12, tests WAV synthétiques 99b82226d1470c866c05dfdc878256c8fb3f4507, normalisation et refus d’attribution ambiguë e42d51ff23d0bae4e822059943ff0bda02c96eb4 et 769f30be644fac8ca2ab450d0664d5c8f2d2d8e1, test Node ad6459b421d708264050bc7588e08f6818878b56, arrêt fiche 3778c0f64d498fafb69d87534b90fa3830d0b902. CI finale à relever (13 Node + 26 Chromium attendus). Sons réels de l’utilisatrice non vérifiés, pas de test perceptuel des cris.

CI 49159747448 réussie, 13 Node + 26 Chromium. Potager : code 3a9520d5e6f982e45aa188baeb9216f9a25cfa16, registre 6ad09a4f5f274dc9504d212f859242cd8a8fad02, tests 4bc0e5dc7f3626ab82e1b727086343666df20f46. Tests de cycle, refus des étapes hors ordre, rendu ZIP et saisonnalité ajoutés; CI à relever (13 Node + 28 Chromium). Aucun essai tablette de ce lot.
