# Format ZIP v1 (premier lot, non validé)

Onze identifiants : commun, ferme, ecole, marin, maison, atelier, musique, histoires, parc, parents, saison. Noms préfixés, sans accent. ZIP standard, méthodes stockage/deflate, noms UTF-8. 12 000 entrées max, 32 Mio par fichier, 768 Mio total décompressé; ZIP64/fractionné/chiffré refusés. Chemins relatifs sûrs. CRC32 et SHA-256. PNG/WebP/JPEG décodés; MP3/M4A/OGG/WAV signature seulement. SVG non accepté avant validation sécurisée. JSON/CSV/MD autres que manifeste détectés mais non exploités.

Exemple `manifest.json` :
```json
{"schemaVersion":1,"pack":"ferme","version":"1.0","assets":[{"id":"ferme_vache_adulte","path":"ferme_vache_adulte.png","width":512,"height":512}]}
```
Les chemins sont relatifs au manifeste. Un manifeste global peut définir pack sur chaque entrée. Les noms préfixés sont reconnus sans manifeste; anciennes correspondances limitées. Les ressources inconnues dans un emplacement explicitement choisi sont signalées non associées. Aucune association à une activité n'est encore garantie. Import partiel : anciens fichiers conservés, nouvelles ressources valides ajoutées, incompatibles rapportées. Les rapports restent locaux. Conserver les ZIP originaux.

Le navigateur doit prendre en charge Web Locks, IndexedDB, Web Crypto, createImageBitmap et DecompressionStream deflate-raw pour l’import. Les dimensions raster sont lues avant décodage; la récupération des fichiers non publiés est tentée à l’import suivant. Les limites de compatibilité restent à tester sur la tablette.

### Export et correspondances
Le ZIP exporté par la bibliothèque contient un manifeste v1 et les fichiers actifs en mode stocké, CRC calculé par flux. Il ne contient pas les profils, dessins, comptines privées de l’ancienne DB ni autres données. Les alias initiaux sont dans graphic-bridge.js et ASSET_MAPPING.json; ASSET_REQUIREMENTS.json est incomplet. Les activités historiques peuvent lire certains PNG/WebP/JPEG importés via résolution d’alias; les anciens fichiers sont laissés en place. Restauration de la version précédente et suppression du seul pack sont prévues, avec confirmation dans l’interface parents. Test dédié à vérifier.

## SVG statiques (lot du 13 décembre 2026)
Prise en charge d’un sous-ensemble SVG statique : formes, tracés, groupes, dégradés locaux, titres et descriptions. Dimensions explicites en pixels obligatoires, limite 512 Kio, 4 000 nœuds, profondeur 32 et limites d’image habituelles. Refus des scripts, gestionnaires d’événements, styles CSS, images intégrées, références externes, foreignObject, use, animations SVG, DTD et entités. Les SVG non compatibles sont rapportés sans effacer le pack. Export ZIP SVG prévu. CI dédiée en attente de vérification.

Les associations manuelles choisies dans l’espace parents sont enregistrées localement et exportables au format JSON {schemaVersion:1,associations:[{targetPack,slot,sourcePack,sourceId}]}. Elles prennent priorité sur les alias du registre et peuvent cibler un autre pack installé; si la ressource disparaît, l’alias automatique sert de repli. La réimportation de ces associations reste à développer. Elles ne sont pas publiées dans GitHub.

## Métadonnées de packs v1
Les fichiers `correspondance_activites.json` et `correspondance_anciens_fichiers.json` acceptent {schemaVersion:1,pack:"ferme",associations:[{id:"a0",resourceId:"commun_vache",sourcePack:"commun"}]}. `id` est l'identifiant du slot, et sourcePack est facultatif (pack courant par défaut). Priorité : choix manuel local, déclaration d'activité, déclaration ancien fichier, alias automatiques. Si une source est absente, repli sur la suivante. `animations.json` accepte {schemaVersion:1,pack:"ferme",animations:[{id:"marche",resourceId:"ferme_planche",columns:4,rows:2,frames:8,frameDurationMs:120,trigger:"touch",loop:true}]}. Colonnes/lignes 1–32, frames 1–256, durée 60–10000 ms, déclencheur manual/touch/success/action/loop. Les métadonnées sont validées et stockées avec le pack, exportées et restaurées. Les compléments fusionnent par identifiant. Le rapport signale les fichiers invalides et les planches absentes ou aux dimensions non divisibles. Le moteur de lecture des animations reste à réaliser. Formats de manifestes externes non conformes à ce schéma : signalés, pas interprétés.

