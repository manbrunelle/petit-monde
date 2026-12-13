# Rapport des tests

13 décembre 2026 : lecture GitHub des branches, fichiers et comparaison des divergences effectuée. Aucun test d'exécution du nouveau module effectué à ce stade. Aucune validation ZIP réelle, tablette ou mode avion. Ajouter les résultats des tests réels avec commit et environnement.

## Exécution automatisée réelle — 13 décembre 2026
- V8, module relu depuis GitHub : 4 contrôles registre/CRC/chemins/classification réussis, 4 contrôles ZIP stocké/traversée/CRC faux/troncature réussis avec adaptateur binaire simulé.
- GitHub Actions Node 24 : syntaxe et 9 tests du parseur/registre réussis, run 49115476749, commit d151f8cab221fa41a53c02db9835e4dd3e9f139b (stocké, deflate, rejet corruption inclus).
- GitHub Actions : deuxième suite de 10 tests réussie, run 49115580887, commit 3f39d83f0fa641790ed7ecd8e0b5761148b5ff52. Dimensions PNG/JPEG/WebP et rejet des dimensions excessives ajoutés.
- Récupération des stages et verrouillage multi-onglets : code ajouté, tests navigateur restant à réaliser. Le run 49115674304 a été lancé pour d3eed2302826412890cc74a857f09389be9f9f13, résultat non encore relevé.
- Aucun test IndexedDB réel, import d’images réelles, cache PWA, tablette ni test visuel effectué. Ne pas publier de bêta avant validation.
