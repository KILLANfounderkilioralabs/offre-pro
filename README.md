# Template — Formulaire de commande WhatsApp (KilioraLabs)

Site statique en HTML/CSS/JS pur, sans framework, sans base de données, compatible GitHub Pages. Le client remplit un formulaire, le total se calcule en temps réel dans « le ticket », et un clic ouvre WhatsApp avec la commande déjà rédigée.

## Personnaliser pour un nouveau client

Tout se passe dans **`script.js`**, en haut du fichier, dans l'objet `STORE` :

```js
const STORE = {
  name: "Nova Beauty",              // Nom de la boutique
  tagline: "...",                    // Phrase de confiance sous le nom
  logo: "assets/logo.png",
  whatsapp: "2250700000000",         // Numéro WhatsApp, format international sans "+"
  currency: "FCFA",
  primaryColor: "#16a34a",           // Couleur principale (boutons, prix)
  paymentMethods: [...],
  products: [ { ... } ]              // Un ou plusieurs produits
};
```

Étapes pour un nouveau client :

1. Remplace `assets/logo.png` et `assets/product.jpg` (ou les images de chaque produit).
2. Modifie l'objet `STORE` avec les infos du client.
3. Ouvre `index.html` dans un navigateur pour vérifier, puis publie sur GitHub Pages.

Aucune autre modification n'est nécessaire — tout le site (titres, prix, badges, message WhatsApp) se génère automatiquement à partir de `STORE`.

## Plusieurs produits

Ajoute simplement d'autres objets dans `STORE.products`. Un sélecteur de produit apparaît automatiquement dès qu'il y en a plus d'un. Ajoute `sizes` et/ou `colors` à un produit seulement s'il en a besoin — les champs correspondants s'affichent automatiquement.

## Déploiement GitHub Pages

1. Pousse le dossier sur un repo GitHub.
2. Repo → Settings → Pages → Branch: `main` (ou la branche utilisée) → Save.
3. Le site est en ligne à `https://<utilisateur>.github.io/<repo>/`.

## Structure

```
index.html
style.css
script.js
assets/
  logo.png
  product.jpg
README.md
```
