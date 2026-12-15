# Notre Univers — socle expérimental

Branche isolée de la version de production. Aucun changement de l'index, du service worker ou du stockage historique dans cette phase.

## Architecture
- Un shell familial, quatre profils configurables localement (deux enfants, deux adultes), profil habituel par appareil.
- Univers préscolaire existant conservé, parcours GS vers CP puis cycle 2, progression par compétence sans choix manuel de difficulté.
- Modules partagés : jeux, histoires, voix, minuteur, calendrier, sauvegardes. Packs facultatifs par appareil.
- Aucune donnée familiale réelle, voix, photo, livre privé ou secret dans ce dépôt public.
- Le passage vers un profil adulte exige une vraie vérification parentale. Le prototype ne doit accorder aucun privilège adulte.
- La sélection de profil ne constitue pas une authentification.

## Apprentissage
- Mission quotidienne configurable de 1 à 2 exercices courts, sans blocage en boucle en cas de difficulté : aide ou intervention adulte.
- Mode travail et détente, bouton leçon audio/visuelle, indices progressifs, révisions espacées, exercices imprimables.
- Progression individuelle selon réponses autonomes, répétition et consolidation. Les réponses aidées ne comptent pas comme maîtrise autonome.
- Programme officiel à cartographier avec références et objectifs vérifiables.

## Jeux partagés
- Solo, même écran, 2 à 4 appareils : jeux de plateau, cartes, mémoire, air hockey, courses, etc.
- Tester d'abord le morpion puis un jeu temps réel. État de partie faisant autorité, messages ordonnés, validation des coups, sauvegarde et reprise.
- Privilégier la liaison locale via Wi-Fi ou hotspot, y compris sans accès Internet. Tester sur matériel réel; une PWA seule ne garantit pas la découverte locale ou la signalisation hors ligne.
- Mesurer RTT, jitter, pertes et fraîcheur des mesures de bout en bout; catalogue adapté à chaque jeu, jamais à la seule indication de réseau.
- Pas de découverte publique ni chat public. Appairage autorisé par adulte, sessions privées, transport authentifié et chiffré.
- Évaluer une enveloppe Android native si nécessaire; aucune garantie avant essais train/hotspot sans WAN.

## Audio et IA
- Import local de livres et enregistrements autorisés, classement et lecture hors ligne, consentement des narrateurs, respect des droits.
- Assistant vocal pédagogique distinct des voix parentales, activé seulement après validation parentale et conformité enfants. Aucun secret API côté client; serveur avec contrôle d'accès, filtres, minimisation des données et limites de coût. Désactivé par défaut; pas de dépendance affective ni conseils sensibles.

## Migration et publication
1. Auditer les clés localStorage, bases IndexedDB, packs, exports et service worker de la version existante.
2. Tester export/restauration sur données synthétiques, reprise après échec, conservation du profil historique et des médias importés.
3. Développer et tester le shell isolé et modules purs, puis intégrer progressivement avec tests de non-régression.
4. Tester sur les appareils réels, hors ligne, en hotspot avec WAN coupé et après mise à jour.
5. Ne pas fusionner ni publier avant validation de la candidate et sauvegarde restaurable.
