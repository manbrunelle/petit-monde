# Notre Univers — procédure de recette privée (rc-prep.8)

**Aucune publication autorisée.** Le dossier exemple utilise des domaines fictifs et refuse de démarrer ailleurs. Ne jamais le déployer tel quel.

## Hébergement
- Choisir une origine HTTPS stable et distincte de celle de Giulia. Un chemin différent ne suffit pas. Ne pas utiliser une URL éphémère pour des progrès à conserver.
- Choisir un projet statique séparé, protégé par authentification côté hébergeur (y compris les URL alternatives et les fichiers JS). Un PIN parental ou noindex ne protège pas un site public. Exemples : Cloudflare Access sur hôte dédié, Vercel avec protection de toutes les URLs, Netlify avec protection adaptée à l'abonnement. Contrôler dans un navigateur déconnecté. Ne jamais héberger le ZIP V3 ni les sauvegardes personnelles.
- Après accord explicite seulement, construire pour les deux vraies origines et l'URL exacte de Giulia. Conserver l'inventaire SHA-256 en local et vérifier les fichiers. Le dossier contient le runtime, pas les données.
- Sur Android Chrome : ouvrir l'URL protégée, se connecter, installer l'application ou ajouter à l'écran d'accueil. Sur iPhone/iPad Safari : partager puis ajouter à l'écran d'accueil (selon version). Tester la disponibilité du cache, puis relancer hors connexion. Ne pas désinstaller Giulia ni effacer ses données. Le cache local peut rester accessible hors ligne même si l'accès hébergeur est révoqué.

## Import V3 (sur la candidate uniquement)
1. D'abord utiliser les quatre profils de test et un code parental distinct. Exporter une sauvegarde initiale. Vérifier l'origine et la version.
2. Télécharger le ZIP global V3 sur l'appareil (hors hébergement). Dans l'espace adulte : Packs graphiques Notre Univers > Comparer les ZIP sélectionnés. Choisir le ZIP global sans décompression. Attendre la comparaison : 13 packs, 649 références nouvelles si bibliothèque vide, zéro erreur/conflit. En cas d'écart, arrêter, exporter le rapport.
3. Installer toutes les nouvelles illustrations ; ne pas remplacer de fichiers existants. Vérifier 649/649 présentes, 686 associations du catalogue. Fermer puis relancer, mode avion ; contrôler les activités et animations. Réimporter le même ZIP : zéro nouvelle ressource attendue.
4. Si une correction est nécessaire, utiliser le ZIP correctif du pack concerné seulement après sauvegarde et vérification. Pas d'approbation automatique des 166 références prioritaires.

## Giulia : récupération non destructive
1. Sur le Petit Monde historique, exporter sa sauvegarde .giulia via son espace adulte. Conserver deux copies privées, hors dépôt/hébergement ; ne pas effacer l'original.
2. Dans Notre Univers isolé : Sauvegardes et migration > vérifier la copie .giulia. Relever empreinte et compteurs. Conserver l'original vérifié en copie de travail ; ne pas restaurer sur Giulia.
3. Copier uniquement les voix/dessins/comptines compatibles, avec accord adulte, sans remplacement. Contrôler le profil destinataire. Une seconde copie identique doit être idempotente ; une autre archive ne doit pas écraser la première.
4. Exporter le dossier .nub et le vérifier ; simuler la restauration des profils sans écrire dans les données réelles. Comparer les créations et voix avec l'application historique. Les réglages/progrès non migrables restent dans Giulia. Ne jamais libérer une copie de secours pour tester.
5. Pour chaque appareil, renseigner le rapport de recette. Pour jouer ensemble, garder le Wi-Fi local actif même si Internet est coupé. Les sauvegardes ne sont pas automatiquement synchronisées. Aucun feu vert automatique.


La version rc-prep.5 conserve la progression des animations pendant une pause et empêche la répétition automatique d'une animation ponctuelle terminée. Les 41 planches V3 restent inchangées.


