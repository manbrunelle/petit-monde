# Blocages et limitations

- Pas de test navigateur ni tablette réalisé. Pas de publication bêta.
- Raccordement des activités et migration des anciens packs à effectuer; imports historiques restent disponibles.
- SVG, animations, métadonnées complémentaires, contrôle transparence, inventaire exhaustif, association manuelle, export ZIP, restauration/suppression et nettoyage des stages orphelins non terminés.
- Vérifier les limites avant décodage JPEG/WebP, la concurrence multi-onglets et l'espace utilisé par les anciennes versions. L'audio est contrôlé par signature seulement.
- Service worker existant à auditer pour cohérence du shell et mise à jour atomique. Ne jamais publier de médias privés.

Mise à jour : contrôle des dimensions avant décodage des trois formats raster et verrouillage multi-onglets implémentés. Navigateur sans Web Locks : import refusé. Récupération des stages ajoutée mais non testée avec IndexedDB; nettoyage des versions non référencées reste à faire. Les 10 tests Node de la couche ZIP sont passés; pas de test d’intégration navigateur.

Mise à jour : les tests Chromium initiaux (5 puis 6) ont réussi avec fixtures. Rendu de trois images synthétiques vérifié; pas d’essai visuel réel. Export, contrôle, prévisualisation, restauration et suppression isolée codés, test dédié à vérifier. Mappings partiels : menus à coordonnées fixes, fonds, animations, sons, alias manuels, dépendances interunivers, inventaire exhaustif et migration ancienne restent à compléter. SVG sécurisé et métadonnées complémentaires non pris en charge. La protection de stockage et les limitations Web Locks sur tablette doivent être vérifiées. Ne pas publier de bêta tant que les tests du dernier lot et les conditions de mise à jour sans perte sont insuffisants.
