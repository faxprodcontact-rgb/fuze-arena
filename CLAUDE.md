# Fuze Arena — notes pour Claude

> **Le jeu est FERMÉ depuis le 25/12/2026** (demande du propriétaire). `index.html` n'affiche plus que « Le jeu est fermé », et les tables du jeu
> sont effacées de Supabase. Les mini-sites (`foot/`, `bayonne/`, `noel/`…) restent en ligne : ne pas y toucher. La base Supabase « fuze-arena » sert aussi à d'autres applis
> du propriétaire (`maison_`, `essai_`, `b24_`…) : ne jamais la supprimer. Tout ce qui suit décrit l'ancien jeu.

Jeu RPG mobile (PWA) en JavaScript pur, sans étape de build. Le propriétaire parle français et
n'est pas développeur : répondre en français, simplement, sans jargon.

- En ligne : https://faxprodcontact-rgb.github.io/fuze-arena/ (GitHub Pages, branche `main`)
- Base de données : Supabase (`js/net.js`, `js/config.js`, scripts SQL dans `serveur/`)

## Les fichiers

| Fichier | Rôle |
|---|---|
| `js/data.js` | Tous les réglages : classes, objets, raretés, donjons, raid, trône, combat auto… |
| `js/engine.js` | Logique du jeu (combats déterministes avec graine, XP, coffres, fusion, raid, trône, auto) |
| `js/main.js` | Interface (écrans, onglets, modales) |
| `js/battle.js` | Rendu des combats sur canvas (duel, vagues, horde, mêlée 4v4) |
| `js/sprites.js` | Sprites en pixel art dessinés par code (héros, monstres, boss politiques, icônes) |
| `js/patchnotes.js` | Notes de mise à jour + cadeaux (la plus récente en haut) |
| `js/net.js` | Supabase : comptes, classement, tchat, raid, `fight_log` (sert aussi au trône) |
| `js/sfx.js` | Sons et musique |
| `css/style.css` | Styles |

## Mini-sites à part (hors jeu, pas de numéro de version à changer)

- `foot/` : faire deux équipes équilibrées pour le foot en salle.
- `bayonne/` : « 24 h à Bayonne », propositions d'activités et votes entre potes. Installable sur
  l'écran d'accueil (`bayonne/manifest.webmanifest`, icônes dans `bayonne/icons/`). Données dans le
  même projet Supabase que le jeu, tables `b24_comptes`, `b24_activites`, `b24_votes`, `b24_photos`
  (+ stockage public `b24-photos`, envoi autorisé par un ticket `b24_ticket_photo`) (`serveur/bayonne.sql`). 6 comptes fixes (prénom + « prénom2026 ») : gars 5 idées, filles 3 ;
  une voix par idée ; les 10 premières (votes, puis la plus récente) ayant au moins 1 voix forment
  le programme.
  Tout le monde peut modifier toutes les idées (`b24_modifier_idee`), seul l'auteur peut la supprimer ; compteur facultatif par idée (`b24_compter`, −1 à
  chaque fois) ; photos sur les activités faites (`b24_ticket_photo`, `b24_ajouter_photo`, `b24_effacer_photo`).
  La page lit tout, mais n'écrit que par les fonctions `b24_*` ci-dessus et `b24_login/ajouter_idee/effacer_idee/donner_voix/cocher`
  (cocher = marquer une idée du programme comme faite, avec l'heure et un classement de 1 à 3 gars ;
  la page en tire un classement général : 1er 3 pts, 2e 2 pts, 3e 1 pt).
  Points de l'équipe (calculés par la page) : +10 par activité faite, défis réussis +gain / ratés −perte.
  Défis surprises : table `b24_defis` (liste mise directement dans la base, pas dans le dépôt ; invisible avant
  `appear_at`), 30 min pour accepter, puis `duree_min` ; notifications Web Push (`bayonne/sw.js`, table `b24_push`,
  fonction Supabase `b24-push` = `serveur/b24-push/index.ts`, appelée chaque minute par le cron `b24-defis`).
  Déconnecter tout le monde : changer `b24_reglages.session` (commande en tête de `serveur/bayonne.sql`).
  Mise à jour des téléphones : à chaque changement de `bayonne/index.html`, changer `BUILD` (en haut de la
  page) ET `bayonne/version.json` ; la page se recharge seule si les deux diffèrent.