### Contrôle de l'hébergement avant recette
L'hôte doit servir les modules avec un MIME JavaScript, le catalogue en application/json, le manifeste en application/manifest+json et les SVG en image/svg+xml. Les redirections d'authentification, les réponses partielles ou une page HTML renvoyée pour un module annulent l'installation du cache sans supprimer l'ancien cache actif. Le module principal du dossier isolé vérifie aussi l'origine avant d'accéder au stockage. Ces gardes ne remplacent pas une authentification côté hébergeur. Pour Cloudflare Access : protéger toutes les routes et désactiver les éventuelles URLs alternatives non protégées, tester la connexion de chacun des adultes puis le mode avion après installation complète. Une révocation distante ne supprime pas les copies locales hors connexion. Aucun compte, domaine ou déploiement créé.


### Précontrôle du stockage et installation privée
Dans Sauvegardes et migration, le diagnostic local vérifie le contexte sécurisé, le contrôle du service worker, l'estimation de quota et la persistance. Il ne demande aucune autorisation et n'écrit aucune donnée. Prévoir une marge indicative de 256 Mio avant V3 (83 Mo), davantage pour les voix, livres et copies de récupération. Une estimation favorable ne garantit ni l'import ni la conservation. Exporter les sauvegardes hors navigateur. Pour Cloudflare Pages, choisir un projet dédié avec adresse stable, protéger explicitement l'adresse principale, les URL de prévisualisation et tout domaine personnalisé avec Access ; limiter l'accès aux adresses e-mail des deux adultes, vérifier le refus depuis une fenêtre privée avant de charger le dossier familial. Ne pas connecter le dépôt historique aux déploiements automatiques. Utiliser uniquement le dossier construit pour l'origine exacte. Aucune création de compte, DNS ou déploiement sans accord. L'authentification initiale et le téléchargement nécessitent Internet, pas les activités déjà disponibles en cache.


La rc-prep.8 relit les tentatives de code parental après le calcul asynchrone du hash, refuse une validation si un autre onglet a déclenché le délai ou changé le code, et contrôle le contenu des anciennes clés familiales avant une restauration. Le PIN local reste une protection enfant, pas une authentification réseau ; deux écritures véritablement simultanées entre processus ne sont pas garanties atomiques par localStorage. Utiliser un seul onglet pendant les imports et restaurations.


rc-prep.9 : lectures graphiques simultanées mutualisées, URL d'images libérées lorsque plus aucun élément visible ne les utilise ; minuteur de lecture contrôlé au retour de veille et avant les callbacks de fin de narration. Aucun stockage familial modifié par ces optimisations. La consommation réelle de mémoire reste à mesurer sur tablette.


## rc-prep.37 — recette tablette
Le registre et le cache portent la version 1.0.0-rc-prep.37. Vérifier la version dans l'espace adulte avant tout import. Sur Android, tester Rex avec une voix française locale, puis couper Internet et répéter la lecture. Noter le message exact en cas d'échec. En paysage, suivre un trajet dans les deux sens, vérifier le recentrage à l'arrivée, mettre l'application en arrière-plan puis revenir et relancer pour contrôler la position. Utiliser uniquement des profils fictifs avant validation. Le dossier CI exemple reste non déployable : reconstruire pour l'origine HTTPS privée réelle après accord explicite et vérifier son inventaire SHA-256. Aucun déploiement automatique.


### Procédure privée RC37 — Cloudflare Pages + Access (proposition, non activée)
1. Choisir une origine HTTPS dédiée, distincte de toute origine de production. Configurer Access avec refus par défaut et autorisation des seuls comptes adultes, sur toutes les routes et tous les alias publics ou de prévisualisation ; vérifier en navigation privée que les ressources directes sont également protégées.
2. Construire avec build-isolated-candidate.mjs et les origines réelles conformément à la commande ci-dessus ; vérifier verifyDeliveryInventory avant transfert. Ne transférer que la sortie isolée, jamais le dossier source, les sauvegardes ni les ZIP privés. Ne pas utiliser l'exemple CI.
3. Après autorisation explicite, contrôler la redirection d'authentification, les fichiers manifest et service worker, les types MIME, le scope et l'absence de cache partagé des réponses d'authentification. Vérifier également l'accès refusé aux alias non autorisés.
4. Sur Chrome Android, ouvrir l'origine autorisée, vérifier RC37, installer depuis le menu Chrome, ouvrir depuis l'icône, puis tester le mode avion et le retour en ligne. Utiliser des profils fictifs et exporter le rapport avant tout import familial. Le contrôle Access protège le téléchargement en ligne, pas les données déjà mises en cache sur une tablette déverrouillée.
5. En cas d'échec, conserver les sauvegardes et la version publique intactes ; ne pas effacer le stockage ni désinstaller une application contenant des données sans export vérifié.


