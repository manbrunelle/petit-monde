# Salle de jeux familiale — phase expérimentale

## Réalisé
- Morpion et Puissance 4 à deux, Memory à deux à quatre, air palet à deux sur le même écran.
- Règles séparées du rendu. Air palet simulé à pas fixe (60 Hz), commandes tactiles limitées à la moitié du joueur.
- Sauvegarde locale par profil et jeu (une partie), reprise explicite; relecture des coups pour valider les plateaux, validation des bornes du jeu physique.
- Air palet sauvegardé périodiquement et lors d'une pause/sortie, arrêté quand la page est masquée. Une fermeture brutale peut perdre les dernières fractions de partie depuis le dernier enregistrement.
- Les sauvegardes de parties sont indépendantes du format de sauvegarde familiale actuel; prévoir leur intégration à l'export.
- Hôte autoritaire expérimental : attribution des joueurs, contrôle des tours, révisions et refus des coups illégaux. Entrées temps réel numérotées pour rejeter les doublons.
- Sonde ping/pong indépendante du transport, classification de la liaison et disponibilité du catalogue. Ce module n'est pas encore connecté à un canal réseau réel.

## Politique expérimentale de réseau
Fenêtre de quinze secondes, cinq échantillons pour qualifier la liaison (trois pertes sans réponse permettent de signaler une interruption).
- Excellente : RTT au 90e percentile <= 100 ms, gigue moyenne <= 30 ms, pertes <= 5 %.
- Modérée : RTT P90 <= 250 ms, gigue <= 90 ms, pertes <= 20 %.
- Faible : au-delà.
- Inconnue/déconnectée : aucun jeu connecté proposé, jeu sur le même appareil possible.
Les seuils sont provisoires. Ne pas les présenter comme des garanties de fluidité.

## Prochaine phase de transport
- Interface de canal privé bidirectionnel authentifié; évaluer signalisation WebRTC manuelle sur hotspot sans WAN, et solution Android native si nécessaire.
- Appairage explicite par adulte, identité d'appareil et session éphémère, sans découverte publique.
- Négocier version, jeu et rôles, mesurer la liaison avant de lancer, requalifier périodiquement avec hystérésis, suspendre une partie temps réel si nécessaire.
- Hôte seul autorisé à avancer l'état. Authentifier chaque message au niveau transport, limiter débit/taille, vérifier droits et révisions.
- Reconnexion : réauthentifier le pair, récupérer le dernier état confirmé, réconcilier révisions et séquences, empêcher une double exécution; conserver une copie du jeu à chaque étape pertinente.
- Tester hotspot avec données mobiles coupées, pertes, latence, veille, changement de réseau, deux et quatre appareils. L'adaptation à une liaison réelle et la reprise inter-appareils ne sont pas encore livrées.

## Coexistence avec Giulia
Le profil enfant junior dispose d'un accès au point d'entrée historique ../index.html. Les sept fichiers d'origine restent identiques à main; les données ne sont ni copiées ni écrasées par cette navigation. Le retour se fait par le navigateur. Les anciens profils et réglages restent indépendants. Une origine différente n'accède pas automatiquement aux données de production. Il reste à intégrer la navigation, la correspondance des profils, et à tester la vraie archive locale sur tablette.

## Validation
91 vérifications historiques et 68 nouvelles vérifications réussies sur le commit c8eedef2d5b0150f959570d0358e7b3bbb09e38c (GitHub Actions 49500618491). Tests unitaires et syntaxe uniquement; pas de test tactile ni de connexion réelle. Aucune publication, aucune modification de main.
