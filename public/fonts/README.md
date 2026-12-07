# Police Outward (titres sur les photos : connexion, inscription et vitrine)

Outward est une police d'affichage de Velvetyne, sous licence SIL Open Font
License 1.1 (usage libre, y compris dans un projet scolaire ou commercial).
Elle existe en trois coupes : Block (régulière), Round (italique), Borders (gras).
Le site utilise **Block**, conçue en capitales : le titre est donc affiché en
majuscules (`uppercase`).

## À faire une fois

1. Télécharge la police sur https://velvetyne.fr/fonts/outward/ (lien « Get this
   typeface » de la fiche freefaces.gallery).
2. Copie la coupe Block dans ce dossier, avec exactement ces noms :
   - `Outward-Block.woff2` (si le zip contient un fichier web .woff2),
   - `Outward-Block.otf` (le fichier .otf du zip, renommé si besoin).
   Un seul des deux suffit ; le navigateur prend le premier qui existe.
3. Copie aussi le texte de la licence (fichier OFL.txt du zip) ici, sous le nom
   `OFL.txt` : la licence demande de la conserver avec la police.
4. Recharge la page en vidant le cache (Ctrl + Maj + R).

Sans ces fichiers, rien ne casse : le titre s'affiche dans la police du site
(Geist), en gras.

## À vérifier

Les titres contiennent des lettres accentuées ou à tréma (È, Ö). Si ta version
d'Outward Block ne les dessine pas, le navigateur prend ce caractère dans la
police de secours et la différence se voit. Dans ce cas, reformule le titre dans
`src/i18n/messages/auth.ts` (clés `art.*Headline`).
