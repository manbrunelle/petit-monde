# Giulia — suite indépendante

Base : RC.1 publiée, main 0cc10b1267cb6cafecaf6d06dae78833d3e1f489. CI de référence : 225 tests (15 Node, 210 Chromium), run 49340994163. Branche giulia-suite exclusivement. RC.2 en développement, aucune publication.

Lot 1 : retours contextuels de la ferme et de l’école, y compris le bouton Retour de la ferme. Enchaînement des 14 familles (reconstitution et bébés), sans répétition avant le tour complet ; délai de 1,8 s, bouton de passage immédiat, abandon si l’écran est quitté ou verrouillé, pas de passage automatique lorsque la page est masquée. Aucune nouvelle donnée ni migration. Deux scénarios Chromium supplémentaires, un scénario existant actualisé. CI à relever : 227 tests attendus. La difficulté adaptative générale, le minuteur enfant, les livres personnels et les contrôles physiques restent à faire.

Lot 2 (RC.3) : moteur adaptatif par profil et activité ; trois réussites sans erreur pour augmenter, deux erreurs pour réduire, bornes, mémoire locale incluse dans les clés de sauvegarde. Application à huit modes scolaires, sept jeux de nombres/calcul, comptage et deux activités familles de la ferme. Autres activités (association des familles, parc, mer, sons...) à raccorder ensuite. Deux tests supplémentaires (229 attendus), tests anciens adaptés aux nouveaux parcours. CI RC.2 en cours au moment de la préparation. Aucune publication.

RC.2 CI 49889707513 : 15/15 Node, 211/212 Chromium. Échec unique du nouveau test sur un bouton Retour masqué par la navigation visuelle ; scénario corrigé pour vérifier la flèche visible et le retour contextuel. RC.3 : raccordement complémentaire des associations parent-bébé, soit 19 activités au total. Validation de syntaxe des scripts intégrés, CI complète encore requise.
