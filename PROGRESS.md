# État réel — 13 décembre 2026

Main intacte : 4.2.0-beta.2, SHA 98ecbe8b2d1fddc4ba9c99ae2af56cae5037807f. Sauvegarde backup-pre-refonte-20261213. Branche refonte-globale : 4.3.0-integration.1 non publiée. Premier importateur et UI ajoutés; tests d'exécution non réalisés. Aucun univers déclaré finalisé. Packs réels non importés; correspondances, rendu, tablette, voix et personnalisation non validés.

Audit comparatif main : ferme +24/-15, école +7/-12, école immersive +1/-0, maison +17/-12. Toutes modifient index.html; ne pas fusionner aveuglément. Base existante privée music, sea-pack33, farm-pack41, school-pack52 et localStorage; nouvel IndexedDB indépendant. Audit exhaustif restant.

## Avancées suivantes
- CI Node 24 créée et deux exécutions réussies (9 puis 10 tests ZIP/registre/dimensions). Voir TEST_REPORT.md.
- Durcissement des dimensions avant décodage, verrouillage des écritures via Web Locks, récupération des stages interrompus à l’import suivant, commit d3eed2302826412890cc74a857f09389be9f9f13.
- Tâches ZIP et sécurité encore partielles : IndexedDB, données réelles et raccordement aux jeux non vérifiés. Main reste inchangée.
