# Préproduction graphique — Notre Univers

Statut : préparé techniquement ; direction artistique à approuver. Aucun fichier produit.

## Règles communes

- Univers original, animation 3D chaleureuse, cohérence des formes, matières et éclairage ; aucune licence.
- 1600 × 900 WebP opaque pour les fonds ; 512 × 512 WebP avec alpha pour les objets, personnages, couches et commandes ; 1536 × 1024 WebP statique pour les planches de six poses (3 × 2, cellules 512 × 512).
- Les bases humaines partagent les mêmes repères et pose, toutes les couches ont le même canevas non recadré ; approbation visuelle sur les quatre avatars avant les tenues.
- Pilotes à faire valider avant séries ; aucun lot déclaré produit sans fichiers réels et vérifiés.
- Contrôler nom, dimensions, décodage, alpha, intégrité SHA-256, manifeste ZIP, cohérence des silhouettes, lisibilité, exactitude pédagogique et rendu sur tablette.

## Les 13 packs

| Pack | Ressources | Lots | Planches | Référence proposée |
|---|---:|---:|---:|---|
| 00-commun | 55 | 9 | 3 | 00-commun/rex-neutre |
| 01-famille | 73 | 11 | 2 | 01-famille/enfant-aine |
| 02-ecole | 124 | 18 | 2 | 02-ecole/salle-classe |
| 03-dinos | 49 | 8 | 4 | 03-dinos/ile-dinos |
| 04-vehicules | 44 | 7 | 3 | 04-vehicules/garage |
| 05-mer | 34 | 6 | 3 | 05-mer/port-mediterraneen |
| 06-animaux | 32 | 6 | 4 | 06-animaux/reserve-foret |
| 07-sciences | 37 | 6 | 6 | 07-sciences/laboratoire |
| 08-espace | 34 | 6 | 3 | 08-espace/observatoire |
| 09-corps | 29 | 6 | 3 | 09-corps/atelier-corps |
| 10-geographie | 36 | 7 | 1 | 10-geographie/carte-village |
| 11-histoires | 29 | 6 | 2 | 11-histoires/bibliotheque |
| 12-jeux | 73 | 10 | 5 | 12-jeux/salle-jeux |

## Direction par univers

### 00-commun — Rex et interface

Rex : jeune dinosaure original, silhouette stable, expressif, proportions rondes, non effrayant. Menus sans texte intégré, zone centrale libre et contraste lisible.

### 01-famille — Maison et personnages

Personnages familiaux non identifiants par défaut. Vue de face, même axe et pose neutre; vêtements et accessoires superposables aux bases humaines. Chien braque marron. Pièces chaleureuses et objets à échelle cohérente.

### 02-ecole — École

Géométrie et nombres exacts; lettres et chiffres non décorés au point de modifier leur forme. Supports de manipulation lisibles et sans ambiguïté; valider les modèles de cursive.

### 03-dinos — Dinosaures

Respect des silhouettes et caractéristiques des espèces; fossiles identifiables, formes douces, aucune scène violente. Rex reste distinct des espèces documentaires.

### 04-vehicules — Véhicules

Fonction et pièces mécaniques reconnaissables, perspective cohérente, aucun logo commercial. Échelles distinctes mais lisibles.

### 05-mer — Mer

Espèces méditerranéennes identifiables et anatomie exacte, port de pêche artisanal, couleurs de mer naturelles; sécurité maritime visible quand pertinente.

### 06-animaux — Animaux

Respect de l’anatomie des espèces, adultes et petits distincts, expressions amicales et habitats réalistes.

### 07-sciences — Sciences

Chaque image illustre le phénomène annoncé sans induire de conclusion fausse; objets séparés, expériences clairement virtuelles.

### 08-espace — Espace

Planètes reconnaissables, Soleil et Lune distincts, modèles d’orbites simplifiés sans fausse échelle présentée comme réelle.

### 09-corps — Corps humain

Schémas simples, anatomiquement cohérents, adaptés aux enfants, aucun détail médical choquant; hygiène et gestes sûrs.

### 10-geographie — Géographie

Monuments, paysages et repères culturellement respectueux, pas de stéréotypes; cartes et frontières à relire avant validation.

### 11-histoires — Histoires et voix

Ambiances chaleureuses, espace libre pour le texte rendu par l’application; aucune imitation de livre existant ni personnage sous licence.

### 12-jeux — Jeux et arcades

Pièces distinctes, contraste entre joueurs, pas d’information cachée dans les images; accessoires sur fond transparent et lisibles en petite taille.

## Ordre de lancement proposé

