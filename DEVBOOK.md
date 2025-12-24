# 📘 DEVBOOK : REFONTE FRONTEND "THE GAME" (CSS NATIF)

## 1. OBJECTIF & CONTEXTE

Restructurer l'interface du jeu (SvelteKit) pour correspondre à la maquette "Dark Horror/Grunge".
**Changement majeur :** Abandon de TailwindCSS. Utilisation exclusive du **CSS Scoped Svelte** (`<style>`) et des **Variables CSS** pour un contrôle pixel-perfect.

**Assets fournis :**

* `bg-table.jpg` : Texture bois noir (Background).
* `card-front-bg.png` : Texture face avant.
* `card-back.png` : Texture dos (Crâne).
* `base-up.png`, `base-down.png` : Textures des piles.

---

## 2. CONFIGURATION GLOBALE (CSS & Viewport)

### Fichier Global (`app.css`)

Au lieu d'un reset Tailwind, nous utiliserons un reset minimal et des variables globales.

```css
:root {
  /* Palette The Game */
  --color-blood: #8a0b0b;
  --color-blood-light: #b91c1c;
  --color-black-void: #0a0a0a;
  --color-bone: #e5e5e5;
  
  /* Dimensions Cartes (Ratio Poker 63x88mm) */
  --card-width: 14vh;  /* Taille relative à la hauteur pour que ça tienne */
  --card-height: 19.6vh;
  
  /* Fonts */
  --font-horror: 'Nosifer', cursive;
  --font-typewriter: 'Special Elite', monospace;
  --font-ui: 'Oswald', sans-serif;
}

body {
  margin: 0;
  padding: 0;
  overflow: hidden; /* No Scroll */
  background-color: var(--color-black-void);
  background-image: url('/assets/bg-table.jpg');
  background-size: cover;
  background-position: center;
  user-select: none; /* Pas de sélection de texte */
}

```

### Contraintes

* **Orientation :** Paysage forcé. Utiliser une Media Query CSS `@media (orientation: portrait)` pour afficher un overlay `#portrait-warning` (`display: flex`) qui bloque le jeu.

---

## 3. ARCHITECTURE DE L'ÉCRAN (Zoning CSS)

L'écran utilise un positionnement **Absolu** pour imiter un vrai plateau de jeu physique. Pas de CSS Grid complexe, on place les éléments comme des objets.

### Z-Index System

* `z-10` : La Table (Background).
* `z-20` : Les Bases (Piles de jeu) et la Pioche.
* `z-30` : UI Textes (Titre, Scores).
* `z-40` : Les Mains des adversaires.
* `z-50` : La Main du joueur (Interactions).
* `z-100` : Carte en cours de Drag & Drop.

### Zones & Positionnement

#### A. Les 4 Bases (Gauche)

* Conteneur : `position: absolute; left: 5vw; top: 50%; transform: translateY(-50%);`
* Flexbox vertical (`flex-direction: column`) avec un `gap: 2vh`.
* Chaque base contient l'image de fond (`base-up.png`) et empile visuellement les cartes jouées par dessus.

#### B. Titre & Branding (Haut-Droite)

* Conteneur : `position: absolute; top: 5vh; right: 5vw; text-align: right;`
* **Titre :** `font-family: var(--font-horror); color: var(--color-blood); font-size: 6vh; text-shadow: 2px 2px 10px black;` + `transform: rotate(-2deg);`
* **Sous-titre :** `font-family: var(--font-typewriter); color: var(--color-bone); opacity: 0.8;`

#### C. La Pioche (Bas-Droite)

* Conteneur : `position: absolute; bottom: 5vh; right: 5vw;`
* Visuel : Une div avec `background-image: url('card-back.png')`.
* Effet d'épaisseur : Utiliser `box-shadow` ou des pseudo-éléments `::before/::after` décalés de quelques pixels pour simuler un tas de cartes.

#### D. Main du Joueur (Bas-Centre) - L'Éventail

* Conteneur : `position: fixed; bottom: -5vh; left: 50%; transform: translateX(-50%); width: 60vw; height: 25vh;`
* C'est ici que la magie opère. Le conteneur est invisible, mais il sert de repère pour les cartes.

#### E. Adversaires (Coins Supérieurs)

