#!/bin/sh
# Publie le JEU DE TEST de la refonte : https://faxprodcontact-rgb.github.io/fuze-arena-test/
# C'est une copie de ce dossier (branche refonte-graphique), HORS LIGNE : pas de base de données,
# les amis sont des bots. Le vrai jeu (fuze-arena) et sa base ne sont jamais touchés.
# Le site garde aussi les dossiers ava/ (jeu AVA) et pirates/ (jeu de pirates), publiés à part.
#   ./refonte/publier-test.sh        → publie en ligne (adresse de test)
#   ./refonte/publier-test.sh local  → prépare seulement le dossier .jeu-test (à servir sur le Mac)
set -e
cd "$(dirname "$0")/.."
SRC="$(pwd)"
if [ "$1" = "local" ]; then OUT="$SRC/.jeu-test"; rm -rf "$OUT"; mkdir -p "$OUT"; else OUT="$(mktemp -d)"; fi
V=$(date +%Y%m%d%H%M%S)
rsync -a --exclude .git --exclude refonte --exclude serveur --exclude test --exclude CLAUDE.md --exclude publier.sh --exclude .jeu-test "$SRC/" "$OUT/"
cd "$OUT"
# Hors ligne : pas de base de données (les amis sont des bots)
printf "// Jeu de test : hors ligne, avec des bots\nexport const SUPABASE_URL = '';\nexport const SUPABASE_KEY = '';\n" > js/config.js
# Même site (github.io) que le vrai jeu : on renomme les sauvegardes pour ne jamais toucher à celles du vrai jeu
# (« fuzev2- » depuis Fuze Arena 2.0 : tout le monde repart d'un compte neuf sur le jeu de test)
sed -i '' "s/'fuze-/'fuzev2-/g" js/*.js
# Nom « TEST » (onglet du navigateur et icône sur l'écran d'accueil)
sed -i '' 's#<title>[^<]*</title>#<title>Fuze Arena TEST</title>#' index.html
sed -i '' -E 's/"name": *"[^"]*"/"name": "Fuze Arena TEST"/; s/"short_name": *"[^"]*"/"short_name": "Fuze TEST"/' manifest.webmanifest
# Nouveau numéro de version : les téléphones rechargent le jeu de test tout seuls
for f in index.html js/*.js; do
  sed -i '' -E "s/\.(js|css)\?v=[0-9]+/.\1?v=$V/g" "$f"
done
printf "// Numéro de version du jeu de test\nexport const APP_VERSION = '%s';\n" "$V" > js/version.js
printf '{"v":"%s"}\n' "$V" > version.json
# Essai de la mise en ligne 2.0 (essai.html) : le jeu « en ligne » avec un faux serveur, comme à 19 h
sed "s/__V__/$V/g" "$SRC/refonte/essai/fakenet.js" > fakenet.js
sed "s#<script type=\"module\"#<script type=\"importmap\">{\"imports\":{\"./js/net.js?v=$V\":\"./fakenet.js\"}}</script>\n<script type=\"module\"#" index.html > essai.html
if [ "$1" = "local" ]; then echo "Jeu de test prêt dans $OUT (version $V)"; exit 0; fi
# Le site de test héberge aussi le jeu AVA (dossier ava/, publié à part) et le jeu de pirates (dossier pirates/,
# publié par le dépôt pirates) : on les reprend, sinon le push les effacerait
git clone -q --depth 1 https://github.com/faxprodcontact-rgb/fuze-arena-test.git "$OUT/.ancien"
if [ -d "$OUT/.ancien/ava" ]; then mv "$OUT/.ancien/ava" "$OUT/ava"; fi
if [ -d "$OUT/.ancien/pirates" ]; then mv "$OUT/.ancien/pirates" "$OUT/pirates"; fi
# (et ses fichiers à la racine : ava-serveur.json, ses pages de règles ava-confidentialite.html, ava-conditions.html…)
for f in "$OUT"/.ancien/ava-* "$OUT"/.ancien/google*.html; do [ -e "$f" ] && mv "$f" "$OUT/"; done
# (google*.html : la preuve de propriété du site pour Google Search Console, à ne jamais supprimer)
rm -rf "$OUT/.ancien"
git init -q -b main
git add -A
git commit -q -m "Jeu de test de la refonte ($V)"
git push -q -f https://github.com/faxprodcontact-rgb/fuze-arena-test.git main
rm -rf "$OUT"
echo "Jeu de test publié (version $V) : https://faxprodcontact-rgb.github.io/fuze-arena-test/"