1. Valider Rex, les quatre bases humaines et le chien, puis les gabarits de couches.
2. Valider un pilote par univers ; corriger les écarts avant les séries. Réutiliser les références approuvées.
3. Produire par lots existants (8 ressources au maximum), contrôler les fichiers, importer sans remplacement global et vérifier en contexte.
4. Ne publier qu'après les essais de la famille et la validation de la récupération non destructive de Giulia.

Le panneau parental permet d'exporter le dossier de préproduction et les prompts de chaque lot. Aucun pilote n'est généré dans ce commit.

## Protocole d'approbation des 21 références

- Rex : neutre, bravo, salut animé.
- Famille : quatre bases humaines, chien, tenue quotidienne et lunettes. Vérifier la superposition sur les quatre bases avant de produire les autres couches.
- Onze autres univers : un pilote par pack, indiqué dans le tableau ci-dessus.
- Dans le panneau parental, installer un ZIP pilote vérifié puis examiner chaque référence, confirmer ses critères et approuver ou demander une correction. Le registre exporté rattache la décision au SHA-256 exact. Un nouveau fichier impose une nouvelle revue ; une restauration du même fichier retrouve son approbation.
- Les six cellules de chaque planche doivent contenir des pixels visibles. La cohérence du mouvement, l'absence de débordement, l'alignement et la qualité artistique restent des contrôles humains.
- Aucun statut approuvé ne peut être attribué à un fichier absent. L'approbation ne lance pas la génération et n'autorise pas une publication.

## File de lancement sans doublons

Les six premiers pilotes définissent les bases. Après leur approbation, quinze autres références peuvent être préparées. Les 628 ressources restantes conservent leurs identifiants de lot initiaux. Les séries sont bloquées tant que leurs pilotes et les six bases ne sont pas approuvés. Un fichier installé n’est pas régénéré automatiquement; une demande de correction d’un pilote reste explicite. Le plan est exportable et ne déclenche aucun générateur.

| Étape | Fichier de référence | Lot d'origine |
|---|---|---|
| Bases | 00-commun/rex-neutre.webp | 00-commun-lot-03 |
| Bases | 01-famille/adulte-1.webp | 01-famille-lot-03 |
| Bases | 01-famille/adulte-2.webp | 01-famille-lot-03 |
| Bases | 01-famille/enfant-aine.webp | 01-famille-lot-03 |
| Bases | 01-famille/enfant-cadet.webp | 01-famille-lot-03 |
| Bases | 01-famille/chien-braque.webp | 01-famille-lot-03 |
| Pilotes suivants | 00-commun/rex-bravo.webp | 00-commun-lot-03 |
| Pilotes suivants | 00-commun/rex-salue.webp | 00-commun-lot-09 |
| Pilotes suivants | 01-famille/tenue-quotidien.webp | 01-famille-lot-09 |
| Pilotes suivants | 01-famille/lunettes.webp | 01-famille-lot-10 |
| Pilotes suivants | 02-ecole/salle-classe.webp | 02-ecole-lot-01 |
| Pilotes suivants | 03-dinos/ile-dinos.webp | 03-dinos-lot-01 |
| Pilotes suivants | 04-vehicules/garage.webp | 04-vehicules-lot-01 |
| Pilotes suivants | 05-mer/port-mediterraneen.webp | 05-mer-lot-01 |
| Pilotes suivants | 06-animaux/reserve-foret.webp | 06-animaux-lot-01 |
| Pilotes suivants | 07-sciences/laboratoire.webp | 07-sciences-lot-01 |
| Pilotes suivants | 08-espace/observatoire.webp | 08-espace-lot-01 |
| Pilotes suivants | 09-corps/atelier-corps.webp | 09-corps-lot-01 |
| Pilotes suivants | 10-geographie/carte-village.webp | 10-geographie-lot-01 |
| Pilotes suivants | 11-histoires/bibliotheque.webp | 11-histoires-lot-01 |
| Pilotes suivants | 12-jeux/salle-jeux.webp | 12-jeux-lot-01 |

## Ajustement après réception des premiers pilotes familiaux

Les quatre illustrations familiales approuvées sont déjà habillées et leurs proportions diffèrent. Ne jamais dessiner le calque quotidien générique par-dessus ces bases. Les tenues originales constituent l’apparence quotidienne. Pour les autres tenues, il faut des variantes adaptées à chaque avatar, contrôlées sans modifier les fichiers originaux. Les lunettes utilisent une transformation par profil, liée au SHA-256 du fichier de base et de la monture. Tout fichier remplacé ou calque non calibré reste en attente, les choix sont conservés sans superposition incorrecte. Les repères des yeux et de la silhouette sont documentés dans le fichier de calibrage fourni séparément. Les 21 références ont été regroupées et contrôlées hors dépôt : 19 approuvées dans la conversation, deux à valider. Aucun fichier personnel n’est ajouté au dépôt. L’accord de lancement des séries est distinct de leur préparation.
