# Audit de migration — 4.3.0-rc.1 vers Notre Univers

## Périmètre et état
Audit statique du code source de la candidate : index.html (4 118 lignes), graphic-library.js (806), graphic-bridge.js (2 309), sw.js, manifest.webmanifest, version.json et icon.svg. Les sept fichiers d'origine ont des empreintes Git identiques sur main et notre-univers-socle. Aucune publication ou modification de main.

Le contenu réel de la tablette (archives importées, nombre de médias, dessins, données privées et éventuelles clés d'une ancienne version) n'est pas accessible depuis GitHub. Les essais utilisent exclusivement des données synthétiques. Ne pas considérer cet audit comme un inventaire réel des médias ni comme une preuve de migration complète.

## Données recensées

| Emplacement | Contenu | Stratégie |
|---|---|---|
| index.html, graphic-bridge.js | Activités, menus, histoires, illustrations de secours, navigation | Conserver les fichiers historiques intacts jusqu'à intégration testée |
| localStorage : childName, drawing, role:*, plays29, voice36 | Profil historique, dessin, famille, lectures, voix | Conserver dans l'archive source |
| localStorage : giulia-profile-v1:* | Données individuelles et créations référencées | Conserver chaque profil historique, établir une table de correspondance avant migration |
| localStorage : giulia-profiles-v1, giulia-active-profile-v1 | Liste et profil actif | Ne pas écraser le profil familial actuel |
| localStorage : giulia-usage-v1, giulia-daily-limit-v1 | Temps d'utilisation et limites | Conserver; ne pas assimiler le temps à la maîtrise scolaire |
| localStorage : marine_discoveries_v1, giulia-melodies-v1, giulia-music-favorites-v1, giulia-music-playlists-v1, giulia-story-favorites-v1 | Découvertes, mélodies et favoris | Conserver par profil |
| localStorage : giulia-family-avatars-v1, giulia-family-events-v1, giulia-family-holidays-v1 | Personnalisation familiale | Conserver par profil |
| localStorage : homeArt31, seaArt32, clownCover, giulia-reduce-motion-v1, giulia-graphic-mappings-v1 | Illustrations et réglages graphiques | Conserver sans conversion |
| localStorage : pin, giulia-pin-attempts-v1, giulia-voice-resume-v1, giulia-voice-group-v1 | Ancien verrou et réglages du studio | Conserver dans archive privée, ne pas réutiliser l'ancien PIN pour le nouveau système |
| IndexedDB private-music / tracks | Audio et vidéos privés | Conserver les blobs originaux |
| IndexedDB sea-pack33, farm-pack41, school-pack52 / art | Anciennes illustrations | Conserver les blobs originaux |
| IndexedDB giulia-graphic-library-v1 / packs, assets, staging | Packs graphiques, versions, associations | Vérifier les références et empreintes des fichiers, refuser une installation inachevée |
| IndexedDB giulia-atelier-v1 et giulia-atelier-v1-p-* / pictures | Dessins, coloriages, tracés, collages libres | Réutiliser les validateurs historiques |
| IndexedDB giulia-voice-v1 / recordings, phrases | Voix enregistrées et consignes | Préserver le fichier source; cette base est facultative dans les anciennes archives |
| IndexedDB giulia-backup-journal-v1 / recovery | Copie de secours de la restauration historique | Ne jamais effacer; vérifier l'absence de restauration inachevée avant export |
| Cache Storage / petit-monde-* | Fichiers applicatifs hors ligne | Ne pas effacer ni modifier le service worker |
| sessionStorage / parentUpdate28 | Etat transitoire de mise à jour | Pas une donnée durable |

Les onze identifiants de packs sont commun, ferme, ecole, marin, maison, atelier, musique, histoires, parc, parents, saison. Les huit univers d'activités sont ferme, école, marin, maison, atelier, musique, histoires, parc; les autres packs sont transversaux.

## Fonctions livrées
- Sauvegarde familiale versionnée avec SHA-256, liste de clés autorisées, sans code parental.
- Regroupement atomique des données de profils dans une nouvelle clé; anciennes clés du prototype conservées. Copie de secours avant remplacement, récupération, export du secours.
- Inspection du format GIULIA01 avec codec extrait du code existant et validateurs graphiques/créatifs d'origine.
- Conservation de l'archive originale vérifiée dans une base IndexedDB distincte, sans écrasement ni écriture dans les bases historiques.
- Ecran parents d'export, inspection, restauration familiale, secours et préparation de migration.
- CI isolée, sans étape de publication : 91 vérifications réussies sur le commit ecd87d2b37f20fd36d2d669ce286dc54e21e8e43.

## Points à valider avant migration effective
1. Exporter une vraie archive depuis la candidate de Giulia, conserver une copie hors appareil et vérifier qu'elle s'ouvre; ne pas envoyer de données privées au dépôt public.
2. Examiner les clés et bases réellement présentes, comparer à la liste autorisée de l'archive historique; rechercher les données d'anciennes versions potentiellement non couvertes. Le code historique ne sauvegarde pas les états de session non persistés.
3. Déterminer le mécanisme de cohabitation des activités et la correspondance des profils. Ne pas restaurer l'ancien code parental dans le système familial. La conservation de l'archive n'est pas encore l'activation des données dans le nouveau monde.
4. Essayer une restauration sur un environnement de test, comparer nombres de lignes, clés et empreintes de médias; contrôler les créations et ressources réelles par ouverture.
5. Tester sur Android : quota, sauvegarde volumineuse, interruption, fermeture/reprise, changement d'origine, hors connexion, navigation tactile. Fermer les autres onglets pendant toute restauration; coordination concurrente à renforcer.
6. Rejouer les tests historiques de Giulia et les parcours complets. Publier uniquement après validation explicite.

Les archives sont privées mais non chiffrées; SHA-256 détecte une corruption et ne prouve pas l'authenticité d'une archive. L'archive historique peut contenir le code parental en clair. Ne pas la partager ni la verser dans GitHub. Le stockage navigateur peut être évincé; garder une copie externe. Pas de garantie de migration sans perte avant comparaison et validation sur appareil réel.