Réimport des associations manuelles maintenant codé : fusion par slot, confirmation parent, validation complète avant écriture locale; sources non encore installées autorisées et signalées, fallback jusqu’à installation. Fichier JSON v1 limité à 512 Kio dans l’interface et 2 000 associations. Tests de ce réimport à relever.

### Sons de la ferme
Préférer `ferme_cri_vache.mp3` (ou `.m4a`, `.wav`, `.ogg`) et les mêmes préfixes pour les espèces clairement identifiées. En import dans le pack Ferme, `Bruit Âne.m4a` devient `bruit_ane`. Les noms génériques bovin/porcins ne sont pas associés automatiquement : renommer d’après le véritable contenu avant import. Aucun enregistrement utilisateur n’est envoyé dans GitHub.

Les nouveaux slots du potager acceptent notamment `ferme_carotte_graine`, `ferme_carotte_pousse`, `ferme_culture_carotte_adulte` et `ferme_outil_arrosoir`. Le registre comprend les cinq états terre/graine/pousse/adulte/recolte des cultures carotte, radis, tomate, fraise, potiron, et quatre outils. Noms proposés, pas un inventaire vérifié des ZIP définitifs.

### Familles de la ferme
Slots complémentaires pour les adultes dont le sexe n’est pas explicitement représenté dans les 31 images historiques. Exemples : `ferme_famille_chevaux_male` ou `ferme_etalon`, `ferme_famille_chevaux_female` ou `ferme_jument`. Les slots sont répertoriés dans ASSET_MAPPING.json. Sans ressource dédiée, le rôle est nommé et représenté par un pictogramme de secours; une image générique ne doit pas servir à enseigner une différence de sexe.

### Simulations de la ferme
17 slots complémentaires `simulation_*`, avec alias `ferme_simulation_*` et `ferme_*` (ex. `ferme_oeuf`, `ferme_nid`, `ferme_brosse`, `ferme_pain`). Foin et eau réutilisent aussi les ressources d’alimentation. Inventaire dans ASSET_MAPPING.json; pas de confirmation que ces illustrations sont présentes dans les archives réelles.

22 slots de simulation supplémentaires pour abris, lieux, cachettes, tracteur et produits (ex. `ferme_poulailler`, `ferme_tracteur`, `ferme_cachette_foin`, `ferme_fromage`). Alias proposés dans ASSET_MAPPING.json; à vérifier contre les ZIP définitifs.

### Décors de ferme
24 slots supplémentaires : menu, d0 à d13 et neuf décors nommés (potager, poulailler, étable, écurie, boulangerie, cour, champ, verger, grange). Les anciens dN restent utilisables. Exemple `ferme_decor_potager` ou `ferme_decor_d2` selon le slot; voir ASSET_MAPPING.json. Le menu utilise des boutons indépendants du décor; aucun emplacement de hotspot supposé.


## Adaptateurs de catalogues bêta 7
En plus du format v1, les catalogues non versionnés peuvent identifier l'univers par son numéro 0–10, chaîne numérique (06), ou ID canonique (musique). La clé ressources ou fichiers contient soit un dictionnaire ID → chemin (ou objet), soit une liste de chemins/objets {id,fichier,largeur,hauteur}. Le chemin est local, l'ID correspond au nom du fichier et au préfixe de l'univers. Les copies d'autres univers ne sont admises dans un catalogue que sous mutualisees/ avec préfixe canonique. Les références absentes sont signalées, pas téléchargées. references_mutualisees.json accepte le même schéma v1 associations que les déclarations d'activité. Les dictionnaires non versionnés de listes d'IDs ne deviennent des associations que pour un slot connu et un seul ID résoluble; les autres sont des notes. Les données restent locales, les formats non reconnus sont signalés. Aucun format externe non inspecté n'est déclaré validé.
