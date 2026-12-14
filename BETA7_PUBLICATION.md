# Préparation de la publication — Le petit monde de Giulia 4.3.0-beta.7

## Nouveautés
- Import complémentaire des packs graphiques sans suppression des ressources existantes.
- Reconnaissance des formats réels des 11 ZIP optimisés; prise en charge des anciens packs par leurs préfixes.
- 60 modèles de coloriage SVG interactif; variantes dynamiques et mutualisation d'illustrations.
- Registre de 977 emplacements graphiques (partiel) et diagnostic distinguant images associées, variantes générées et manquants.
- Migration et cache cohérents avec la version de l'application; refus d'une mise à jour dont les modules ne correspondent pas.

## Contrôles avant publication
- [x] Ancienne CI : 175/175 tests (run 49306473787), y compris migration bêta 6 vers bêta 7 avec 11 packs synthétiques et échec d'une mise à jour incohérente.
- [x] 11 archives réelles : 904/904 ressources passent les fonctions du noyau d'importation après le correctif des couleurs SVG majuscules; 60 coloriages / 538 régions.
- [ ] Nouvelle CI du correctif parents : 176 tests attendus, sans échec.
- [ ] Contrôle de l'installation et de la persistance des 11 véritables ZIP avec interface complète et IndexedDB. Test local dédié : GIULIA_REAL_PACKS=/chemin/prive npx playwright test --config tests/browser/real-packs.config.cjs.
- [ ] Vérifier la branche main toujours sur la version publique 4.3.0-beta.6, puis publier uniquement le commit validé.
- [ ] Après déploiement, vérifier version.json, le service worker et l'ouverture de l'application avant tout essai sur tablette.

## Instructions à l'utilisatrice après publication
1. Dans l'espace parents, exporter les sauvegardes disponibles et conserver les ZIP originaux. Ne pas supprimer l'application ni ses données.
2. Sur le Wi-Fi, rechercher la mise à jour et installer la bêta 7.
3. Vérifier les réglages, le carnet et les comptines.
4. Ajouter à nouveau le ZIP atelier et celui de l'espace parents pour les fichiers précédemment refusés, sans effacer les packs. Réimporter d'autres ZIP seulement si le diagnostic le justifie.
5. Exporter le diagnostic des correspondances actualisé et contrôler les 60 coloriages, puis essayer hors connexion.

Limites : les ressources réelles de la tablette et l'association exacte de tous les slots n'ont pas été vérifiées. Les archives privées ne sont pas publiées sur GitHub. Les tests de migration automatisés utilisent des données synthétiques.
