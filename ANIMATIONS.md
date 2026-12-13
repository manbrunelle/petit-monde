# Moteur d'animation

Non développé. Prévoir registre états, spritesheets, durée, boucle, arrêt navigation, réduction des animations, CSS/Canvas et tests. Ne pas inventer les minutages audio.

## Déclarations v1
`animations.json` est maintenant analysé et stocké. Voir PACK_FORMAT.md pour les champs et limites. Une planche est signalée compatible si ses dimensions sont divisibles par colonnes/lignes et le média est une image. Cette vérification ne constitue pas un test de lecture ni de qualité graphique. Le moteur de rendu, déclencheurs, réduction et arrêt hors écran restent à développer.

## Moteur de spritesheets (intégration)
`GraphicLibrary.mountAnimation(container,pack,id,options)` retourne une promesse de handle `{canvas,play,stop,trigger,dispose}`; la planche est lue depuis IndexedDB. `trigger('touch'|'success'|'action'|'loop'|'manual')` déclenche selon le manifeste; `manual` force une lecture volontaire, sauf réduction du mouvement. Ordre des cellules : gauche à droite, puis haut en bas. Canvas à dimensions bornées, une seule boucle rAF, au maximum 6 lectures et 12 montages. Arrêt lors du retrait DOM, changement de pack ou pagehide; suspension hors écran/document caché. Respect de prefers-reduced-motion et préférence locale dans bibliothèque. Aperçu parents avec lire/arrêter. Pas encore raccordé aux scénarios pédagogiques ni aux animations CSS des jeux. Tests ajoutés, résultats du dernier SHA à confirmer.

CI 49157251033 réussie : tests de découpage, lecture, arrêt à la navigation, aperçu parent et réduction. Aucune validation avec spritesheets définitives ni test tablette. Moteur prêt pour intégration progressive dans les jeux.

## Raccordement initial des jeux de ferme
Déclencheurs déclarés à utiliser dans animations.json : `ferme_alimentation`, `ferme_tri_recolte`, `ferme_comptage_reussite` (success); `ferme_<culture>_planter`, `_arroser`, `_pousser`, `_recolter` (action, cinq cultures); `ferme_ramasser_oeuf`, `ferme_<identifiant_etape>` des routines (action), `ferme_tracteur_promenade` (action). Lecture unique, en complément de l’image statique, suppression du montage précédent et gestion du retrait DOM. En l’absence de déclaration ou planche compatible, le jeu continue normalement. Noms proposés : à aligner sur les manifestes réellement importés. Test navigateur en attente. Aucun contrôle des animations définitives.