- `noel/` : cadeau de Noël 2026 à ouvrir clic par clic (bon pour une journée à Europa-Park). Une seule page, sans base de données ;
  textes et étapes dans `ETAPES` et `PROG` de `noel/index.html`, image du bon à garder : `noel/bon.jpg`.
  Animations (canvas) : `noel/monde.js` (salon et cadeau, parc et feux d'artifice, boule à neige, rayons du bon), `noel/train.js` (train ; prénoms
  et position des têtes dans `NOMS`), `noel/outils.js` (outils communs, grande roue), `noel/lumieres.js` (position des ampoules peintes). Images dans
  `noel/img/`. À chaque modification, changer le `?v=` des scripts dans la page et `V` dans `outils.js`.

- `cadeau/` : « Cadeau De Noël », le concert offert à Sabine et Papa (dix jeux avec les photos de famille, puis l'annonce, les deux billets et les prénoms). Sans base
  de données, page non référencée. `index.html` (pages et styles), `intro.js` (allumette, labyrinthe), `jeux.js` (un bloc par jeu, photos gagnées dans `PHOTOS`), `site.js`
  (passages entre pages, indices, affiche, billets, fin), `feu.js` (flammes et papier brûlé, WebGL), `son.js` (musique et particules). `#jeux` à la fin de l'adresse saute l'intro.
  À chaque modification, augmenter le `?v=` des scripts en bas de la page. Les billets sont redessinés : ne jamais publier le vrai (code-barres, coordonnées).

## Publier une mise à jour

Tout ce qui est poussé sur `main` part en ligne (GitHub Pages, 1 à 2 min ; en cas de retard,
regarder https://www.githubstatus.com).

Les téléphones se mettent à jour en comparant `version.json` à `js/version.js`. Pour un
changement du jeu, il faut donc changer le numéro de version partout (`?v=` dans `index.html`
et dans tous les imports de `js/*.js`, plus `js/version.js` et `version.json`) :

- sur Mac : `./publier.sh "message de commit"` fait tout (bump + commit + push) ;
- sur Linux, `sed -i ''` ne marche pas : refaire les mêmes étapes avec `sed -i`.

Pour chaque changement visible par les joueurs, ajouter une note en haut de `js/patchnotes.js`.
Un changement qui ne touche pas au jeu (comme ce fichier) n'a pas besoin de nouvelle version.

## Cadeaux (dans `js/patchnotes.js`)

`gift: { id, amount, chests, combatChests, warChests, epicChests, legendaryChests, items, title, text }`
- `amount` = Flouze ; `chests` = coffres normaux pour le perso actif ; `combatChests` = coffres de combat ;
  `warChests` / `epicChests` / `legendaryChests` = coffres de guerre / Épiques / Légendaires (le Légendaire est le plus fort).
- `items: [{ rarity: 6 }]` = un objet au hasard de cette rareté (6 = Chaotique) ; `{ itemId, rarity }` = un objet précis.
  Les objets vont dans le Sac du perso actif et sont révélés comme à l'ouverture d'un coffre.
- `id` doit être unique et jamais réutilisé : chaque compte ne peut récupérer un cadeau qu'une fois.
- `for: ['Pseudo']` sur la note = visible seulement par ces comptes (comparaison sans tenir
  compte des majuscules). Un cadeau « rien qu'à lui » doit TOUJOURS avoir `for`.

## Règles de travail

- Ne pas lire ni modifier la base Supabase de production sans l'accord explicite du propriétaire.
  Ne jamais lui demander de coller une clé dans la conversation.
- Tester hors ligne : copier le site dans un dossier temporaire, vider `SUPABASE_URL` /
  `SUPABASE_KEY` dans la copie de `js/config.js`, servir avec `python3 -m http.server`, puis
  vérifier avec Playwright (captures d'écran).
- Équilibrage : les combats sont déterministes (graine), on règle par simulations Node en
  important `js/engine.js`. Attention : importer `data.js` avec le même `?v=` que l'engine,
  sinon les modifications en mémoire ne s'appliquent pas.

## Réglages importants actuels

- XP : `xpForLevel = round((50 + 15·niv) × 1,04^niv × 0,65)` (`XP_CURVE` dans data.js, branche refonte : niveau 100 en ~45 jours pour un joueur à fond, voir `refonte/simulations/progression.mjs`) ; rattrapage `XP_CATCHUP` +5 % par
  niveau de retard sur le perso le plus haut du jeu (max +100 %) ; `ALT_XP_MULT = 1` (plus de ×2).
- Coffres par niveau : `LEVEL_KEYS` (1, puis 2 dès 30, 3 dès 50, 4 dès 70, 5 dès 90).
- Raretés : 0 à 6 ; Mythique (×12) et Chaotique (×16) seulement par fusion. Fusion « tout d'un coup » : `fuseAll`.
- Donjons : `dungeonDifficulty`, `DUNGEON_HP_MULT`, `DUNGEON_HARD` dans `engine.js`.
- Tour infinie : `TOWER.xpMult = 0.3`.
- Raid : boss politiques en rotation (Mélenchon → Hollande → Sarkozy → Le Pen → Macron), de plus
  en plus forts (`RAID_BOSSES`, `RAID.cycleBoost`) ; le boss suivant arrive dès que l'actuel est battu.
- Trône (`THRONE`) : classement par puissance des 4 persos, défis 4v4 en mêlée, clefs
  hebdomadaires 5/3/2 puis 1.
- Combat auto (`AUTO`) : 10 difficultés × 100 paliers, sans XP ; 1 coffre normal par dizaine
  (jamais redonné), défaite → retour à la dizaine + 1. Calibré : 2 000 de puissance d'équipe
  ≈ difficulté 3 palier 50 ; équipe parfaite (4 × niv 100 tout Chaotique + panoplie) = D10 P100.
- Corrections de niveau ponctuelles : `LEVEL_FIXES` (appliquées une seule fois par compte).

## Fuze Arena 2.0 (en ligne depuis le 20/10/2026)

La refonte graphique (style vectoriel « Hero Wars ») et les nouveautés de jeu sont en ligne depuis le
20/10/2026 : mise en ligne à 18 h avec un écran d'attente, ouverture à tous à 19 h. Le dossier `refonte/`
garde les outils qui génèrent les dessins (`refonte/outils/*.cjs`) et les simulations d'équilibrage
(`refonte/simulations/`).

- Remise à zéro 2.0 : `ERA` dans `data.js` (`open` = mise en ligne, `start` = 19 h). Un compte en ligne
  sans `era` (ou créé avant 19 h, `born`) choisit un nouveau héros (`renderRebirth`, même pseudo). Les
  joueurs pas encore passés en 2.0 sont cachés. Trône, raid, journal et enchères ignorent ce qui date d'avant
  (`E.eraRow` / `E.eraFrom`). Avant 19 h, l'écran d'attente (`renderCountdown`) bloque tout, sauf
  5 touches sur le logo (`fuze-early`) pour le propriétaire.
- Enchères : tables `auctions` et `bids` (`serveur/encheres.sql`), à lancer une fois dans Supabase.
- Récompenses de l'ancien jeu : `OLD_RANKING` / `RANK_GIFTS` dans `js/patchnotes.js` (un message par
  joueur, titres uniques du podium, `unique: true` dans `COSMETICS`, jamais en vente).
- Site de test (hors ligne, avec des bots) : `sh refonte/publier-test.sh` →
  https://faxprodcontact-rgb.github.io/fuze-arena-test/ ; `essai.html?pseudo=X#avant=30` y rejoue la mise
  en ligne avec un faux serveur (`refonte/essai/fakenet.js`).
- Le site de test héberge aussi la version web du jeu AVA (autre projet, dépôt `AVA`, fait avec Godot) dans
  `ava/` : https://faxprodcontact-rgb.github.io/fuze-arena-test/ava/ . `publier-test.sh` garde ce dossier.
