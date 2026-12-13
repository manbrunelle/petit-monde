# Blocages et limitations

- Pas de test navigateur ni tablette réalisé. Pas de publication bêta.
- Raccordement des activités et migration des anciens packs à effectuer; imports historiques restent disponibles.
- SVG, animations, métadonnées complémentaires, contrôle transparence, inventaire exhaustif, association manuelle, export ZIP, restauration/suppression et nettoyage des stages orphelins non terminés.
- Vérifier les limites avant décodage JPEG/WebP, la concurrence multi-onglets et l'espace utilisé par les anciennes versions. L'audio est contrôlé par signature seulement.
- Service worker existant à auditer pour cohérence du shell et mise à jour atomique. Ne jamais publier de médias privés.

Mise à jour : contrôle des dimensions avant décodage des trois formats raster et verrouillage multi-onglets implémentés. Navigateur sans Web Locks : import refusé. Récupération des stages ajoutée mais non testée avec IndexedDB; nettoyage des versions non référencées reste à faire. Les 10 tests Node de la couche ZIP sont passés; pas de test d’intégration navigateur.

Mise à jour : les tests Chromium initiaux (5 puis 6) ont réussi avec fixtures. Rendu de trois images synthétiques vérifié; pas d’essai visuel réel. Export, contrôle, prévisualisation, restauration et suppression isolée codés, test dédié à vérifier. Mappings partiels : menus à coordonnées fixes, fonds, animations, sons, alias manuels, dépendances interunivers, inventaire exhaustif et migration ancienne restent à compléter. SVG sécurisé et métadonnées complémentaires non pris en charge. La protection de stockage et les limitations Web Locks sur tablette doivent être vérifiées. Ne pas publier de bêta tant que les tests du dernier lot et les conditions de mise à jour sans perte sont insuffisants.

État actualisé : tests Chromium 18/18 réussis jusqu'au réimport associations; SVG statiques, animation en aperçu, métadonnées et associations manuelles testés. Diagnostic et nettoyage des blobs non référencés codés, tests en attente. Les anciens formats de menu illustré sont préservés; menus de repli ferme/mer ajoutés sans zones fixes arbitraires. Restent notamment : ZIP réels, compatibilité tablette physique, inventaire exhaustif, médias audio par signature uniquement, transparence, intégration des animations dans les jeux, publication et cohérence PWA. Aucun univers entièrement finalisé.

Candidat 4.3.0-beta.1 : les tests diagnostic et nettoyage sont réussis sur fixtures. Test du Retour corrigé vers le bouton de navigation visuel, à revalider. Nouveau cache versionné en cours de validation. Toujours aucune vérification des vrais packs et de la tablette; pas de publication à ce point.

CI 49158111232 valide migration et cache, un défaut d'accès galerie mer avec nouveaux packs seuls identifié et corrigé. Pagination ferme corrigée; tests à relever. Pas de publication tant que la suite échoue. Les contenus réels et la tablette n'ont pas été vérifiés.

Run 49158351658 : accès aux galeries ferme/mer corrigé et validé; dernier échec dû à trois doublons historiques de noms, supprimés. Suite renforcée en attente; tablette et ZIP réels non testés.

- Photo tablette : packs 00 et 01 présents, mais le registre bêta est partiel; 148 ressources classées dans ferme ne prouvent pas 148 illustrations utilisables. Les 8 références connues manquantes sont celles de l'ancien registre, et leur nombre peut évoluer avec les nouveaux slots. Les manifestes réels ne sont pas disponibles. L'absence de déclaration d'animations ne prouve pas l'absence de spritesheets. Rendus et correspondances doivent être vérifiés. Ne pas supprimer ni réimporter les packs pour un simple changement de registre.

## École, audit initial (non publié)
- CI 49167242166 : échec retour calendrier masqué par navigation historique; correction codée, nouvelle CI à relever. Pas de publication tant que ce contrôle échoue.
- 336 emplacements documentés concordants, mais contenu des ZIP réels absent; pictogrammes/SVG provisoires et illustrations non vérifiées en situation. Solides en perspective 2D, pas de rotation 3D interactive; gestes de tri/encastrement par sélection et non glisser-déposer continu. Animations personnalisées école non raccordées. Audit visuel physique reste ouvert.
- Répertoire vocal initial 361 phrases et 6 modèles dynamiques, aucun enregistrement associé; synthèse vocale existante (disponibilité hors connexion dépend de la voix locale). Pas de contrôle des phonèmes isolés, ni de validation pédagogique externe. Prénom reste local.
- Migration bêta 2→3 et affichage réel tablette non validés; ne pas demander de réimportation des packs.
