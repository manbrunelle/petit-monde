/* GIULIA_MODULE_VERSION:4.3.0-beta.7 */
/* Correspondances initiales, uniquement pour les identifiants existants vérifiés. */
(function(G){'use strict';
const aliases={
  "atelier": {
    "decor_atelier": [
      "atelier_decor_atelier",
      "decor_atelier"
    ],
    "gommette_soleil": [
      "atelier_gommette_soleil",
      "gommette_soleil"
    ],
    "gommette_etoile": [
      "atelier_gommette_etoile",
      "gommette_etoile"
    ],
    "gommette_coeur": [
      "atelier_gommette_coeur",
      "gommette_coeur"
    ],
    "gommette_fleur": [
      "atelier_gommette_fleur",
      "gommette_fleur"
    ],
    "gommette_papillon": [
      "atelier_gommette_papillon",
      "gommette_papillon"
    ],
    "gommette_arc_en_ciel": [
      "atelier_gommette_arc_en_ciel",
      "gommette_arc_en_ciel"
    ],
    "gommette_poisson": [
      "atelier_gommette_poisson",
      "gommette_poisson"
    ],
    "gommette_requin": [
      "atelier_gommette_requin",
      "gommette_requin"
    ],
    "gommette_poulpe": [
      "atelier_gommette_poulpe",
      "gommette_poulpe"
    ],
    "gommette_dauphin": [
      "atelier_gommette_dauphin",
      "gommette_dauphin"
    ],
    "gommette_tortue": [
      "atelier_gommette_tortue",
      "gommette_tortue"
    ],
    "gommette_baleine": [
      "atelier_gommette_baleine",
      "gommette_baleine"
    ],
    "gommette_chien": [
      "atelier_gommette_chien",
      "gommette_chien"
    ],
    "gommette_chat": [
      "atelier_gommette_chat",
      "gommette_chat"
    ],
    "gommette_lapin": [
      "atelier_gommette_lapin",
      "gommette_lapin"
    ],
    "gommette_vache": [
      "atelier_gommette_vache",
      "gommette_vache"
    ],
    "gommette_cheval": [
      "atelier_gommette_cheval",
      "gommette_cheval"
    ],
    "gommette_poussin": [
      "atelier_gommette_poussin",
      "gommette_poussin"
    ],
    "gommette_pomme": [
      "atelier_gommette_pomme",
      "gommette_pomme"
    ],
    "gommette_fraise": [
      "atelier_gommette_fraise",
      "gommette_fraise"
    ],
    "gommette_voiture": [
      "atelier_gommette_voiture",
      "gommette_voiture"
    ],
    "gommette_velo": [
      "atelier_gommette_velo",
      "gommette_velo"
    ],
    "gommette_bateau": [
      "atelier_gommette_bateau",
      "gommette_bateau"
    ],
    "gommette_ballon": [
      "atelier_gommette_ballon",
      "gommette_ballon"
    ]
  },
  "maison": {
    "decor_exterieur": [
      "maison_decor_exterieur",
      "decor_exterieur"
    ],
    "decor_cuisine": [
      "maison_decor_cuisine",
      "decor_cuisine"
    ],
    "menu_cuisine": [
      "maison_menu_cuisine",
      "menu_cuisine"
    ],
    "saladier": [
      "maison_saladier",
      "saladier"
    ],
    "fouet": [
      "maison_fouet",
      "fouet"
    ],
    "spatule": [
      "maison_spatule",
      "spatule"
    ],
    "moule": [
      "maison_moule",
      "moule"
    ],
    "poele": [
      "maison_poele",
      "poele"
    ],
    "casserole": [
      "maison_casserole",
      "casserole"
    ],
    "assiette": [
      "maison_assiette",
      "assiette"
    ],
    "verre": [
      "maison_verre",
      "verre"
    ],
    "planche": [
      "maison_planche",
      "planche"
    ],
    "four_ferme": [
      "maison_four_ferme",
      "four_ferme"
    ],
    "frigo_ferme": [
      "maison_frigo_ferme",
      "frigo_ferme"
    ],
    "sucre": [
      "maison_sucre",
      "sucre"
    ],
    "beurre": [
      "maison_beurre",
      "beurre"
    ],
    "chocolat": [
      "maison_chocolat",
      "chocolat"
    ],
    "levure": [
      "maison_levure",
      "levure"
    ],
    "pate_gateau": [
      "maison_pate_gateau",
      "pate_gateau"
    ],
    "gateau_cru": [
      "maison_gateau_cru",
      "gateau_cru"
    ],
    "gateau_cuit": [
      "maison_gateau_cuit",
      "gateau_cuit"
    ],
    "gateau_decore": [
      "maison_gateau_decore",
      "gateau_decore"
    ],
    "pate_crepes": [
      "maison_pate_crepes",
      "pate_crepes"
    ],
    "crepe": [
      "maison_crepe",
      "crepe"
    ],
    "sandwich": [
      "maison_sandwich",
      "sandwich"
    ],
    "salade_fruits": [
      "maison_salade_fruits",
      "salade_fruits"
    ],
    "serviette": [
      "maison_serviette",
      "serviette"
    ],
    "eponge": [
      "maison_eponge",
      "eponge"
    ],
    "chiffon": [
      "maison_chiffon",
      "chiffon"
    ],
    "gobelet": [
      "maison_gobelet",
      "gobelet"
    ],
    "yaourt": [
      "maison_yaourt",
      "yaourt"
    ],
    "paquet_pates": [
      "maison_paquet_pates",
      "paquet_pates"
    ],
    "boite_oeufs": [
      "maison_boite_oeufs",
      "boite_oeufs"
    ],
    "panier_courses_vide": [
      "maison_panier_courses_vide",
      "panier_courses_vide"
    ],
    "panier_courses_plein": [
      "maison_panier_courses_plein",
      "panier_courses_plein"
    ],
    "chariot": [
      "maison_chariot",
      "chariot"
    ],
    "sac_courses": [
      "maison_sac_courses",
      "sac_courses"
    ],
    "caisse_enregistreuse": [
      "maison_caisse_enregistreuse",
      "caisse_enregistreuse"
    ],
    "tapis_caisse": [
      "maison_tapis_caisse",
      "tapis_caisse"
    ],
    "piece": [
      "maison_piece",
      "piece"
    ],
    "menu_courses": [
      "maison_menu_courses",
      "menu_courses"
    ],
    "decor_supermarche": [
      "maison_decor_supermarche",
      "decor_supermarche"
    ],
    "decor_rayon_primeur": [
      "maison_decor_rayon_primeur",
      "decor_rayon_primeur"
    ],
    "decor_caisse": [
      "maison_decor_caisse",
      "decor_caisse"
    ],
    "bebe_eveille": [
      "maison_bebe_eveille",
      "bebe_eveille"
    ],
    "bebe_souriant": [
      "maison_bebe_souriant",
      "bebe_souriant"
    ],
    "bebe_pleure": [
      "maison_bebe_pleure",
      "bebe_pleure"
    ],
    "bebe_endormi": [
      "maison_bebe_endormi",
      "bebe_endormi"
    ],
    "bebe_couche": [
      "maison_bebe_couche",
      "bebe_couche"
    ],
    "bebe_habille": [
      "maison_bebe_habille",
      "bebe_habille"
    ],
    "bebe_pyjama": [
      "maison_bebe_pyjama",
      "bebe_pyjama"
    ],
    "couche_propre": [
      "maison_couche_propre",
      "couche_propre"
    ],
    "couche_sale": [
      "maison_couche_sale",
      "couche_sale"
    ],
    "biberon": [
      "maison_biberon",
      "biberon"
    ],
    "bavoir": [
      "maison_bavoir",
      "bavoir"
    ],
    "tetine": [
      "maison_tetine",
      "tetine"
    ],
    "baignoire_bebe": [
      "maison_baignoire_bebe",
      "baignoire_bebe"
    ],
    "lit_bebe": [
      "maison_lit_bebe",
      "lit_bebe"
    ],
    "table_langer": [
      "maison_table_langer",
      "table_langer"
    ],
    "sac_langer": [
      "maison_sac_langer",
      "sac_langer"
    ],
    "arlo_debout": [
      "maison_arlo_debout",
      "arlo_debout"
    ],
    "arlo_assis": [
      "maison_arlo_assis",
      "arlo_assis"
    ],
    "arlo_couche": [
      "maison_arlo_couche",
      "arlo_couche"
    ],
    "arlo_endormi": [
      "maison_arlo_endormi",
      "arlo_endormi"
    ],
    "arlo_joyeux": [
      "maison_arlo_joyeux",
      "arlo_joyeux"
    ],
    "arlo_mouille": [
      "maison_arlo_mouille",
      "arlo_mouille"
    ],
    "gamelle_vide": [
      "maison_gamelle_vide",
      "gamelle_vide"
    ],
    "gamelle_pleine": [
      "maison_gamelle_pleine",
      "gamelle_pleine"
    ],
    "bol_eau": [
      "maison_bol_eau",
      "bol_eau"
    ],
    "shampoing_chien": [
      "maison_shampoing_chien",
      "shampoing_chien"
    ],
    "balle": [
      "maison_balle",
      "balle"
    ],
    "panier_chien": [
      "maison_panier_chien",
      "panier_chien"
    ],
    "laisse": [
      "maison_laisse",
      "laisse"
    ],
    "collier": [
      "maison_collier",
      "collier"
    ],
    "lavabo": [
      "maison_lavabo",
      "lavabo"
    ],
    "robinet": [
      "maison_robinet",
      "robinet"
    ],
    "savon": [
      "maison_savon",
      "savon"
    ],
    "mains_seches": [
      "maison_mains_seches",
      "mains_seches"
    ],
    "mains_mouillees": [
      "maison_mains_mouillees",
      "mains_mouillees"
    ],
    "mains_savonneuses": [
      "maison_mains_savonneuses",
      "mains_savonneuses"
    ],
    "mains_propres": [
      "maison_mains_propres",
      "mains_propres"
    ],
    "brosse_cheveux": [
      "maison_brosse_cheveux",
      "brosse_cheveux"
    ],
    "peigne": [
      "maison_peigne",
      "peigne"
    ],
    "mouchoir": [
      "maison_mouchoir",
      "mouchoir"
    ],
    "baignoire": [
      "maison_baignoire",
      "baignoire"
    ],
    "toilettes": [
      "maison_toilettes",
      "toilettes"
    ],
    "menu_bebe": [
      "maison_menu_bebe",
      "menu_bebe"
    ],
    "menu_arlo": [
      "maison_menu_arlo",
      "menu_arlo"
    ],
    "menu_hygiene": [
      "maison_menu_hygiene",
      "menu_hygiene"
    ],
    "decor_chambre_bebe": [
      "maison_decor_chambre_bebe",
      "decor_chambre_bebe"
    ],
    "decor_jardin": [
      "maison_decor_jardin",
      "decor_jardin"
    ],
    "decor_salle_bain": [
      "maison_decor_salle_bain",
      "decor_salle_bain"
    ],
    "panier_linge": [
      "maison_panier_linge",
      "panier_linge"
    ],
    "linge_sale": [
      "maison_linge_sale",
      "linge_sale"
    ],
    "linge_propre": [
      "maison_linge_propre",
      "linge_propre"
    ],
    "lave_linge_ouvert": [
      "maison_lave_linge_ouvert",
      "lave_linge_ouvert"
    ],
    "lave_linge_ferme": [
      "maison_lave_linge_ferme",
      "lave_linge_ferme"
    ],
    "etendoir_vide": [
      "maison_etendoir_vide",
      "etendoir_vide"
    ],
    "etendoir_rempli": [
      "maison_etendoir_rempli",
      "etendoir_rempli"
    ],
    "pince_linge": [
      "maison_pince_linge",
      "pince_linge"
    ],
    "vetement_plie": [
      "maison_vetement_plie",
      "vetement_plie"
    ],
    "vetement_deplie": [
      "maison_vetement_deplie",
      "vetement_deplie"
    ],
    "aspirateur": [
      "maison_aspirateur",
      "aspirateur"
    ],
    "pelle_menage": [
      "maison_pelle_menage",
      "pelle_menage"
    ],
    "table_sale": [
      "maison_table_sale",
      "table_sale"
    ],
    "coffre_jouets_rempli": [
      "maison_coffre_jouets_rempli",
      "coffre_jouets_rempli"
    ],
    "bibliotheque": [
      "maison_bibliotheque",
      "bibliotheque"
    ],
    "armoire": [
      "maison_armoire",
      "armoire"
    ],
    "tiroir": [
      "maison_tiroir",
      "tiroir"
    ],
    "lit_defait": [
      "maison_lit_defait",
      "lit_defait"
    ],
    "lit_fait": [
      "maison_lit_fait",
      "lit_fait"
    ],
    "couverture": [
      "maison_couverture",
      "couverture"
    ],
    "oreiller": [
      "maison_oreiller",
      "oreiller"
    ],
    "rideaux_ouverts": [
      "maison_rideaux_ouverts",
      "rideaux_ouverts"
    ],
    "rideaux_fermes": [
      "maison_rideaux_fermes",
      "rideaux_fermes"
    ],
    "fenetre": [
      "maison_fenetre",
      "fenetre"
    ],
    "reveil": [
      "maison_reveil",
      "reveil"
    ],
    "lampe_allumee": [
      "maison_lampe_allumee",
      "lampe_allumee"
    ],
    "lampe_eteinte": [
      "maison_lampe_eteinte",
      "lampe_eteinte"
    ],
    "boite_cereales": [
      "maison_boite_cereales",
      "boite_cereales"
    ],
    "bol_plein": [
      "maison_bol_plein",
      "bol_plein"
    ],
    "cartable_plein": [
      "maison_cartable_plein",
      "cartable_plein"
    ],
    "cahier": [
      "maison_cahier",
      "cahier"
    ],
    "porte_manteau": [
      "maison_porte_manteau",
      "porte_manteau"
    ],
    "menu_menage": [
      "maison_menu_menage",
      "menu_menage"
    ],
    "menu_rangement": [
      "maison_menu_rangement",
      "menu_rangement"
    ],
    "menu_routines": [
      "maison_menu_routines",
      "menu_routines"
    ],
    "decor_buanderie": [
      "maison_decor_buanderie",
      "decor_buanderie"
    ],
    "decor_salon": [
      "maison_decor_salon",
      "decor_salon"
    ],
    "decor_chambre_enfant": [
      "maison_decor_chambre_enfant",
      "decor_chambre_enfant"
    ],
    "decor_entree": [
      "maison_decor_entree",
      "decor_entree"
    ],
    "decor_terrasse": [
      "maison_decor_terrasse",
      "decor_terrasse"
    ],
    "four_ouvert": [
      "maison_four_ouvert",
      "four_ouvert"
    ],
    "frigo_ouvert": [
      "maison_frigo_ouvert",
      "frigo_ouvert"
    ],
    "billet_fictif": [
      "maison_billet_fictif",
      "billet_fictif"
    ],
    "carte_bancaire": [
      "maison_carte_bancaire",
      "carte_bancaire"
    ],
    "pot_fleurs": [
      "maison_pot_fleurs",
      "pot_fleurs"
    ],
    "terreau": [
      "maison_terreau",
      "terreau"
    ],
    "valise_ouverte": [
      "maison_valise_ouverte",
      "valise_ouverte"
    ],
    "valise_fermee": [
      "maison_valise_fermee",
      "valise_fermee"
    ],
    "gateau_anniversaire": [
      "maison_gateau_anniversaire",
      "gateau_anniversaire"
    ],
    "bougie": [
      "maison_bougie",
      "bougie"
    ],
    "sapin": [
      "maison_sapin",
      "sapin"
    ],
    "boule_noel": [
      "maison_boule_noel",
      "boule_noel"
    ],
    "guirlande_noel": [
      "maison_guirlande_noel",
      "guirlande_noel"
    ],
    "menu_jardin": [
      "maison_menu_jardin",
      "menu_jardin"
    ]
  },
  "ferme": {
    "a0": [
      "ferme_vache_adulte",
      "ferme_vache",
      "sprite0",
      "a0"
    ],
    "a1": [
      "ferme_taureau_adulte",
      "ferme_taureau",
      "sprite1",
      "a1"
    ],
    "a2": [
      "ferme_veau",
      "sprite2",
      "a2"
    ],
    "a3": [
      "ferme_cochon_adulte",
      "ferme_cochon",
      "sprite3",
      "a3",
      "ferme_verrat"
    ],
    "a4": [
      "ferme_sanglier_adulte",
      "ferme_sanglier",
      "sprite4",
      "a4"
    ],
    "a5": [
      "ferme_brebis",
      "sprite5",
      "a5"
    ],
    "a6": [
      "ferme_agneau",
      "sprite6",
      "a6"
    ],
    "a7": [
      "ferme_chevre_adulte",
      "ferme_chevre",
      "sprite7",
      "a7"
    ],
    "a8": [
      "ferme_chevreau",
      "sprite8",
      "a8"
    ],
    "a9": [
      "ferme_ane_adulte",
      "ferme_ane",
      "sprite9",
      "a9"
    ],
    "a10": [
      "ferme_cheval_adulte",
      "ferme_cheval",
      "sprite10",
      "a10",
      "ferme_etalon"
    ],
    "a11": [
      "ferme_poney",
      "sprite11",
      "a11"
    ],
    "a12": [
      "ferme_poule",
      "sprite12",
      "a12"
    ],
    "a13": [
      "ferme_coq",
      "sprite13",
      "a13"
    ],
    "a14": [
      "ferme_poussin",
      "sprite14",
      "a14"
    ],
    "a15": [
      "ferme_canard_adulte",
      "ferme_canard",
      "sprite15",
      "a15"
    ],
    "a16": [
      "ferme_caneton",
      "sprite16",
      "a16"
    ],
    "a17": [
      "ferme_oie_adulte",
      "ferme_oie",
      "sprite17",
      "a17"
    ],
    "a18": [
      "ferme_dinde",
      "sprite18",
      "a18"
    ],
    "a19": [
      "ferme_lapin_adulte",
      "ferme_lapin",
      "sprite19",
      "a19"
    ],
    "a20": [
      "ferme_chat_adulte",
      "ferme_chat",
      "sprite20",
      "a20"
    ],
    "a21": [
      "ferme_chien_adulte",
      "ferme_chien",
      "sprite21",
      "a21"
    ],
    "a22": [
      "ferme_dindonneau",
      "sprite22",
      "a22"
    ],
    "a23": [
      "ferme_chaton",
      "sprite23",
      "a23"
    ],
    "a24": [
      "ferme_chiot",
      "sprite24",
      "a24"
    ],
    "a25": [
      "ferme_poulain",
      "sprite25",
      "a25"
    ],
    "a26": [
      "ferme_anon",
      "sprite26",
      "a26"
    ],
    "a27": [
      "ferme_marcassin",
      "sprite27",
      "a27"
    ],
    "a28": [
      "ferme_porcelet",
      "sprite28",
      "a28"
    ],
    "a29": [
      "ferme_lapereau",
      "sprite29",
      "a29"
    ],
    "a30": [
      "ferme_oison",
      "sprite30",
      "a30"
    ],
    "food0": [
      "ferme_aliment_foin",
      "ferme_foin",
      "ferme_food0",
      "food0"
    ],
    "food1": [
      "ferme_aliment_herbe",
      "ferme_herbe",
      "ferme_food1",
      "food1"
    ],
    "food2": [
      "ferme_aliment_graines",
      "ferme_graines",
      "ferme_food2",
      "food2"
    ],
    "food3": [
      "ferme_aliment_mais",
      "ferme_mais",
      "ferme_food3",
      "food3"
    ],
    "food4": [
      "ferme_aliment_ble",
      "ferme_ble",
      "ferme_food4",
      "food4"
    ],
    "food5": [
      "ferme_aliment_carotte",
      "ferme_carotte",
      "ferme_food5",
      "food5"
    ],
    "food6": [
      "ferme_aliment_pomme",
      "ferme_pomme",
      "ferme_food6",
      "food6"
    ],
    "food7": [
      "ferme_aliment_lait",
      "ferme_lait",
      "ferme_food7",
      "food7",
      "ferme_bouteille_lait"
    ],
    "food8": [
      "ferme_aliment_poisson",
      "ferme_poisson",
      "ferme_food8",
      "food8"
    ],
    "food9": [
      "ferme_aliment_granules",
      "ferme_granules",
      "ferme_food9",
      "food9"
    ],
    "produce0": [
      "ferme_fruit_pomme",
      "ferme_pomme",
      "ferme_produce0",
      "produce0"
    ],
    "produce1": [
      "ferme_fruit_poire",
      "ferme_poire",
      "ferme_produce1",
      "produce1"
    ],
    "produce2": [
      "ferme_fruit_fraise",
      "ferme_fraise",
      "ferme_produce2",
      "produce2"
    ],
    "produce3": [
      "ferme_fruit_framboise",
      "ferme_framboise",
      "ferme_produce3",
      "produce3"
    ],
    "produce4": [
      "ferme_fruit_cerise",
      "ferme_cerise",
      "ferme_produce4",
      "produce4"
    ],
    "produce5": [
      "ferme_fruit_raisin",
      "ferme_raisin",
      "ferme_produce5",
      "produce5"
    ],
    "produce6": [
      "ferme_fruit_prune",
      "ferme_prune",
      "ferme_produce6",
      "produce6"
    ],
    "produce7": [
      "ferme_fruit_peche",
      "ferme_peche",
      "ferme_produce7",
      "produce7"
    ],
    "produce8": [
      "ferme_fruit_abricot",
      "ferme_abricot",
      "ferme_produce8",
      "produce8"
    ],
    "produce9": [
      "ferme_fruit_pasteque",
      "ferme_pasteque",
      "ferme_produce9",
      "produce9"
    ],
    "produce10": [
      "ferme_legume_carotte",
      "ferme_carotte",
      "ferme_produce10",
      "produce10"
    ],
    "produce11": [
      "ferme_legume_tomate",
      "ferme_tomate",
      "ferme_produce11",
      "produce11"
    ],
    "produce12": [
      "ferme_legume_salade",
      "ferme_salade",
      "ferme_produce12",
      "produce12"
    ],
    "produce13": [
      "ferme_legume_concombre",
      "ferme_concombre",
      "ferme_produce13",
      "produce13"
    ],
    "produce14": [
      "ferme_legume_courgette",
      "ferme_courgette",
      "ferme_produce14",
      "produce14"
    ],
    "produce15": [
      "ferme_legume_aubergine",
      "ferme_aubergine",
      "ferme_produce15",
      "produce15"
    ],
    "produce16": [
      "ferme_legume_poivron",
      "ferme_poivron",
      "ferme_produce16",
      "produce16"
    ],
    "produce17": [
      "ferme_legume_mais",
      "ferme_mais",
      "ferme_produce17",
      "produce17"
    ],
    "produce18": [
      "ferme_legume_potiron",
      "ferme_potiron",
      "ferme_produce18",
      "produce18"
    ],
    "produce19": [
      "ferme_legume_radis",
      "ferme_radis",
      "ferme_produce19",
      "produce19"
    ],
    "basket0": [
      "ferme_panier_fruits",
      "ferme_basket0",
      "basket0"
    ],
    "basket1": [
      "ferme_panier_legumes",
      "ferme_basket1",
      "basket1"
    ],
    "food10": [
      "ferme_aliment_eau",
      "ferme_eau",
      "ferme_abreuvoir",
      "food10"
    ],
    "outil_graines": [
      "ferme_outil_graines",
      "ferme_graines_a_planter",
      "ferme_sachet_graines",
      "ferme_graines",
      "ferme_graine"
    ],
    "outil_arrosoir": [
      "ferme_outil_arrosoir",
      "ferme_arrosoir"
    ],
    "outil_soleil": [
      "ferme_outil_soleil",
      "ferme_soleil",
      "commun_soleil"
    ],
    "outil_panier": [
      "ferme_outil_panier",
      "ferme_panier_recolte",
      "ferme_panier_legumes"
    ],
    "culture_carotte_terre": [
      "ferme_culture_carotte_terre",
      "ferme_carotte_terre",
      "ferme_terre"
    ],
    "culture_carotte_graine": [
      "ferme_culture_carotte_graine",
      "ferme_carotte_graine",
      "ferme_graine"
    ],
    "culture_carotte_pousse": [
      "ferme_culture_carotte_pousse",
      "ferme_carotte_pousse",
      "ferme_pousse"
    ],
    "culture_carotte_adulte": [
      "ferme_culture_carotte_adulte",
      "ferme_carotte_adulte"
    ],
    "culture_carotte_recolte": [
      "ferme_culture_carotte_recolte",
      "ferme_carotte_recolte"
    ],
    "culture_radis_terre": [
      "ferme_culture_radis_terre",
      "ferme_radis_terre",
      "ferme_terre"
    ],
    "culture_radis_graine": [
      "ferme_culture_radis_graine",
      "ferme_radis_graine",
      "ferme_graine"
    ],
    "culture_radis_pousse": [
      "ferme_culture_radis_pousse",
      "ferme_radis_pousse",
      "ferme_pousse"
    ],
    "culture_radis_adulte": [
      "ferme_culture_radis_adulte",
      "ferme_radis_adulte"
    ],
    "culture_radis_recolte": [
      "ferme_culture_radis_recolte",
      "ferme_radis_recolte"
    ],
    "culture_tomate_terre": [
      "ferme_culture_tomate_terre",
      "ferme_tomate_terre",
      "ferme_terre"
    ],
    "culture_tomate_graine": [
      "ferme_culture_tomate_graine",
      "ferme_tomate_graine",
      "ferme_graine"
    ],
    "culture_tomate_pousse": [
      "ferme_culture_tomate_pousse",
      "ferme_tomate_pousse",
      "ferme_tomate_croissance"
    ],
    "culture_tomate_adulte": [
      "ferme_culture_tomate_adulte",
      "ferme_tomate_adulte",
      "ferme_tomate_fruits"
    ],
    "culture_tomate_recolte": [
      "ferme_culture_tomate_recolte",
      "ferme_tomate_recolte",
      "ferme_tomate_recoltee"
    ],
    "culture_fraise_terre": [
      "ferme_culture_fraise_terre",
      "ferme_fraise_terre",
      "ferme_terre"
    ],
    "culture_fraise_graine": [
      "ferme_culture_fraise_graine",
      "ferme_fraise_graine",
      "ferme_graine"
    ],
    "culture_fraise_pousse": [
      "ferme_culture_fraise_pousse",
      "ferme_fraise_pousse",
      "ferme_fraisier_croissance"
    ],
    "culture_fraise_adulte": [
      "ferme_culture_fraise_adulte",
      "ferme_fraise_adulte",
      "ferme_fraisier_fruits"
    ],
    "culture_fraise_recolte": [
      "ferme_culture_fraise_recolte",
      "ferme_fraise_recolte",
      "ferme_fraisier_recolte"
    ],
    "culture_potiron_terre": [
      "ferme_culture_potiron_terre",
      "ferme_potiron_terre",
      "ferme_terre"
    ],
    "culture_potiron_graine": [
      "ferme_culture_potiron_graine",
      "ferme_potiron_graine",
      "ferme_graine"
    ],
    "culture_potiron_pousse": [
      "ferme_culture_potiron_pousse",
      "ferme_potiron_pousse",
      "ferme_pousse"
    ],
    "culture_potiron_adulte": [
      "ferme_culture_potiron_adulte",
      "ferme_potiron_adulte"
    ],
    "culture_potiron_recolte": [
      "ferme_culture_potiron_recolte",
      "ferme_potiron_recolte"
    ],
    "famille_cochons_male": [
      "ferme_famille_cochons_male",
      "ferme_verrat"
    ],
    "famille_cochons_female": [
      "ferme_famille_cochons_female",
      "ferme_truie"
    ],
    "famille_sangliers_male": [
      "ferme_famille_sangliers_male",
      "ferme_sanglier"
    ],
    "famille_sangliers_female": [
      "ferme_famille_sangliers_female",
      "ferme_laie"
    ],
    "famille_moutons_male": [
      "ferme_famille_moutons_male",
      "ferme_belier"
    ],
    "famille_chevres_male": [
      "ferme_famille_chevres_male",
      "ferme_bouc"
    ],
    "famille_anes_male": [
      "ferme_famille_anes_male",
      "ferme_ane_male",
      "ferme_ane"
    ],
    "famille_anes_female": [
      "ferme_famille_anes_female",
      "ferme_anesse"
    ],
    "famille_chevaux_male": [
      "ferme_famille_chevaux_male",
      "ferme_etalon"
    ],
    "famille_chevaux_female": [
      "ferme_famille_chevaux_female",
      "ferme_jument"
    ],
    "famille_canards_male": [
      "ferme_famille_canards_male",
      "ferme_canard_male",
      "ferme_canard"
    ],
    "famille_canards_female": [
      "ferme_famille_canards_female",
      "ferme_cane"
    ],
    "famille_oies_male": [
      "ferme_famille_oies_male",
      "ferme_jars"
    ],
    "famille_dindes_male": [
      "ferme_famille_dindes_male",
      "ferme_dindon"
    ],
    "famille_lapins_male": [
      "ferme_famille_lapins_male",
      "ferme_lapin_male",
      "ferme_lapin"
    ],
    "famille_lapins_female": [
      "ferme_famille_lapins_female",
      "ferme_lapine"
    ],
    "famille_chats_male": [
      "ferme_famille_chats_male",
      "ferme_chat_male",
      "ferme_chat"
    ],
    "famille_chats_female": [
      "ferme_famille_chats_female",
      "ferme_chatte"
    ],
    "famille_chiens_male": [
      "ferme_famille_chiens_male",
      "ferme_chien_male",
      "ferme_chien"
    ],
    "famille_chiens_female": [
      "ferme_famille_chiens_female",
      "ferme_chienne"
    ],
    "simulation_oeuf": [
      "ferme_simulation_oeuf",
      "ferme_oeuf"
    ],
    "simulation_seau_lait": [
      "ferme_simulation_seau_lait",
      "ferme_seau_lait"
    ],
    "simulation_brosse": [
      "ferme_simulation_brosse",
      "ferme_brosse"
    ],
    "simulation_pain": [
      "ferme_simulation_pain",
      "ferme_pain"
    ],
    "simulation_panier_oeufs": [
      "ferme_simulation_panier_oeufs",
      "ferme_panier_oeufs"
    ],
    "simulation_nid": [
      "ferme_simulation_nid",
      "ferme_nid"
    ],
    "simulation_nid_vide": [
      "ferme_simulation_nid_vide",
      "ferme_nid_vide",
      "ferme_nid"
    ],
    "simulation_mains_propres": [
      "ferme_simulation_mains_propres",
      "ferme_mains_propres"
    ],
    "simulation_seau_propre": [
      "ferme_simulation_seau_propre",
      "ferme_seau_propre",
      "ferme_seau_vide"
    ],
    "simulation_traite": [
      "ferme_simulation_traite",
      "ferme_traite",
      "ferme_vache_traite"
    ],
    "simulation_approche_cheval": [
      "ferme_simulation_approche_cheval",
      "ferme_approche_cheval",
      "ferme_cheval_repos"
    ],
    "simulation_foin": [
      "ferme_simulation_foin",
      "ferme_foin",
      "ferme_aliment_foin",
      "food0"
    ],
    "simulation_eau": [
      "ferme_simulation_eau",
      "ferme_eau",
      "ferme_aliment_eau",
      "food10"
    ],
    "simulation_ingredients_pain": [
      "ferme_simulation_ingredients_pain",
      "ferme_ingredients_pain"
    ],
    "simulation_pate_pain": [
      "ferme_simulation_pate_pain",
      "ferme_pate_pain"
    ],
    "simulation_levee_pain": [
      "ferme_simulation_levee_pain",
      "ferme_levee_pain"
    ],
    "simulation_four_pain": [
      "ferme_simulation_four_pain",
      "ferme_four_pain"
    ],
    "simulation_enclos": [
      "ferme_simulation_enclos",
      "ferme_enclos"
    ],
    "simulation_tracteur": [
      "ferme_simulation_tracteur",
      "ferme_tracteur"
    ],
    "simulation_poulailler": [
      "ferme_simulation_poulailler",
      "ferme_poulailler",
      "ferme_decor_poulailler"
    ],
    "simulation_etable": [
      "ferme_simulation_etable",
      "ferme_etable",
      "ferme_decor_etable"
    ],
    "simulation_ecurie": [
      "ferme_simulation_ecurie",
      "ferme_ecurie",
      "ferme_decor_ecurie"
    ],
    "simulation_bergerie": [
      "ferme_simulation_bergerie",
      "ferme_bergerie",
      "ferme_decor_bergerie"
    ],
    "simulation_porcherie": [
      "ferme_simulation_porcherie",
      "ferme_porcherie",
      "ferme_decor_porcherie"
    ],
    "simulation_clapier": [
      "ferme_simulation_clapier",
      "ferme_clapier"
    ],
    "simulation_cour": [
      "ferme_simulation_cour",
      "ferme_cour",
      "ferme_decor_cour"
    ],
    "simulation_champ": [
      "ferme_simulation_champ",
      "ferme_champ",
      "ferme_decor_champ"
    ],
    "simulation_verger": [
      "ferme_simulation_verger",
      "ferme_verger",
      "ferme_decor_verger"
    ],
    "simulation_grange": [
      "ferme_simulation_grange",
      "ferme_grange",
      "ferme_decor_grange"
    ],
    "simulation_cachette_foin": [
      "ferme_simulation_cachette_foin",
      "ferme_cachette_foin",
      "ferme_foin"
    ],
    "simulation_cachette_arbre": [
      "ferme_simulation_cachette_arbre",
      "ferme_cachette_arbre"
    ],
    "simulation_cachette_porte": [
      "ferme_simulation_cachette_porte",
      "ferme_cachette_porte"
    ],
    "simulation_cachette_haie": [
      "ferme_simulation_cachette_haie",
      "ferme_cachette_haie"
    ],
    "simulation_cachette_barriere": [
      "ferme_simulation_cachette_barriere",
      "ferme_cachette_barriere",
      "ferme_barriere_fermee"
    ],
    "simulation_cachette_buisson": [
      "ferme_simulation_cachette_buisson",
      "ferme_cachette_buisson"
    ],
    "simulation_lait": [
      "ferme_simulation_lait",
      "ferme_lait",
      "ferme_bouteille_lait"
    ],
    "simulation_laine": [
      "ferme_simulation_laine",
      "ferme_laine"
    ],
    "simulation_fromage": [
      "ferme_simulation_fromage",
      "ferme_fromage"
    ],
    "simulation_farine": [
      "ferme_simulation_farine",
      "ferme_farine",
      "ferme_sac_farine"
    ],
    "menu": [
      "ferme_menu",
      "ferme_decor_menu",
      "menu",
      "ferme_decor_ferme_principale"
    ],
    "decor_potager": [
      "ferme_decor_potager",
      "ferme_potager",
      "d2"
    ],
    "decor_poulailler": [
      "ferme_decor_poulailler"
    ],
    "decor_etable": [
      "ferme_decor_etable"
    ],
    "decor_ecurie": [
      "ferme_decor_ecurie"
    ],
    "decor_boulangerie": [
      "ferme_decor_boulangerie"
    ],
    "decor_cour": [
      "ferme_decor_cour"
    ],
    "decor_champ": [
      "ferme_decor_champ"
    ],
    "decor_verger": [
      "ferme_decor_verger"
    ],
    "decor_grange": [
      "ferme_decor_grange"
    ],
    "d0": [
      "ferme_decor_d0",
      "ferme_d0",
      "d0",
      "ferme_decor_prairie"
    ],
    "d1": [
      "ferme_decor_d1",
      "ferme_d1",
      "d1",
      "ferme_decor_cour"
    ],
    "d2": [
      "ferme_decor_d2",
      "ferme_d2",
      "d2",
      "ferme_decor_grange"
    ],
    "d3": [
      "ferme_decor_d3",
      "ferme_d3",
      "d3",
      "ferme_decor_prairie"
    ],
    "d4": [
      "ferme_decor_d4",
      "ferme_d4",
      "d4",
      "ferme_decor_champ"
    ],
    "d5": [
      "ferme_decor_d5",
      "ferme_d5",
      "d5",
      "ferme_decor_chevrerie"
    ],
    "d6": [
      "ferme_decor_d6",
      "ferme_d6",
      "d6",
      "ferme_decor_poulailler"
    ],
    "d7": [
      "ferme_decor_d7",
      "ferme_d7",
      "d7",
      "ferme_decor_ecurie"
    ],
    "d8": [
      "ferme_decor_d8",
      "ferme_d8",
      "d8",
      "ferme_decor_prairie"
    ],
    "d9": [
      "ferme_decor_d9",
      "ferme_d9",
      "d9",
      "ferme_decor_mare"
    ],
    "d10": [
      "ferme_decor_d10",
      "ferme_d10",
      "d10",
      "ferme_decor_cour"
    ],
    "d11": [
      "ferme_decor_d11",
      "ferme_d11",
      "d11",
      "ferme_decor_prairie"
    ],
    "d12": [
      "ferme_decor_d12",
      "ferme_d12",
      "d12",
      "ferme_decor_champ"
    ],
    "d13": [
      "ferme_decor_d13",
      "ferme_d13",
      "d13",
      "ferme_decor_mare"
    ]
  },
  "marin": {
    "a0": [
      "marin_poulpe_adulte",
      "marin_poulpe",
      "a0"
    ],
    "a1": [
      "marin_dauphin_adulte",
      "marin_dauphin",
      "a1"
    ],
    "a2": [
      "marin_requin_adulte",
      "marin_requin",
      "a2"
    ],
    "a3": [
      "marin_tortue_marine_adulte",
      "marin_tortue_marine",
      "a3"
    ],
    "a4": [
      "marin_poisson_clown_adulte",
      "marin_poisson_clown",
      "a4"
    ],
    "a5": [
      "marin_hippocampe_adulte",
      "marin_hippocampe",
      "a5"
    ],
    "a6": [
      "marin_etoile_de_mer_adulte",
      "marin_etoile_mer",
      "marin_etoile_de_mer",
      "a6"
    ],
    "a7": [
      "marin_meduse_adulte",
      "marin_meduse",
      "a7"
    ],
    "a8": [
      "marin_crabe_adulte",
      "marin_crabe",
      "a8"
    ],
    "a9": [
      "marin_raie_adulte",
      "marin_raie",
      "a9"
    ],
    "a10": [
      "marin_homard_adulte",
      "marin_homard",
      "a10"
    ],
    "a11": [
      "marin_crevette_adulte",
      "marin_crevette",
      "a11"
    ],
    "a12": [
      "marin_calmar_adulte",
      "marin_calmar",
      "a12"
    ],
    "a13": [
      "marin_seiche_adulte",
      "marin_seiche",
      "a13"
    ],
    "a14": [
      "marin_murene_adulte",
      "marin_murene",
      "a14"
    ],
    "a15": [
      "marin_baleine_adulte",
      "marin_baleine",
      "a15"
    ],
    "a16": [
      "marin_phoque_adulte",
      "marin_phoque",
      "a16"
    ],
    "a17": [
      "marin_manchot_adulte",
      "marin_manchot",
      "a17"
    ],
    "a18": [
      "marin_morse_adulte",
      "marin_morse",
      "a18"
    ],
    "a19": [
      "marin_narval_adulte",
      "marin_narval",
      "a19"
    ],
    "a20": [
      "marin_poisson_globe_adulte",
      "marin_poisson_globe",
      "a20"
    ],
    "a21": [
      "marin_marlin_adulte",
      "marin_marlin",
      "a21"
    ],
    "a22": [
      "marin_sardine_adulte",
      "marin_sardine",
      "a22"
    ],
    "a23": [
      "marin_oursin_adulte",
      "marin_oursin",
      "a23"
    ],
    "a24": [
      "marin_coquille_saint_jacques_adulte",
      "marin_coquille_saint_jacques",
      "a24"
    ],
    "habitat_rochers": [
      "marin_habitat_rochers",
      "habitat_rochers",
      "marin_decor_rochers"
    ],
    "habitat_sable": [
      "marin_habitat_sable",
      "habitat_sable",
      "marin_decor_sable"
    ],
    "habitat_herbier": [
      "marin_habitat_herbier",
      "habitat_herbier",
      "marin_decor_posidonie"
    ],
    "habitat_anemone": [
      "marin_habitat_anemone",
      "habitat_anemone"
    ],
    "habitat_pleine_eau": [
      "marin_habitat_pleine_eau",
      "habitat_pleine_eau",
      "marin_decor_haute_mer"
    ],
    "habitat_polaire": [
      "marin_habitat_polaire",
      "habitat_polaire",
      "marin_decor_banquise"
    ],
    "aliment_poissons": [
      "marin_aliment_poissons",
      "aliment_poissons",
      "marin_petit_poisson"
    ],
    "aliment_crustaces": [
      "marin_aliment_crustaces",
      "aliment_crustaces",
      "marin_krill"
    ],
    "aliment_algues": [
      "marin_aliment_algues",
      "aliment_algues",
      "marin_algue"
    ],
    "aliment_plancton": [
      "marin_aliment_plancton",
      "aliment_plancton",
      "marin_plancton"
    ],
    "aliment_coquillages": [
      "marin_aliment_coquillages",
      "aliment_coquillages",
      "marin_coquillage"
    ],
    "dorade": [
      "marin_dorade",
      "dorade"
    ],
    "sar": [
      "marin_sar",
      "sar"
    ],
    "rouget": [
      "marin_rouget",
      "rouget"
    ],
    "pageot": [
      "marin_pageot",
      "pageot"
    ],
    "pagre": [
      "marin_pagre",
      "pagre"
    ],
    "saupe": [
      "marin_saupe",
      "saupe"
    ],
    "langouste": [
      "marin_langouste",
      "langouste"
    ],
    "loup_mer": [
      "marin_loup_mer",
      "loup_mer",
      "marin_loup_de_mer",
      "loup_de_mer"
    ],
    "bebe_poulpe": [
      "marin_bebe_poulpe",
      "bebe_poulpe"
    ],
    "bebe_dauphin": [
      "marin_bebe_dauphin",
      "bebe_dauphin"
    ],
    "bebe_requin": [
      "marin_bebe_requin",
      "bebe_requin"
    ],
    "bebe_tortue": [
      "marin_bebe_tortue",
      "bebe_tortue"
    ],
    "bebe_poisson_clown": [
      "marin_bebe_poisson_clown",
      "bebe_poisson_clown"
    ],
    "bebe_hippocampe": [
      "marin_bebe_hippocampe",
      "bebe_hippocampe"
    ],
    "jeune_meduse": [
      "marin_jeune_meduse",
      "jeune_meduse"
    ],
    "jeune_crabe": [
      "marin_jeune_crabe",
      "jeune_crabe"
    ],
    "jeune_raie": [
      "marin_jeune_raie",
      "jeune_raie"
    ],
    "jeune_homard": [
      "marin_jeune_homard",
      "jeune_homard"
    ],
    "jeune_calmar": [
      "marin_jeune_calmar",
      "jeune_calmar"
    ],
    "baleineau": [
      "marin_baleineau",
      "baleineau"
    ],
    "bebe_phoque": [
      "marin_bebe_phoque",
      "bebe_phoque"
    ],
    "poussin_manchot": [
      "marin_poussin_manchot",
      "poussin_manchot"
    ],
    "bebe_morse": [
      "marin_bebe_morse",
      "bebe_morse"
    ],
    "decor_recif": [
      "marin_decor_recif",
      "decor_recif"
    ],
    "decor_sable": [
      "marin_decor_sable",
      "decor_sable"
    ],
    "decor_rochers": [
      "marin_decor_rochers",
      "decor_rochers"
    ],
    "decor_posidonie": [
      "marin_decor_posidonie",
      "decor_posidonie"
    ],
    "decor_grotte": [
      "marin_decor_grotte",
      "decor_grotte"
    ],
    "decor_surface": [
      "marin_decor_surface",
      "decor_surface"
    ],
    "decor_haute_mer": [
      "marin_decor_haute_mer",
      "decor_haute_mer"
    ],
    "decor_banquise": [
      "marin_decor_banquise",
      "decor_banquise"
    ],
    "decor_mediterranee": [
      "marin_decor_mediterranee",
      "decor_mediterranee"
    ],
    "decor_etang_thau": [
      "marin_decor_etang_thau",
      "decor_etang_thau"
    ],
    "decor_port_sete": [
      "marin_decor_port_sete",
      "decor_port_sete"
    ],
    "decor_plage": [
      "marin_decor_plage",
      "decor_plage"
    ],
    "decor_nurserie": [
      "marin_decor_nurserie",
      "decor_nurserie"
    ],
    "decor_fond_propre": [
      "marin_decor_fond_propre",
      "decor_fond_propre"
    ],
    "decor_fond_pollue": [
      "marin_decor_fond_pollue",
      "decor_fond_pollue"
    ],
    "bouteille_plastique": [
      "marin_bouteille_plastique",
      "bouteille_plastique"
    ],
    "sac_plastique": [
      "marin_sac_plastique",
      "sac_plastique"
    ],
    "canette": [
      "marin_canette",
      "canette"
    ],
    "bouteille_verre": [
      "marin_bouteille_verre",
      "bouteille_verre"
    ],
    "gobelet": [
      "marin_gobelet",
      "gobelet"
    ],
    "paille": [
      "marin_paille",
      "paille"
    ],
    "emballage": [
      "marin_emballage",
      "emballage"
    ],
    "conserve": [
      "marin_conserve",
      "conserve"
    ],
    "carton": [
      "marin_carton",
      "carton"
    ],
    "papier": [
      "marin_papier",
      "papier"
    ],
    "bouchon": [
      "marin_bouchon",
      "bouchon"
    ],
    "pneu": [
      "marin_pneu",
      "pneu"
    ],
    "filet_abandonne": [
      "marin_filet_abandonne",
      "filet_abandonne"
    ],
    "corde": [
      "marin_corde",
      "corde"
    ],
    "barquette": [
      "marin_barquette",
      "barquette"
    ],
    "bac_jaune": [
      "marin_bac_jaune",
      "bac_jaune"
    ],
    "bac_vert": [
      "marin_bac_vert",
      "bac_vert"
    ],
    "bac_gris": [
      "marin_bac_gris",
      "bac_gris"
    ],
    "corail": [
      "marin_corail",
      "corail"
    ],
    "galet": [
      "marin_galet",
      "galet"
    ],
    "posidonie": [
      "marin_posidonie",
      "posidonie"
    ],
    "bateau_peche": [
      "marin_bateau_peche",
      "bateau_peche"
    ],
    "gilet_sauvetage": [
      "marin_gilet_sauvetage",
      "gilet_sauvetage"
    ],
    "bottes": [
      "marin_bottes",
      "bottes"
    ],
    "casquette": [
      "marin_casquette",
      "casquette"
    ],
    "filet_range": [
      "marin_filet_range",
      "filet_range"
    ],
    "filet_deploye": [
      "marin_filet_deploye",
      "filet_deploye"
    ],
    "caisse_vide": [
      "marin_caisse_vide",
      "caisse_vide"
    ],
    "caisse_pleine": [
      "marin_caisse_pleine",
      "caisse_pleine"
    ],
    "glaciere": [
      "marin_glaciere",
      "glaciere"
    ],
    "panier_poisson": [
      "marin_panier_poisson",
      "panier_poisson"
    ],
    "table_preparation": [
      "marin_table_preparation",
      "table_preparation"
    ],
    "vehicule_livraison": [
      "marin_vehicule_livraison",
      "vehicule_livraison"
    ],
    "quai": [
      "marin_quai",
      "quai"
    ],
    "menu_peche_papa": [
      "marin_menu_peche_papa",
      "menu_peche_papa"
    ],
    "carnet_exploration": [
      "marin_carnet_exploration",
      "carnet_exploration"
    ],
    "appareil_photo_etanche": [
      "marin_appareil_photo_etanche",
      "appareil_photo_etanche"
    ],
    "menu_decouverte": [
      "marin_menu_decouverte",
      "menu_decouverte"
    ],
    "menu_habitats": [
      "marin_menu_habitats",
      "menu_habitats"
    ],
    "menu_alimentation": [
      "marin_menu_alimentation",
      "menu_alimentation"
    ],
    "menu_bebes": [
      "marin_menu_bebes",
      "menu_bebes"
    ],
    "menu_protection": [
      "marin_menu_protection",
      "menu_protection"
    ],
    "menu_exploration": [
      "marin_menu_exploration",
      "menu_exploration"
    ],
    "menu_comptage": [
      "marin_menu_comptage",
      "menu_comptage"
    ],
    "petit_poisson": [
      "marin_petit_poisson",
      "petit_poisson"
    ],
    "moule": [
      "marin_moule",
      "moule"
    ],
    "palourde": [
      "marin_palourde",
      "palourde"
    ],
    "algue": [
      "marin_algue",
      "algue"
    ],
    "krill": [
      "marin_krill",
      "krill"
    ],
    "plancton": [
      "marin_plancton",
      "plancton"
    ],
    "coquillage": [
      "marin_coquillage",
      "coquillage"
    ],
    "masque": [
      "marin_masque",
      "masque"
    ],
    "palmes": [
      "marin_palmes",
      "palmes"
    ],
    "bouteille_plongee": [
      "marin_bouteille_plongee",
      "bouteille_plongee"
    ],
    "epuisette": [
      "marin_epuisette",
      "epuisette"
    ],
    "poisson_raye": [
      "marin_poisson_raye",
      "poisson_raye"
    ],
    "poisson_rond": [
      "marin_poisson_rond",
      "poisson_rond"
    ],
    "poisson_long": [
      "marin_poisson_long",
      "poisson_long"
    ],
    "perle": [
      "marin_perle",
      "perle"
    ],
    "poulpe_propulsion": [
      "marin_poulpe_propulsion",
      "poulpe_propulsion"
    ],
    "coquillage_ouvert": [
      "marin_coquillage_ouvert",
      "coquillage_ouvert"
    ],
    "meduse_contractee": [
      "marin_meduse_contractee",
      "meduse_contractee"
    ]
  }
};
for(const name of ["decouverte","alimentation","potager","familles","comptage","cris"])aliases.ferme['menu_'+name]=['ferme_menu_'+name];
const schoolWords={"ane":"ferme_ane","banane":"ferme_banane","chat":"ferme_chat","dauphin":"marin_dauphin","etoile_mer":"marin_etoile_mer","fraise":"ferme_fraise","graine":"ferme_graine","hippocampe":"marin_hippocampe","igloo":"ecole_igloo","jument":"ferme_jument","koala":"ecole_koala","lapin":"ferme_lapin","mais":"ferme_mais","nid":"ferme_nid","orange":"ferme_orange","pomme":"ferme_pomme","quilles":"parc_quilles","raisin":"ferme_raisin","salade":"ferme_salade","tomate":"ferme_tomate","ukulele":"ecole_ukulele","vache":"ferme_vache","wagon":"ecole_wagon","xylophone":"musique_xylophone","yak":"ecole_yak","zebre":"ecole_zebre"};
const schoolColors={rouge:'#ef4444',bleu:'#287de0',jaune:'#f9ca24',vert:'#32aa65',orange:'#f28b29',violet:'#9360ce',rose:'#ec4899',marron:'#865537',noir:'#202124',blanc:'#ffffff'};
const alphabetPack=[["Âne","ferme_ane"],["Banane","ferme_banane"],["Chat","ferme_chat"],["Dauphin","marin_dauphin"],["Étoile de mer","marin_etoile_mer"],["Fraise","ferme_fraise"],["Graine","ferme_graine"],["Hippocampe","marin_hippocampe"],["Igloo","ecole_igloo"],["Jument","ferme_jument"],["Koala","ecole_koala"],["Lapin","ferme_lapin"],["Maïs","ferme_mais"],["Nid","ferme_nid"],["Orange","ferme_orange"],["Pomme","ferme_pomme"],["Quilles","parc_quilles"],["Raisin","ferme_raisin"],["Salade","ferme_salade"],["Tomate","ferme_tomate"],["Ukulélé","ecole_ukulele"],["Vache","ferme_vache"],["Wagon","ecole_wagon"],["Xylophone","musique_xylophone"],["Yak","ecole_yak"],["Zèbre","ecole_zebre"]];
function schoolExtra(slot){
 if(/^mot_[a-z]$/.test(slot))return [alphabetPack[slot.charCodeAt(4)-97][1]];
 const colored=/^(forme_[a-z]+|ballon)_([a-z]+)$/.exec(slot);
 if(colored&&Object.hasOwn(schoolColors,colored[2]))return ['ecole_'+colored[1]];
 const key=slot.replace(/^(?:alphabet|imagier|langage|logique|emotion|solide|temps_saison|temps_meteo)_/,'');
 if(key===slot)return [];
 const name=({cartable:'cartable_vide',maison:'maison_miniature',quille:'quilles'})[key]||key;
 return ['ecole_'+name,...(Object.hasOwn(schoolWords,name)&&schoolWords[name]!=='ecole_'+name?[schoolWords[name]]:[])]
}
async function resolveArt(pack,slot,ids){
 const hit=await G.GraphicLibrary.resolveSlot(pack,slot,ids);
 if(!hit||!hit.blob.type.startsWith('image/'))return null;
 let blob=hit.blob;
 if(pack==='ecole'&&!hit.manual&&/^((?:forme_[a-z]+)|ballon)_([a-z]+)$/.test(slot)){
  const color=schoolColors[slot.split('_').pop()];
  if(color&&hit.id==='ecole_'+slot.slice(0,slot.lastIndexOf('_'))){
   if(blob.type!=='image/svg+xml')return null;
   const xml=await blob.text();
   if(!xml.includes('currentColor'))return null;
   const doc=new DOMParser().parseFromString(xml,'image/svg+xml');
   doc.documentElement.setAttribute('color',color);
   blob=new Blob([new XMLSerializer().serializeToString(doc)],{type:'image/svg+xml'})
  }
 }
 return {id:hit.id,url:URL.createObjectURL(blob),type:blob.type}
}
// Exact names from the tablet's failed import report; no fuzzy semantic matching.
const coloringSlots=Object.freeze(["coloriage_arbre","coloriage_astronaute","coloriage_ballon","coloriage_banane","coloriage_bateau","coloriage_bonhomme_neige","coloriage_bougies","coloriage_boulier","coloriage_brocoli","coloriage_cadeau","coloriage_carotte","coloriage_cartable","coloriage_chapeau_fete","coloriage_chat","coloriage_chien","coloriage_citrouille","coloriage_clown","coloriage_coq","coloriage_crayon","coloriage_dauphin","coloriage_escargot","coloriage_fauteuil","coloriage_fee","coloriage_fraise","coloriage_gateau","coloriage_guirlande","coloriage_hamster","coloriage_lampe","coloriage_lapin","coloriage_lit","coloriage_livre","coloriage_lutin","coloriage_maison","coloriage_marguerite","coloriage_montagne","coloriage_mouton","coloriage_ourson","coloriage_papillon","coloriage_parasol","coloriage_perruche","coloriage_plage","coloriage_poire","coloriage_poisson","coloriage_pomme","coloriage_poulpe","coloriage_poupee","coloriage_renne","coloriage_rose","coloriage_sapin","coloriage_soleil","coloriage_tomate","coloriage_tortue","coloriage_toupie","coloriage_tournesol","coloriage_tracteur","coloriage_train","coloriage_tulipe","coloriage_vache","coloriage_valise","coloriage_voiture"]);
const atelierShared={poisson:'marin_poisson_clown',requin:'marin_requin',poulpe:'marin_poulpe',dauphin:'marin_dauphin',tortue:'marin_tortue',baleine:'marin_baleine',chien:'ferme_chien',chat:'ferme_chat',lapin:'ferme_lapin',vache:'ferme_vache',cheval:'ferme_cheval',poussin:'ferme_poussin',pomme:'ferme_pomme',fraise:'ferme_fraise'};
const additionalSlots={"musique":["decor_salle_musique","decor_comptines","menu_comptines","menu_instruments","notes","clown_entier","accordeon","batterie","cloches","cymbales","flute","guitare","harpe","maracas","piano","saxophone","tambour","tambourin","triangle","trompette","violon","xylophone"],"histoires":["menu_petit_requin","menu_promenade","menu_chien_aventurier","menu_peche_famille","menu_chateau_magique","menu_chiots_sauveteurs"],"parc":["menu_puzzles","menu_memory","menu_bulles","menu_le_meme","menu_suites_logiques","memory_poulpe","memory_dauphin","memory_requin"],"commun":["menu_atelier","menu_marin","menu_ferme","menu_ecole","menu_musique","menu_maison","menu_histoires","menu_parc"],"parents":["icone_application","icone_packs","icone_comptines","icone_controle_parental","icone_personnalisation","icone_bibliotheque"],"saison":[]};
const additionalShared={"histoires":{"menu_petit_requin":["marin_requin"],"menu_chien_aventurier":["ferme_chien"],"menu_peche_famille":[]},"parc":{"memory_poulpe":["marin_poulpe"],"memory_dauphin":["marin_dauphin"],"memory_requin":["marin_requin"]}};
const explicitSharedAliases={
 ferme_chat:['ferme','a20'],ferme_chien:['ferme','a21'],ferme_lapin:['ferme','a19'],
 ferme_pomme:['ferme','produce0'],ferme_poire:['ferme','produce1'],ferme_carotte:['ferme','produce10'],
 ferme_arrosoir:['ferme','outil_arrosoir'],ferme_pain:['ferme','simulation_pain'],ferme_fromage:['ferme','simulation_fromage'],
 marin_poulpe:['marin','a0'],marin_dauphin:['marin','a1'],marin_requin:['marin','a2']
};
// Exact references reviewed against the tablet's beta.7 diagnostic. No approximate name matching.
const tabletLocal={"ferme":{"culture_carotte_recolte":"ferme_carotte","culture_radis_recolte":"ferme_radis","simulation_enclos":"ferme_barriere_fermee"},"ecole":{"balance_masse":"ecole_jeton","langage_trois":"ecole_chiffre_3","temps_routine_dents":"ecole_brosse_dents","objet_solide_pave":"ecole_boite_fermee","temps_parcours_personnage":"ecole_ourson"},"atelier":{"gommette_papillon":"atelier_papillon"},"histoires":{"menu_promenade":"histoires_decor_foret"},"parc":{"menu_le_meme":"parc_menu_observation"}};
const tabletShared={"ferme":{"food8":"marin_petit_poisson","outil_soleil":"ecole_soleil","simulation_mains_propres":"maison_mains_propres","simulation_four_pain":"maison_four_ferme","simulation_cachette_arbre":"ecole_arbre","simulation_cachette_buisson":"parc_buisson"},"ecole":{"objet_solide_sphere":"maison_balle","objet_solide_cylindre":"marin_conserve","logique_papier":"atelier_papier_colore","logique_train":"parc_train","logique_chien":"ferme_chien","logique_chapeau":"saison_chapeau_soleil","logique_livre":"histoires_livre_ouvert","alphabet_escargot":"atelier_coloriage_escargot","alphabet_mouton":"ferme_brebis","alphabet_nuage":"commun_nuage","alphabet_tortue":"marin_tortue_marine","alphabet_velo":"histoires_velo","alphabet_yaourt":"maison_yaourt","langage_chapeau":"saison_chapeau_soleil","langage_chocolat":"maison_chocolat","langage_chien":"ferme_chien","langage_bateau":"marin_bateau_peche","langage_mouton":"ferme_brebis","langage_lune":"histoires_lune","langage_livre":"histoires_livre_ouvert","langage_tortue":"marin_tortue_marine","langage_velo":"histoires_velo","langage_gateau":"maison_gateau_anniversaire","langage_cadeau":"commun_cadeau_ferme","langage_escargot":"atelier_coloriage_escargot","imagier_chien":"ferme_chien","imagier_tortue":"marin_tortue_marine","imagier_mouton":"ferme_brebis","imagier_lit":"maison_lit_fait","imagier_lampe":"maison_lampe_allumee","imagier_livre":"histoires_livre_ouvert","imagier_ciseaux":"atelier_ciseaux_enfant","imagier_pinceau":"atelier_pinceau","imagier_chapeau":"saison_chapeau_soleil","imagier_pantalon":"histoires_pantalon","imagier_train":"parc_train","imagier_velo":"histoires_velo","imagier_bateau":"marin_bateau_peche","phrase_chat_dort_1":"ferme_chat","phrase_chat_dort_2":"ferme_chat_endormi","phrase_chien_court_1":"ferme_chien","phrase_lapin_carotte_1":"ferme_lapin","phrase_lapin_carotte_3":"ferme_carotte","phrase_enfant_livre_3":"histoires_livre_ouvert","phrase_oiseau_chante_2":"musique_notes","phrase_enfant_plante_2":"ferme_arrosoir","temps_meteo_nuages":"commun_nuage","temps_routine_reveil":"maison_reveil","temps_routine_petit_dejeuner":"maison_boite_cereales","temps_routine_diner":"maison_assiette","temps_routine_histoire":"histoires_livre_ouvert","temps_routine_coucher":"histoires_lune","temps_routine_habillage":"histoires_tenue_jour","phrase_enfant_livre_1":"histoires_giulia","phrase_enfant_plante_1":"histoires_giulia","phrase_enfant_plante_3":"ferme_pousse","logique_plante":"ferme_pousse"},"atelier":{"gommette_soleil":"ecole_soleil","gommette_etoile":"commun_etoile_doree","gommette_coeur":"commun_coeur","gommette_fleur":"ecole_fleur","gommette_arc_en_ciel":"commun_arc_en_ciel","gommette_poisson":"marin_petit_poisson","gommette_tortue":"marin_tortue_marine","gommette_cheval":"ferme_etalon","gommette_voiture":"ecole_voiture","gommette_velo":"histoires_velo","gommette_bateau":"marin_bateau_peche","gommette_ballon":"commun_ballon"},"histoires":{"menu_chiots_sauveteurs":"ferme_chiot"},"parc":{"menu_bulles":"commun_bulle","menu_suites_logiques":"ecole_menu_suites"}};
const tabletNewSlots={"atelier":["menu_dessin","menu_gommettes","menu_coloriages","menu_graphisme","menu_galerie","decor_galerie","decor_peinture","menu_loisirs","decor_loisirs","mosaique","papier_colore","feuille_verte","plume","papillon","coccinelle","bouton","paillettes","colle","ciseaux_enfant","feuille","maison_nue","perle_fil","fil","bracelet","collier","carte_vierge","tampon","personnage_base","carnet","gomme","palette","pinceau","craie","feutre","tube_peinture","ligne","vague","spirale","boucle","chemin","points_relier"],"commun":["decor_menu_principal","ballon"],"saison":["decor_printemps","arbre_fleuri","jonquille","tulipe","decor_ete","glace","chapeau_soleil","lunettes_soleil","parasol","pelle_plage","decor_automne","arbre_automnal","champignon","feuille_jaune","feuille_rouge","marron","bonhomme_neige","gants","luge","skis","decor_anniversaire","chapeau_fete","guirlande_fete","chaussette_noel","pere_noel","renne","bateau_aviron","rames","sac_voyage"],"ecole":["menu_alphabet","menu_temps","menu_espace","menu_langage","menu_emotions","menu_graphisme","calendrier","balance","decor_jeux","decor_motricite"],"histoires":["menu_interactives","menu_animaux","menu_aventures","menu_famille","menu_soir","menu_favoris","decor_bibliotheque_magique","coffre_histoires","marque_page","couverture_aventure","decor_foret","giulia_marche","arthur","giulia","arthur_assis","giulia_joyeuse","arthur_bras_leves","couverture_emotions","giulia_surprise","giulia_triste","couverture_ferme","couverture_grands_parents","decor_grands_parents","livre_ouvert","giulia_assise","giulia_bras_leves","couverture_montagne","decor_montagne","bonnet","echarpe","couverture_neige","decor_neige","tenue_hiver","couverture_noel","decor_noel","giulia_endormie","couverture_paniers_maman","maman_manon","couverture_partage","livre_ferme","couverture_peur_noir","pyjama","lune","veilleuse","etoiles","couverture_rentree","tenue_jour","couverture_velo","velo","casque_velo","decor_bateau","papa_enzo","mamie_cilou","mamie_nathalie","maminette","nanou","papinou","papou","tenue_plage","tenue_pluie","pantalon"],"parc":["menu_observation","menu_motricite","menu_construction","decor_jardin_magique","decor_motricite","decor_construction","blocs","tour","pyramide","bateau_jouet","cerceau","jumelles","loupe","moulin_vent","panier_basket","quilles","train","bras_leves","accroupi","etirement","toucher_pieds","un_pied","marche_animale","sauter","danser","decor_puzzles","decor_principal","decor_aire_jeux","decor_prairie","decor_fete_foraine","dos_carte","boite_cartes","menu_labyrinthes","depart","arrivee","rocher","buisson","menu_manipulation","cadre_carte","panneau_direction","cachette"],"musique":["menu_rythmes","menu_danse","decor_scene","metronome","baguettes","decor_danse","clown_bras_leves","clown_bras_ecartes","clown_danse","menu_orchestre","pupitre","rideau","projecteur","microphone","enceinte","casque","menu_calme","decor_jardin","chapeau_clown","chaussures_clown","nez_rouge","visage_souriant"]};
const tabletGenerated=new Set(["solide_sphere","solide_cylindre","solide_cone","solide_pave","solide_pyramide"]);
function tabletCandidate(table,pack,slot){return Object.hasOwn(table,pack)&&Object.hasOwn(table[pack],slot)?[table[pack][slot]]:[]}
// Keep the historical alias registry and its documentation aligned.
for(const [slot,id] of Object.entries(tabletLocal.ferme))aliases.ferme[slot]=[...new Set([...aliases.ferme[slot],id])];
function sharedCandidates(pack,slot,ids){
 const result=[...sharedCandidatesBase(pack,slot,ids),...tabletCandidate(tabletShared,pack,slot)],out=[];
 for(const id of result){
  out.push(id);
  const x=explicitSharedAliases[id];
  if(x)out.push(...(aliases[x[0]]?.[x[1]]||[]).filter(v=>v.startsWith(x[0]+'_')));
 }
 return [...new Set(out)];
}
function sharedCandidatesBase(pack,slot,ids){
 if(Object.hasOwn(additionalShared,pack)&&Object.hasOwn(additionalShared[pack],slot))return additionalShared[pack][slot];
 if(pack==='ecole'){
  const season=/^temps_saison_(printemps|ete|automne|hiver)$/.exec(slot);
  const exact={imagier_poire:'ferme_poire',logique_poire:'ferme_poire',imagier_carotte:'ferme_carotte',imagier_pain:'ferme_pain',imagier_fromage:'ferme_fromage',logique_arrosoir:'ferme_arrosoir',imagier_serviette:'maison_serviette'};
  return [...new Set([...ids.filter(id=>/^(ferme|marin|musique|parc)_/.test(id)),...(Object.hasOwn(exact,slot)?[exact[slot]]:[]),...(season?['saison_'+season[1],'saison_decor_'+season[1]]:[])])];
 }
 if(pack==='atelier'&&slot.startsWith('gommette_')){
  const name=slot.slice(9);
  // Fish is deliberately not substituted by a specific species.
  return name!=='poisson'&&Object.hasOwn(atelierShared,name)?[atelierShared[name]]:[];
 }
 return [];
}
function dynamicFallback(pack,slot){
 return pack==='ecole'&&(tabletGenerated.has(slot)||/^lettre_[a-z]_(majuscule|minuscule)$/.test(slot)||/^chiffre_(?:[0-9]|1[0-9]|20)$/.test(slot)||slot==='ballon'||/^(?:forme_(?:rond|carre|triangle|rectangle|etoile|ovale|losange|coeur)|ballon)_(?:rouge|bleu|jaune|vert|orange|violet|rose|marron|noir|blanc)$/.test(slot));
}
const originalPackAliases={"histoires":{"menu_petit_requin":["histoires_couverture_fonds_marins"],"menu_chien_aventurier":["histoires_couverture_foret_arlo"],"menu_peche_famille":["histoires_couverture_peche_papa"]},"parents":{"icone_application":["parents_mise_a_jour"],"icone_packs":["parents_archive_zip"],"icone_comptines":["parents_enregistrement"],"icone_controle_parental":["parents_bouclier"],"icone_personnalisation":["parents_avatar_fille"],"icone_bibliotheque":["parents_bibliotheque_graphique"]}};
function candidates(pack,id){
 const exact=Object.hasOwn(originalPackAliases,pack)&&Object.hasOwn(originalPackAliases[pack],id)?originalPackAliases[pack][id]:[];
 if(!/^[a-z0-9_]+$/.test(id))return [];
 if(pack==='ecole')return [...new Set(['ecole_'+id,id,...({"logique_brosse":["ecole_brosse_dents"],"logique_dentifrice":["ecole_dentifrice"],"imagier_chaussure":["ecole_chaussure"],"imagier_chaussette":["ecole_chaussette"],"logique_cuillere":["ecole_cuillere"],"imagier_cuillere":["ecole_cuillere"],"logique_bol":["ecole_bol_vide"],"imagier_bol":["ecole_bol_vide"]}[id]||[]),...schoolExtra(id),...tabletCandidate(tabletLocal,pack,id)])];
 if(pack==='atelier'&&id==='decor_atelier')return ['atelier_decor_atelier','atelier_decor_dessin','decor_atelier'];
 return [...new Set([...(aliases[pack]?.[id]||[pack+'_'+id,...exact,id]),...tabletCandidate(tabletLocal,pack,id)])];
}
const auditExtraSlots={"ferme":["avoine","croquettes","mangeoire","abreuvoir","vache_tete_baissee","citron","melon","citrouille","pomme_de_terre","brocoli","chou_fleur","petit_pois","tomate_fleurie","fraisier_fleuri","panier_vide","trou_terre","pelle","rateau","brouette","fourche","balai","paille","barriere_ouverte","remorque","lapin_endormi","chat_endormi","poule_couve","oeuf_fissure","oeuf_ouvert","poussin_eclosion","cheval_boueux","menu_oeufs","menu_soins","menu_travaux"],"ecole":["corps_face","corps_dos","visage","main","pied","degout","fatigue","fierte","timidite","partage_jouet","tour_de_role","matin","midi","soir","horloge","parapluie","boulier","boite_ouverte","tableau","poupee","table","bureau","etagere","casiers","coffre_jouets_ouvert","coffre_jouets_ferme","chevalet","ardoise","boite_rangement","pont","tunnel","escalier","decor_cour"],"commun":["etoile_grise","etoile_brillante","medaille","trophee","couronne","ruban","diplome","cadeau_ouvert","coffre_ferme","coffre_ouvert","etincelles","confettis","drapeau","panneau_bois","cadre_photo","menu_parents"],"parents":["avatar_fille","avatar_garcon","avatar_adulte","cadre_avatar","profil_plus"],"histoires":["coussin"],"parc":["menu_danse"],"maison":["coffre_jouets_vide"]};
function knownGroups(pack){return {...knownGroupsBase(pack),...Object.fromEntries((auditExtraSlots[pack]||[]).map(id=>[id,candidates(pack,id)]))}}
function knownGroupsBase(pack){
 if(pack==='ecole'){
  const colors=['rouge','bleu','jaune','vert','orange','violet','rose','marron','noir','blanc'],shapes=['rond','carre','triangle','rectangle','etoile','ovale','losange','coeur'],keys=[...shapes.flatMap(s=>colors.map(c=>'forme_'+s+'_'+c)),...colors.map(c=>'ballon_'+c),'ballon',...["solide_cube","objet_solide_cube","solide_sphere","objet_solide_sphere","solide_cylindre","objet_solide_cylindre","solide_cone","objet_solide_cone","solide_pave","objet_solide_pave","solide_pyramide"],...Array.from({length:21},(_,i)=>"chiffre_"+i),"balance_masse",...["logique_dentifrice","logique_brosse","logique_crayon","logique_papier","logique_chaussure","logique_chaussette","logique_cle","logique_serrure","logique_arrosoir","logique_plante","logique_cuillere","logique_bol","logique_pomme","logique_poire","logique_banane","logique_voiture","logique_bus","logique_train","logique_chat","logique_chien","logique_lapin","logique_chapeau","logique_manteau","logique_livre"],...["lettre_a_majuscule","lettre_a_minuscule","lettre_b_majuscule","lettre_b_minuscule","lettre_c_majuscule","lettre_c_minuscule","lettre_d_majuscule","lettre_d_minuscule","lettre_e_majuscule","lettre_e_minuscule","lettre_f_majuscule","lettre_f_minuscule","lettre_g_majuscule","lettre_g_minuscule","lettre_h_majuscule","lettre_h_minuscule","lettre_i_majuscule","lettre_i_minuscule","lettre_j_majuscule","lettre_j_minuscule","lettre_k_majuscule","lettre_k_minuscule","lettre_l_majuscule","lettre_l_minuscule","lettre_m_majuscule","lettre_m_minuscule","lettre_n_majuscule","lettre_n_minuscule","lettre_o_majuscule","lettre_o_minuscule","lettre_p_majuscule","lettre_p_minuscule","lettre_q_majuscule","lettre_q_minuscule","lettre_r_majuscule","lettre_r_minuscule","lettre_s_majuscule","lettre_s_minuscule","lettre_t_majuscule","lettre_t_minuscule","lettre_u_majuscule","lettre_u_minuscule","lettre_v_majuscule","lettre_v_minuscule","lettre_w_majuscule","lettre_w_minuscule","lettre_x_majuscule","lettre_x_minuscule","lettre_y_majuscule","lettre_y_minuscule","lettre_z_majuscule","lettre_z_minuscule","alphabet_abricot","alphabet_ballon","alphabet_chat","alphabet_dauphin","alphabet_escargot","alphabet_fleur","alphabet_gare","alphabet_hibou","alphabet_image","alphabet_jupe","alphabet_kiwi","alphabet_lapin","alphabet_mouton","alphabet_nuage","alphabet_orange","alphabet_pomme","alphabet_quille","alphabet_robot","alphabet_soleil","alphabet_tortue","alphabet_usine","alphabet_velo","alphabet_wagon","alphabet_xylophone","alphabet_yaourt","alphabet_zebre"],...["langage_chat","langage_chapeau","langage_chocolat","langage_chien","langage_bateau","langage_ballon","langage_banane","langage_moto","langage_mouton","langage_maison","langage_lapin","langage_lune","langage_livre","langage_tortue","langage_tapis","langage_tomate","langage_souris","langage_soleil","langage_salade","langage_rat","langage_bras","langage_pluie","langage_nuit","langage_roi","langage_trois","langage_velo","langage_gateau","langage_cadeau","langage_panda","langage_koala","langage_elephant","langage_escargot","langage_ananas","langage_abricot"],...["imagier_chat","imagier_chien","imagier_lapin","imagier_tortue","imagier_dauphin","imagier_mouton","imagier_pomme","imagier_poire","imagier_banane","imagier_pain","imagier_carotte","imagier_fromage","imagier_lit","imagier_chaise","imagier_lampe","imagier_bol","imagier_cuillere","imagier_serviette","imagier_crayon","imagier_livre","imagier_ciseaux","imagier_cartable","imagier_regle","imagier_pinceau","imagier_chaussure","imagier_chaussette","imagier_manteau","imagier_chapeau","imagier_jupe","imagier_pantalon","imagier_bus","imagier_train","imagier_voiture","imagier_velo","imagier_bateau","imagier_avion","emotion_joie","emotion_tristesse","emotion_colere","emotion_peur","emotion_surprise","emotion_calme","phrase_chat_dort_1","phrase_chat_dort_2","phrase_chien_court_1","phrase_chien_court_2","phrase_lapin_carotte_1","phrase_lapin_carotte_2","phrase_lapin_carotte_3","phrase_enfant_livre_1","phrase_enfant_livre_2","phrase_enfant_livre_3","phrase_oiseau_chante_1","phrase_oiseau_chante_2","phrase_enfant_plante_1","phrase_enfant_plante_2","phrase_enfant_plante_3"],...["temps_saison_printemps","temps_saison_ete","temps_saison_automne","temps_saison_hiver","temps_meteo_soleil","temps_meteo_nuages","temps_meteo_pluie","temps_meteo_vent","temps_meteo_neige","temps_meteo_orage","temps_routine_reveil","temps_routine_petit_dejeuner","temps_routine_habillage","temps_routine_depart","temps_routine_diner","temps_routine_dents","temps_routine_histoire","temps_routine_coucher"],"temps_parcours_personnage"];
  keys.push(...["decor_classe","decor_couleurs","decor_formes","decor_chiffres","decor_lecture","decor_graphisme","decor_emotions","decor_bibliotheque","menu_couleurs","menu_formes","menu_chiffres","menu_grandeurs","menu_associations","menu_intrus","menu_suites","menu_tri","mot_a","mot_b","mot_c","mot_d","mot_e","mot_f","mot_g","mot_h","mot_i","mot_j","mot_k","mot_l","mot_m","mot_n","mot_o","mot_p","mot_q","mot_r","mot_s","mot_t","mot_u","mot_v","mot_w","mot_x","mot_y","mot_z"]);
  return Object.fromEntries([...keys,...(tabletNewSlots.ecole||[])].map(k=>[k,candidates(pack,k)]));
 }
 if(pack==='atelier')return {...Object.fromEntries(Object.keys(aliases.atelier).map(id=>[id,candidates(pack,id)])),decor_atelier:candidates('atelier','decor_atelier'),...Object.fromEntries(coloringSlots.map(id=>[id,['atelier_'+id]])),...Object.fromEntries(tabletNewSlots.atelier.map(id=>[id,candidates(pack,id)]))};
 if(Object.hasOwn(additionalSlots,pack))return Object.fromEntries([...additionalSlots[pack],...(tabletNewSlots[pack]||[])].map(slot=>[slot,candidates(pack,slot)]));
 return aliases[pack]||{};
}
function summary(pack,items){
 const keys=new Set(Object.keys(items||{})),matched=new Set(),missing=[];
 for(const [slot,ids] of Object.entries(knownGroups(pack))){const hits=ids.filter(id=>keys.has(id));if(!hits.length)missing.push(slot);else hits.forEach(id=>matched.add(id))}
 return {inventory:'partiel',knownSlots:Object.keys(knownGroups(pack)).length,matchedResources:[...matched],missingKnownSlots:missing};
}
const mounted=new Map(),sources=new Map(),originals=new WeakMap();
function attach(markup,pack,id,kind='image'){
 const keys=candidates(pack,id);if(!keys.length)return markup;
 const attr=' data-graphic-pack="'+pack+'" data-graphic-slot="'+id+'" data-graphic-ids="'+keys.join(',')+'"';
 if(kind==='school')return '<span style="display:contents" data-graphic-kind="school"'+attr+'>'+markup+'</span>';
 return markup.replace(/<img\b/, '<img'+attr).replace(/ src="undefined"/,'');
}
function release(node){
 const entry=mounted.get(node);if(!entry)return;
 mounted.delete(node);
 if(--entry.refs===0){sources.delete(entry.key);entry.promise.then(result=>{if(result)URL.revokeObjectURL(result.url)}).catch(()=>{})}
}
function mount(node){
 if(mounted.has(node))return;
 const pack=node.dataset.graphicPack,slot=node.dataset.graphicSlot,ids=node.dataset.graphicIds?.split(',')||[],key=pack+':'+slot+':'+ids.join(',');
 if(!originals.has(node))originals.set(node,{html:node.dataset.graphicKind==='school'?node.innerHTML:null,src:node.getAttribute('src'),transparent:node.hasAttribute('data-transparent50'),background:node.style.backgroundImage});
 if(!ids.length)return;
 let entry=sources.get(key);
 if(!entry){entry={key,refs:0,promise:resolveArt(pack,slot,ids)};sources.set(key,entry)}
 entry.refs++;mounted.set(node,entry);
 entry.promise.then(result=>{
  if(!result||!node.isConnected||mounted.get(node)!==entry)return;
  if(node.dataset.graphicKind==='school'){
   const wrap=document.createElement('span'),img=document.createElement('img');wrap.className='schoolToy';img.alt='';img.src=result.url;img.style.cssText='width:100%;height:100%;object-fit:contain';wrap.append(img);node.replaceChildren(wrap);
  }else if(node.dataset.graphicKind==='background'){node.style.backgroundImage='url("'+result.url+'")'}else if(node instanceof HTMLImageElement){node.src=result.url;if(pack==='ferme'&&result.type==='image/png')node.setAttribute('data-transparent50','')}
  node.dataset.graphicResolved=result.id;
  const word=node.closest('.schoolPackWord');if(word)word.hidden=false;
 }).catch(()=>{});
}
function scan(root){for(const node of [...mounted.keys()])if(!node.isConnected)release(node);for(const node of root.querySelectorAll('[data-graphic-pack]'))mount(node)}
function background(node,pack,id){
 if(!node?.isConnected)return;const keys=candidates(pack,id);if(!keys.length)return;
 if(mounted.has(node)){release(node);const old=originals.get(node);if(old)node.style.backgroundImage=old.background;originals.delete(node);delete node.dataset.graphicResolved}
 node.dataset.graphicKind='background';node.dataset.graphicPack=pack;node.dataset.graphicSlot=id;node.dataset.graphicIds=keys.join(',');mount(node);
}
function start(root){
 const observer=new MutationObserver(()=>scan(root));observer.observe(root,{childList:true,subtree:true});
 G.addEventListener('graphiclibrarychange',()=>{for(const node of [...mounted.keys()]){release(node);if(!node.isConnected)continue;const original=originals.get(node);if(original){if(node.dataset.graphicKind==='background')node.style.backgroundImage=original.background;else if(original.html!==null)node.innerHTML=original.html;else{if(original.src===null)node.removeAttribute('src');else node.setAttribute('src',original.src);node.toggleAttribute('data-transparent50',original.transparent)}delete node.dataset.graphicResolved;const word=node.closest('.schoolPackWord');if(word)word.hidden=true}}scan(root)});
 scan(root);return observer;
}
G.GraphicBridge=Object.freeze({alphabetPack,aliases,candidates,knownGroups,summary,attach,background,start,sharedCandidates,dynamicFallback,coloringSlots});
})(globalThis);
