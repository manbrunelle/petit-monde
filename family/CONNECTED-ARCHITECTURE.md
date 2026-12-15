# Multijoueur local — prototype

## Transport et jumelage
WebRTC DataChannel ordonné, DTLS natif, sans serveur de signalisation, STUN ni TURN. L'hôte produit un descriptif SDP complet après collecte ICE; l'invité le reçoit par échange privé de texte/fichier, produit la réponse et la renvoie. Les deux adultes comparent le même code de vérification dérivé de la paire offre/réponse (64 bits affichés). Les messages de jeu ne passent qu'après confirmation des deux côtés. L'autorisation parentale locale est requise dans l'interface. L'échange de codes doit rester privé; il ne constitue pas un compte familial ou un appairage persistant. Le contrôle parental du navigateur n'est pas une frontière de sécurité contre une personne ayant accès aux outils développeur ou au stockage. Audit de sécurité à poursuivre.

## Salons
Hôte autoritaire; invitations explicites et rôles assignés. Deux joueurs pour morpion, Puissance 4, air palet; deux à quatre pour Memory. Le Memory transmet actuellement son état complet à des participants familiaux de confiance, sans mécanisme anti-triche. Contrôles de tour, révision, séquence et validation des instantanés. Les parties connectées sont enregistrées par profil et jeu; démarrer/accepter une partie peut remplacer la sauvegarde correspondante avec confirmation.
La sonde utilise le RTT, la gigue et les pertes mesurés entre pairs, avec les seuils expérimentaux décrits dans GAMES-ARCHITECTURE.md. Le temps réel est suspendu si la liaison devient insuffisante. Une coupure temporaire d'un canal déjà confirmé permet de reprendre automatiquement après nouvelles mesures et resynchronisation. Si la connexion ICE est définitivement fermée, il faut refaire l'échange de codes. Si l'hôte est fermé, la partie enregistrée peut être utilisée pour créer un nouveau salon. Pas de transfert d'autorité ni de découverte automatique. Le mode connecté n'est pas encore validé sur deux appareils physiques; performance air palet, gestion de veille, changements de réseau et quotas restent à tester.

## Mode voyage
Manifeste et service worker propres à /family/, cache distinct, sans suppression du cache historique de Giulia. Première ouverture et mise en cache nécessaires avant le départ. Le point d'accès du téléphone doit autoriser les échanges entre appareils et ICE doit pouvoir atteindre des candidats locaux. Certains appareils isolent les clients, désactivent le hotspot sans WAN ou filtrent mDNS. En cas d'échec, jouer sur un seul écran; une couche Android native pourra être étudiée. L'échange manuel peut utiliser un fichier transmis localement, sans messagerie Internet; aucun QR ni transfert Bluetooth intégré à ce stade.

## Sauvegardes
Les parties sont intégrées au snapshot familial et aux archives existantes, en conservant les anciennes clés. Un ancien fichier sans jeux ne les efface pas. Une copie de secours précède la restauration; les archives restent privées et non chiffrées. Les sept fichiers historiques de Giulia ne sont pas modifiés. Le lien vers son univers historique reste séparé; la migration complète de ses données réelles reste à valider.

## Protocole d'essais matériels
1. Ouvrir le prototype sur deux appareils sur un réseau normal; vérifier le cache, les autorisations parentales, le démarrage et le retour hors ligne.
2. Connecter la tablette au hotspot du téléphone et couper les données mobiles, sans couper le hotspot; faire l'échange privé de codes et vérifier l'ouverture du canal. Tester ensuite morpion, Puissance 4, Memory et air palet.
3. Interrompre la liaison brièvement, puis durablement; vérifier pause, absence de double coup, reprise et sauvegarde. Tester quatre appareils avec Memory.
4. Redémarrer le navigateur, reprendre une partie, exporter et restaurer l'archive, vérifier les données historiques et les jeux.
5. Mesurer RTT/gigue/pertes réels; ajuster les seuils et ajouter hystérésis si nécessaire. Tester tactile, batterie, orientation, mise en veille, et éventuellement une solution native si l'ICE local échoue.

Aucune publication ni fusion sur main. Les tests navigateur exécutent deux connexions dans un même navigateur de CI et ne remplacent pas un essai sur téléphone/tablette.
