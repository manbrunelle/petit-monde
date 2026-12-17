# Recette physique — Notre Univers après import des illustrations

## Avant la mise à disposition
- Valider les deux workflows du commit candidat. Contrôler que les fichiers historiques hors family/ restent identiques à la version publiée.
- Comparer les ZIP réellement disponibles dans l'espace parental, vérifier noms, dimensions, empreintes et transparence, installer uniquement les nouveaux fichiers et relever le nombre unique installé par pack. Ne pas remplacer un fichier sans accord.
- Conserver une copie externe privée de la sauvegarde historique Giulia et du dossier familial si présent. Ne pas restaurer une archive uniquement pour vérifier son contenu. Ne pas libérer de copie de secours.
- Autorisation explicite avant modification de publication-famille. main reste intact.

## Recette sur téléphone et tablette (portrait, paysage, hors connexion)
1. Accueil quatre profils, noms, lisibilité, taille des boutons, verrouillage des parents.
2. Arthur : mission, consignes, bonnes/mauvaises réponses, aides, adaptation, carte, carnet et retour à l'accueil.
3. Giulia : accès historique inchangé, comptage tactile, voix locale, absence de perte de créations et favoris, navigation accessible.
4. Maison : neuf pièces, déplacement tactile et par deux touchers, mobilier, avatars et gestes de la vie quotidienne.
5. Jeux : solo, duo, reprise, partie multi-appareils avec autorisation et coupure/reconnexion. Vérifier les arcades en conditions réelles.
6. Histoires : couverture, pages, narration enregistrée, favoris, minuteur, reprise de lecture, affichage de texte long.
7. Parents : gestion des livres, voix, packs, contrôle des sauvegardes sans restauration réelle ; préparation OCR si les fichiers sont disponibles.
8. Graphismes : contrôler chaque pack installé sur les activités correspondantes, silhouettes, alpha et échelle, animations sans clignotement ni débordement ; tester le réglage de mouvement réduit.
9. Mode avion après mise en cache : relancer les deux applications, vérifier les ressources installées et les progrès, puis réactiver le réseau.
10. Confirmer aucun débordement, aucune commande illisible et aucune perte de données ; consigner appareil, orientation, commit, écran et résultat. Tout défaut bloquant empêche la validation finale.

Ces contrôles sont à effectuer sur de vrais appareils avec les vrais packs. Ils ne sont pas déclarés réussis par les tests automatisés.


## Candidate de préparation 1.0.0-rc-prep.1
La version identifiée reste sur notre-univers-socle et n'est pas publiée. Dans l'espace adulte, « Sauvegardes et migration » contient un registre de 14 contrôles, avec trois états (à faire, réussi, échec) et export JSON indépendant pour téléphone, tablette ou deux appareils ensemble. Tous les contrôles sont initialement à faire ; le registre n'écrit pas dans les sauvegardes. Exporter le rapport avant navigation. Un résultat tout vert ne constitue jamais une autorisation de publication.

Ordre recommandé : sauvegardes externes et vérification de la copie Giulia sans restauration réelle ; test du ZIP V3 sur une installation de recette distincte ; parcours des quatre profils ; test hors connexion ; test de coopération à deux appareils ; relevé des anomalies et nouvelle régression. Ne pas importer une archive réelle sur la version historique pour tester.


## Préparation isolée 1.0.0-rc-prep.2
Ne jamais tester la candidate sur un autre chemin du domaine de Giulia : localStorage, IndexedDB et CacheStorage sont liés à l'origine. Choisir un hôte HTTPS distinct, avec accès réservé aux testeurs, puis préparer localement avec `node family/build-isolated-candidate.mjs https://HOTE-RECETTE https://HOTE-PRODUCTION NOUVEAU-DOSSIER`. Les valeurs sont à déterminer et ne sont pas des URL existantes. Le script refuse un hôte identique, un dossier existant et toute adresse non conforme. Il ne publie rien. Le paquet inclut uniquement le runtime familial, le lecteur graphique partagé et l'icône ; ni application historique, ni archives privées. Le lien historique ouvre explicitement l'origine de production dans un autre onglet. Le paquet impose l'origine prévue avant l'import du module principal et dans le service worker. Le manifeste PWA distingue la recette. Ne pas utiliser une origine déjà employée par une autre application familiale. Après autorisation et hébergement privé : installer depuis le navigateur, tester d'abord avec des données fictives, sauvegarder les originaux, importer V3 séparément. Les données restent propres à chaque appareil. Aucune migration automatique. OCR facultatif à préparer séparément.


### Recette rc-prep.3
Le constructeur exige en dernier argument l'URL exacte de Giulia sur l'origine de production déclarée (y compris son chemin, si nécessaire). La recette est construite et contrôlée en CI dans un dossier temporaire avec des adresses fictives, sans aucun déploiement. Dans le registre parental, les trois rapports (téléphone, tablette, deux appareils) peuvent être réunis ; les rapports d'une autre candidate ou les doublons de type sont refusés. Les totaux sont recalculés, jamais repris aveuglément. Aucun feu vert de publication automatique.


## rc-prep.4
Voir CANDIDATE-DELIVERY.md pour le protocole détaillé. La livraison exemple est construite en CI avec adresses fictives et inventaire SHA-256 ; elle n'est pas utilisable sur un hôte réel sans reconstruction.
