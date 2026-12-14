# Validation de 4.3.0-rc.1 — candidate, non stable

## État et décision de livraison

- Bêta publique 4.3.0-beta.7, SHA 44a024e359bd63055fbabd648d201ceb870eab83.
- Campagne précédente 49339162700 : 15/15 ZIP et 207/208 Chromium. Le dernier échec provenait du compteur ferme 182 au lieu de 216 ; assertion corrigée à partir du registre versionné.
- Candidate : version du shell, des deux modules, du service worker, du cache et de version.json synchronisées. 76 scripts inline syntaxiquement valides. Version publique inchangée.
- CI candidate 49340994163 : 225 scénarios attendus (15 ZIP, 210 Chromium), résultat définitif à relever. La candidate ne doit pas être publiée tant que tous les tests ne sont pas réussis.

## Revue des univers et contrôles restants

| Domaine | Contrôles existants dans les tests | Validation complémentaire réelle |
|---|---|---|
| Ferme | Quantités, familles, alimentation, récolte, huit simulations, imagiers et ordre de l'éclosion | Illustrations réelles, cris, durée et consignes pour l'enfant |
| École | 3 niveaux, plans génératifs, nombres 0–20, lettres, graphisme, langage, émotions, repères, menus et débordements | Commencer par découverte et petites quantités, vérifier lisibilité et réécoute |
| Marin | Espèces, habitats, alimentation, comptage sans doublon, tri, pêche, carnet et retour | Reconnaissance visuelle des espèces et contenus réels |
| Maison | Recettes, table, pesée, achats fictifs, soins, hygiène, routines, jardin, rangement, plans génératifs | Compréhension des consignes et rappel de la présence d'un adulte pour les activités réelles |
| Atelier | Dessin, SVG à zones, manipulation, annulation, carnet, export PNG, portrait/paysage | Tactile réel, sauvegarde des dessins existants, rendu des 60 coloriages, impression non validée |
| Musique | 32 médias synthétiques préservés, listes, instruments, orchestre, arrêt à la navigation | Lecture des 32 véritables fichiers et synchronisation des animations |
| Histoires | Bibliothèque, narration, choix réversibles, rituel sans quiz ni score, favoris | Lecture des scènes, illustrations, voix familiale |
| Parc | Puzzles 2–20 pièces, memory 2–8 paires, labyrinthes, manipulation et danse | Démarrer par les niveaux simples, glisser-déposer tactile et motricité avec un adulte |
| Parents | PIN, profils, statistiques, limites, import/export, archive et journal de reprise, avatars, calendrier | Code, micro réel, fichiers téléchargés et stockage persistant |
| Graphismes | Registre de 1 274 usages, audit d'empreintes et historique | Export audit-graphique-complet.json depuis les vrais 11 packs |

Cette revue relie les activités et leurs scénarios existants ; elle ne constitue ni une évaluation pédagogique individuelle, ni une inspection visuelle des ZIP privés. Les niveaux supérieurs sont facultatifs. Les retours d'erreur doivent permettre de réessayer sans pénalité. Aucun résultat de jeu ne doit être interprété comme un diagnostic de développement. La synthèse ne doit utiliser qu'une voix française locale ; en son absence, le texte et les illustrations restent disponibles.

## Avant la mise à jour

1. Rester sur la même installation et la même URL/origine. Ne pas désinstaller, effacer les données du site, vider le stockage ni importer de nouveau ZIP.
2. Conserver les ZIP WebP et les comptines originaux hors du navigateur. Sur la bêta 7, Réglages parents > Application > Diagnostic et sauvegarde : exporter les illustrations personnelles et réglages disponibles et, si nécessaire, les comptines individuellement. Demander la protection des données locales ; elle n'est pas garantie par le navigateur.
3. Noter le nombre de packs, de ressources, de comptines et de créations et photographier le diagnostic. Les anciens exports ne constituent pas une sauvegarde intégrale du stockage.
4. Une fois la candidate effectivement publiée au même emplacement, choisir Rechercher une mise à jour puis Installer la mise à jour. La mise à jour du service worker ne doit toucher ni IndexedDB ni localStorage.

## Après la mise à jour : protocole tablette

- Vérifier le numéro 4.3.0-rc.1 et les 11 packs sans réimport.
- Vérifier les 32 comptines, les dessins anciens, les noms et associations ; ouvrir une création et écouter plusieurs fichiers.
- Effectuer la sauvegarde intégrale .giulia et la télécharger dans un dossier privé ; ne pas tester une restauration destructive sur l'unique exemplaire des données.
- Dans la bibliothèque graphique lancer Audit complet des onze packs ; transmettre seulement l'export JSON du diagnostic graphique, jamais l'archive privée, le PIN, les photos ou les voix.
- Ouvrir les huit univers, essayer les niveaux simples et les activités tactiles en portrait/paysage ; tester l'arrêt du son après navigation.
- Activer le mode avion, fermer puis rouvrir l'application, refaire un jeu, une création, une comptine et un coloriage. Vérifier la réouverture des créations.
- Tester le micro avec une phrase non sensible, réécouter, sauvegarder, relancer hors connexion et vérifier que la prise subsiste.
- Tester profils distincts, calendrier, avatar et limite quotidienne avec un profil de test. Vérifier le verrouillage de l'espace parents.
- Signaler tout défaut bloquant. Ne pas effacer de données pour tenter de le corriger.

## Porte de publication stable

CI entièrement verte pour le SHA effectivement déployé ; déploiement candidat réussi ; validation tablette et audit des vrais fichiers ; corrections des défauts bloquants ; nouvelle CI pour tout changement. Ne pas déduire une garantie absolue de conservation des données du seul test synthétique. Le stockage navigateur peut être supprimé par le système ou l'utilisateur. Ne pas publier de médias personnels. En cas de retour à une version précédente, conserver la même origine et les données, et vérifier la compatibilité des schémas.
