# Déploiement du site TIOF

Site **statique** (HTML/CSS/JS) — aucun serveur requis. Il se déploie gratuitement.

## Option recommandée : Netlify (gratuit, ~2 min)
1. Crée un compte sur https://netlify.com
2. « Add new site » → « Deploy manually »
3. Glisse-dépose **tout le dossier du site** (celui qui contient `index.html`)
4. Le site est en ligne avec une URL `xxx.netlify.app`
5. (Option) Branche ton domaine `tiof.cm` dans *Domain settings*

> Alternatives équivalentes : **Vercel**, **Cloudflare Pages**, **GitHub Pages**.

## ⚠️ Après la mise en ligne — à mettre à jour
Le domaine `https://www.tiof.cm` est utilisé comme valeur par défaut. Si ton domaine
final est différent, remplace-le dans ces fichiers :
- `index.html` → balises `og:url`, `og:image`, `twitter:image`, `canonical`, données structurées
- `robots.txt` → ligne `Sitemap:`
- `sitemap.xml` → les balises `<loc>`

Astuce : un simple rechercher/remplacer de `https://www.tiof.cm` vers ton domaine suffit.

## Vérifier l'aperçu de partage (WhatsApp / Facebook)
Après mise en ligne, teste l'aperçu du lien ici :
- Facebook : https://developers.facebook.com/tools/debug/
- (WhatsApp utilise le même aperçu Open Graph)

## Formulaires
Les formulaires (contact + concours) ouvrent **WhatsApp** vers le **+237 6 91 89 99 59**
avec le message pré-rempli. Le visiteur n'a qu'à appuyer sur *Envoyer*.
Pour changer le numéro : variable `WA_NUMBER` dans `js/script.js`.

## À compléter (mentions légales)
Dans `mentions-legales.html`, renseigne les champs marqués en doré :
RCCM, NIU, directeur de publication, hébergeur.

## Idées d'évolution (optionnel)
- Statistiques de visite (Plausible / Google Analytics)
- Version anglaise
- Réception des formulaires par email en plus de WhatsApp (service type Web3Forms)
