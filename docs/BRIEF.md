# Brief TIOF : direction retenue

**Décision du client (décembre 2026)** : garder le site d'origine tel quel, et y ajouter seulement :

1. la deuxième vidéo générée (Kling), intégrée proprement et pilotée par le scroll ;
2. les nouvelles photos produits en studio.

La version immersive (monde 3D, film Seedance) n'a pas été retenue. Elle reste dans l'historique Git (commit `c2803c3`), avec le brief d'origine ci-dessous à titre d'archive.

---

# TIOF : brief de conception du site

Interview réalisée dans la session du 19/12/2026. Les réponses du client sont citées telles quelles ;
les décisions prises par Claude sont marquées « décision ».

## Les huit sujets

1. **Ambiance.** « plus beau, plus attracteurs mais dans la même DA ». Style choisi : *Immersif industriel*.
   Décision : DA conservée (navy #0D2F6E / nuit #050A1C, rose #E83D7A, cyan #00B0BA, or #E8A317,
   logo TIOF, italique Instrument Serif pour l'emphase). Satoshi indisponible hors Fontshare :
   remplacé par Outfit, géométrique et ronde comme le logo.
2. **Parcours.** « un site pour mettre en avant mon entreprise, son histoire et nos produits ».
3. **Énergie.** Décision : calme au départ, montée jusqu'au rouleau éclaté, puissance à l'usine,
   apaisement sur l'histoire, chaleur sur la gamme, arrivée posée.
4. **Émotion.** « c'est possible qu'il sente la confiance familiale, le wow industriel et la chaleur
   quotidienne à la fois ? si oui c'est ça que je veux ». Oui : les trois se succèdent (courbe ci-dessous).
5. **Signature.** « Produit qui se décompose » (et, dans la demande initiale : « notre rouleau de papier
   hygiénique qui se déroule au fur et à mesure qu'on scroll ou qui se décompose et on voit les
   différentes couches de notre papier »).
6. **Registre.** Immersif industriel, dans la DA existante.
7. **Structure.** « Un seul monde ».
8. **Assets.** Le site actuel : photos produits, équipes, ambassadrices, usine, logo, vidéo d'usine de 14 s.
   Générés avec Higgsfield : l'image clé du rouleau (Seedream, affiche et image de partage), la texture
   de l'étiquette et la texture gaufrée du papier (Nano Banana 3, pour le rouleau 3D), et le plan vidéo
   de 5 s (Seedance 2.5, généré par TIOF dans l'interface Higgsfield) : le film se retire, le rouleau
   se déroule puis s'ouvre en couches. Ce plan est découpé en 121 images (`film/`) que le défilement
   fait avancer. Source : `docs/ref/higgsfield-roll-seedance.mp4`.

   Le rouleau ouvert (le pic) vient donc du film, avec les étiquettes posées sur l'image ; le rouleau
   3D Three.js prend le relais à partir de l'usine (lignes de rouleaux, histoire, anneau des produits,
   retour à l'emballage au contact).

## Grammaire

**Monde continu.** Une seule scène 3D fixe (Three.js) pour toute la page, un rouleau TIOF Popular modélisé,
la page voyage à travers lui. Pas de sections qui défilent par-dessus : le texte arrive dans une couche fixe,
par fenêtres liées à la position. La navigation est une **carte** (liste d'étapes cliquable, marqueur de
position). La fin est une arrivée au même endroit : le rouleau se referme, le contact est posé à côté.

Pourquoi pas les autres : *filmique* (pas d'étapes navigables, or le site doit servir de vitrine consultable) ;
*éditorial* (le client veut du wow, pas une lecture) ; *surface vivante* (pas un logiciel) ; *poster typo*
(le produit est l'image) ; *galerie* (la gamme n'est qu'une étape du récit) ; *split* (pas d'argument à deux
côtés) ; *cutlist* (rythme trop nerveux pour la confiance familiale).

Rendu : vraie 3D temps réel plutôt que vidéo. Le scroll pilote l'état du rouleau, à toute résolution,
sans clip à charger. Sans WebGL : image fixe du rouleau.

## Parcours et courbe des émotions

| # | Étape (carte) | Émotion | Ce qui la provoque à l'écran |
|---|---|---|---|
| 1 | Le rouleau | Curiosité | Le rouleau TIOF Popular flotte dans la nuit, lumière de bord cyan, logo et slogan |
| 2 | L'ouverture | Anticipation | L'emballage s'ouvre en deux, la feuille commence à se dérouler, le rouleau tourne avec la main |
| 3 | Les couches | **Émerveillement (pic)** | Silence bref, puis le rouleau éclate : spires qui se télescopent, mandrin qui sort, la feuille se dédouble en deux plis et libère ses fibres, chaque couche annotée |
| 4 | L'usine | Fierté, puissance | Les fibres se rassemblent en une ligne de production de rouleaux ; vidéo réelle de l'usine ; chiffres publiés par TIOF |
| 5 | Notre histoire | Confiance | Un seul rouleau, lumière chaude ; André Tsapi, sa conviction de père, sa citation |
| 6 | La gamme | Chaleur | Les 12 produits tournent autour du rouleau au rythme du scroll ; le produit de face est nommé |
| 7 | Engagements | Adhésion | Quatre engagements, photos réelles (planète, santé des femmes, innovation, accessibilité) |
| 8 | Confiance | Appartenance | FECAFOOT, APME, paroles de familles |
| 9 | Contact | Résolution | Le rouleau se referme, emballé, posé. « Nous contacter » sur WhatsApp |

**Le pic.** « Le rouleau s'est ouvert sous mes yeux, et j'ai vu les deux couches du papier se séparer
jusqu'aux fibres. » Étape 3, la plus longue de la page, précédée d'une respiration vide voulue
(fin de l'étape 2 : la feuille seule, sans texte).

**Phrase à raconter.** « C'est le site où tu fais défiler la page et le rouleau de papier TIOF se démonte
couche par couche, jusqu'aux fibres. »

**Silence voulu.** Entre la fin de « L'ouverture » et l'arrivée des annotations des couches : aucun texte.

## Geste signature

**Le rouleau éclaté.** Le scroll démonte le rouleau en vue éclatée (emballage, spires, mandrin, deux plis,
fibres) ; chaque couche porte une étiquette reliée par un trait à sa position 3D réelle, et le visiteur peut
faire pivoter l'ensemble éclaté à la souris ou au doigt. La vitesse de scroll fait tourner le rouleau, comme
une feuille qu'on tire.

## Chiffres

Uniquement ceux déjà publiés par TIOF sur son site : 3 T/jour, 100+ emplois directs, 5 régions,
80 % production locale, 7 villes, 30+ points de vente, 12 produits. Aucun chiffre inventé.
Les avis clients sont repris du site existant.