* **Joueur 2 (Haut-Gauche) :** `top: 2vh; left: 2vh;`
* **Joueur 3 (Haut-Centre/Droit) :** `top: 2vh; right: 30vw;`
* Les cartes adverses sont affichées en petit, dos visible.

---

## 4. COMPOSANT CARTE (`Card.svelte`)

Structure HTML/CSS pure sans classes utilitaires.

```html
<div class="card" style="--rotation: {rotation}deg; --y-offset: {yOffset}px;">
  <div class="card-inner">
     <div class="card-front">
        <span class="corner-tl">{value}</span>
        <span class="center-val">{value}</span>
        <span class="corner-br">{value}</span>
     </div>
     <div class="card-back"></div>
  </div>
</div>

```

```css
<style>
.card {
  width: var(--card-width);
  height: var(--card-height);
  position: absolute; /* Indispensable pour l'éventail */
  transition: transform 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  /* La position est calculée en JS inline styles */
  transform: rotate(var(--rotation)) translateY(var(--y-offset));
  transform-origin: bottom center;
  cursor: grab;
}

.card:hover {
  /* Interaction "Pop" au survol */
  transform: rotate(0deg) translateY(-80px) scale(1.1) !important;
  z-index: 1000; /* Passe devant tout le monde */
  box-shadow: 0 0 20px rgba(255, 0, 0, 0.5); /* Glow rouge */
}

.card-front {
  width: 100%;
  height: 100%;
  background-image: url('/assets/card-front-bg.png');
  background-size: cover;
  border-radius: 12px;
  box-shadow: 2px 2px 5px rgba(0,0,0,0.8);
  /* Typography pour les nombres */
  font-family: var(--font-ui);
  color: white;
}
/* ... styles pour positionner les chiffres (absolute) ... */
</style>

```

---

## 5. ANIMATIONS & INTERACTION

### Logique de l'Éventail (Fan Curve)

Dans le `<script>` du composant parent (Hand), pas besoin de librairie complexe, juste des maths simples :

```typescript
// Calculer la position pour chaque carte (i) dans une main de (n) cartes
const angleStep = 6; // Degrés entre chaque carte
const totalAngle = (n - 1) * angleStep;
const startAngle = -totalAngle / 2;

// Dans la boucle #each
rotation = startAngle + (i * angleStep);
yOffset = Math.abs(rotation) * 1.5; // Les cartes sur les bords descendent plus bas (arche)

```

### Drag & Drop

Utiliser `svelte-dnd-action` reste pertinent pour la logique, mais il faudra peut-être désactiver son style par défaut (`dropTargetStyle={{}}`) pour laisser votre CSS gérer le visuel "éventail".
Alternativement, pour un contrôle total sur l'éventail, utiliser une implémentation simple avec les événements HTML5 `draggable="true"`, `on:dragstart` et `on:drop`.

---

## 6. INSTRUCTIONS POUR L'IA (Prompt de génération de code)

Copiez ceci pour l'agent IA :

> "Tu es un expert Frontend SvelteKit spécialisé dans le Creative Coding et le CSS pur.
> 1. **Mission :** Recoder le frontend du jeu 'The Game' en utilisant **SvelteKit + CSS Natif (Scoped)**. INTERDICTION d'utiliser TailwindCSS ou Bootstrap.
> 2. **Layout :** Crée un layout fixe en `100vh` / `100vw`. Background image `bg-table.jpg`.
> 3. **Styles :** Définis des variables CSS dans `:root` pour les couleurs (Rouge sang, Noir, Blanc os) et les dimensions des cartes.
> 4. **Composant Carte :** Crée un composant `Card.svelte` stylisé avec du CSS pur. Il doit accepter une prop `style` pour gérer sa rotation et sa translation Y dynamiquement (pour l'effet éventail).
> 5. **Effet Éventail :** Dans le composant `Hand.svelte`, utilise une logique JavaScript pour calculer une rotation (deg) et un décalage Y (px) pour chaque carte, afin qu'elles forment un arc de cercle naturel en bas de l'écran. Ajoute un effet `:hover` en CSS qui remet la carte droite et l'agrandit.
> 6. **Polices :** Intègre 'Nosifer' (Titre), 'Special Elite' (Sous-titre) et 'Oswald' (Chiffres).
> 7. **Z-Index :** Gère soigneusement les couches pour que la main du joueur passe toujours au-dessus du décor."
> 
>