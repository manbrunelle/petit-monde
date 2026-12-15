# Production graphique Notre Univers — catalogue v2

Le fichier graphics-inventory.json recense 649 ressources dans 13 packs, dont 41 planches de six images. Il contient les identifiants, fichiers, dimensions, transparence, destinations, priorité et état prévu. Les ressources existantes de Giulia sont conservées dans leur bibliothèque indépendante, pas copiées ni remplacées. Aucun fichier artistique n'est généré dans cette étape. Les ressources ne sont pas déclarées produites.

## Direction graphique
Univers aventure 3D stylisé, lisible, chaleureux et cohérent; palette forêt, sable, bleu mer et orange. Arthur : exploration et manipulation plutôt que menu infantile. Les personnages familiaux restent génériques dans le dépôt; les données privées et les photos ne doivent jamais y être intégrées. Formes pédagogiques, squelettes, organes, cartes et écriture nécessitent une validation de leurs modèles. Prévoir des silhouettes simples et des contrastes adaptés, sans personnages sous licence.

## Format de production
- Décors : WebP 1600 × 900, opaques.
- Personnages, objets, pièces, interfaces : WebP 512 × 512, avec transparence et pixels visibles.
- Planches statiques : WebP 1536 × 1024, grille 3 × 2, six cellules 512 × 512, alpha réel, ordre gauche-droite et haut-bas, six images/seconde proposées. Les animations restent à raccorder et à vérifier; préférer mouvement par code pour les trajectoires et les interactions lorsque possible.
- Noms stricts du catalogue; aucun fichier SVG, script, HTML, police, archive imbriquée ou contenu distant dans les ZIP.
- Découper les lots par activité et produire les fichiers indépendants. Les imports partiels sont permis. Conserver les ZIP sources.

## Import
Chaque ZIP d'un seul pack contient manifest.json et les images à la racine. Exemple de forme (empreinte à calculer sur le fichier réel):
```json
{"format":"notre-univers-graphics","schema":1,"pack":"03-dinos","assets":[{"id":"03-dinos/squelette-crane","file":"squelette-crane.webp","sha256":"A_CALCULER"}]}
```
Le modèle de manifeste est téléchargeable dans l'espace parents. Remplacer A_CALCULER par le SHA-256 hexadécimal réel de 64 caractères. Le ZIP est inspecté avant installation; lecture du ZIP/CRC via les fonctions historiques de lecture seule, vérification des empreintes, en-têtes, dimensions, pixels alpha. Limites initiales 96 Mio par ZIP, 4 Mio par image, 800 entrées. L'installation utilise une base IndexedDB distincte notre-univers-graphics-v1 et conserve la précédente version de chaque pack; un import partiel ne supprime pas les fichiers déjà installés. Conserver tous les ZIP externes : pas encore d'export complet de la bibliothèque ni de chiffrement, quota navigateur à vérifier.

## Raccordements et limites
52 emplacements explicites sont associés aux ateliers tactiles et à la construction/avatars génériques; le résolveur optionnel affiche les images lorsqu'elles existent, sinon les textes et symboles de secours restent utilisables. Les autres associations de destination sont un plan de production, non une intégration vérifiée. Les apparences personnalisées, couches vestimentaires, animations, scènes immersives, jeux et supports scolaires restent à raccorder. L'inventaire couvre les modules et besoins identifiés à ce stade, sans prétendre recenser tous les futurs écrans ou toutes les variantes. Un audit par activité et par état d'interface devra être réalisé avant génération massive.

## Tests
WebP et ZIP synthétiques créés uniquement en mémoire dans Chromium, aucune illustration finale. Validation du format, transparence, empreinte, accès parental, installation partielle et retour à la version précédente. Essais réels sur Android et avec de gros packs encore nécessaires. Pas de publication ni modification de main.
