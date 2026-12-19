# site-web-TIOFcmr

Site vitrine de TIOF (Tiof Hygienic Paper Industry), en HTML, CSS et JavaScript statiques, sans étape de build.

## Ce qui a été ajouté au site d'origine

- **Section « Rouleau »** (juste après les chiffres) : une vidéo générée avec Higgsfield (Kling) que le visiteur fait avancer en scrollant. Le paquet s'ouvre, le rouleau se déroule puis se sépare en couches. La vidéo est découpée en 200 images (`images/kling/`) dessinées sur un canvas par `js/rouleau.js`. Les styles sont à la fin de `css/style.css`.
- **Photos produits studio** (`images/studio/`) : les 12 visuels de l'overlay « Produits » ont été refaits en studio, au format 4:3.
- Corrections : les images de fond de la section « Valeurs » ne se chargeaient pas (mauvais chemin), et le CSS mobile empêchait toute section épinglée de fonctionner.

## Lancer en local

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000.

Une version précédente, entièrement repensée (monde 3D immersif), reste disponible dans l'historique Git (commit `c2803c3`).