### Variante recommandée : Workers Static Assets + Access, sans domaine acheté
Référence : https://developers.cloudflare.com/workers/configuration/cloudflare-access/ et https://developers.cloudflare.com/workers/configuration/routing/workers-dev/ . Choisir un Worker dédié et un sous-domaine workers.dev stable. Avant tout transfert de la candidate, créer uniquement un Worker vide après accord, activer Access sur All traffic pour ce Worker (production et previews), autoriser exclusivement les deux adresses adultes via code e-mail, vérifier le refus anonyme sur toutes les URLs. Ne pas modifier les autres Workers ni connecter GitHub à un déploiement automatique. Configurer les Static Assets sur le seul dossier de sortie isolé ; vérifier les limites gratuites et tailles de fichiers avant déploiement. Désactiver les previews inutiles. Le nom du Worker et le sous-domaine réel restent à confirmer. Construire pour cette origine exacte et vérifier l'inventaire avant transfert. Aucun secret ni adresse personnelle dans Git. Après autorisation, tester les URLs directes index, manifest, sw et ressources, puis installer sur Android et tester hors connexion. Si une protection Worker bloque un WebSocket requis, utiliser une politique Access par hostname et vérifier chaque alias ; le WebRTC direct local doit être testé séparément. Ne jamais transférer le dossier exemple CI, les ZIP privés ou les sauvegardes. Aucun déploiement effectué.


## Décision de livraison — maintien de GitHub Pages
La piste Cloudflare est abandonnée à la demande de Manon. Conserver les URL actuelles et le périmètre /family/ ; ne pas modifier Giulia à la racine. Avant publication, vérifier la branche publication-famille, conserver son SHA de retour arrière, comparer les fichiers hors family, vérifier la compatibilité des clés de stockage, du scope du service worker et des migrations. Exporter une sauvegarde sur chaque appareil avant mise à jour ; un retour du code ne garantit pas la réversibilité des données migrées. Préparer une publication limitée à family, sans utiliser le dossier exemple isolé. Attendre une autorisation explicite de publication. GitHub Pages ne fournit pas ici une authentification réseau privée : ne jamais publier de données familiales, livres privés, sauvegardes ou secrets.


### Plan de transfert GitHub Pages RC37 (sans exécution)
Base de publication vérifiée : d4f064a1ee171e54e9bbd001abe087f0938b157c (RC17). Les branches divergent : ne pas fusionner globalement. Comparaison initiale : 88 chemins family et 3 workflows, aucune suppression signalée. Préparer un arbre à partir de la tête de publication, remplacer uniquement les chemins runtime family nécessaires, conserver les ressources OCR déjà présentes et exclure les tests, dossiers de recette et données privées. Comparer ensuite les arbres complets hors family par chemin, mode et SHA de blob ; toute différence interdit le transfert. Vérifier également graphic-library.js et icon.svg utilisés par le service worker. Avant autorisation, tester cet arbre en environnement isolé avec les chemins GitHub Pages réels. Après accord, mettre à jour publication-famille uniquement si sa tête est toujours celle vérifiée, sinon recommencer la comparaison. Retour arrière : rétablir les fichiers family de la base vérifiée dans un nouveau commit, sans réécriture d'historique ; conserver les exports pré-migration de chaque appareil car RC17 peut refuser les nouvelles clés de snapshot RC37. Ne jamais effacer les données du navigateur pour résoudre un problème de cache.
