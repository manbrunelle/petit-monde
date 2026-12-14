# Atelier créatif — audit de la bêta 6

Le 14 décembre 2026, la [campagne complète](https://github.com/manbrunelle/petit-monde/actions/runs/49282566019) a validé le candidat `fe8dc183d4dca986e76623e53e8e210d0a0722ea` sur `refonte-atelier-lot1`. Les 13 tests Node et les 149 scénarios Chromium ont réussi.

## Pédagogie et navigation

- Le dessin libre propose 20 couleurs, 3 épaisseurs, 24 gommettes et un mode miroir. L’effacement peut être annulé. La réécoute de la gomme indique désormais le geste pour gommer.
- Les 12 coloriages proposent 76 zones. Les essais ont couvert le changement de couleur, l’annulation et la sauvegarde d’une copie modifiable.
- Les 54 tracés reprennent 10 gestes, 8 formes, 10 chiffres et 26 capitales. Les 67 traits peuvent être suivis pas à pas. Le mode prénom simplifie les accents pour les capitales et conserve le prénom dans le profil local. La sauvegarde enregistre le tracé individuel.
- L’aide peut terminer un tracé. Une réussite ne mesure donc pas la maîtrise du geste par l’enfant.

## Affichage

Les six entrées ont été parcourues avec des fenêtres de 360 × 740, 768 × 1024 et 1024 × 768 pixels. Le test vérifie les libellés, les cibles de 44 pixels minimum sur ces écrans et l’absence de débordement horizontal du document. La palette peut défiler dans sa propre bande. Les mouvements sur le rond et l’ovale ont été simulés dans Chromium. Le registre de l’Atelier prévoit 24 gommettes et un décor. Leur rendu avec les illustrations définitives et la prise en main par Giulia restent à vérifier.

## Voix

Les 177 entrées de l’Atelier dans [le registre vocal](VOICE_RECORDINGS.csv) comprennent 20 couleurs, 24 gommettes, 12 consignes de coloriage, 108 consignes de tracé et 13 autres messages. Le test de réécoute compare 170 textes produits au registre. Les sept autres couvrent le carnet, les sauvegardes et la fin du prénom. Ce comptage ne garantit ni la qualité sonore ni la présence de voix hors ligne sur Android. Aucun enregistrement personnel n’a été ajouté.

## Technique et migration

Le carnet lit les créations récentes par pages de 12 avec une entrée supplémentaire pour détecter la suite. Le dessin classique reste disponible sur la première page. La navigation entre 13 créations a été testée. Les 64 blocs de script du document ont été contrôlés syntaxiquement.

Le passage depuis la bêta 5 utilise la référence `f9e55f34a2b647da964e94679e6046154cf7b2e8`. Après changement de cache et rechargement hors connexion, le test compare le profil, les réglages, le dessin classique, une association manuelle et les six packs synthétiques regroupant 192 fichiers. Il ouvre aussi le carnet marin, l’école, la maison, l’Atelier et la ferme. Les migrations précédentes sont conservées.

Les anciens imports incomplets de l’école nécessiteront un nouvel ajout du ZIP complet après déploiement. Conserver les packs existants. La migration ne peut pas restaurer des fichiers refusés lors de l’import initial. Les essais ne lisent pas le stockage de la tablette familiale.
