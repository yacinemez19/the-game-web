# 💀 The Game Web - *Le jeu n'est pas votre ami*

Une implémentation web immersive et multijoueur du célèbre jeu de société **"The Game"**, revisitée dans une ambiance **Dark Horror / Grunge**.

---

## 🌗 L'Atmosphère

Ce n'est pas une simple application de cartes. **The Game Web** a été conçu pour instaurer une tension constante :
- **Design Grunge** : Textures de bois noir, sang et papier vieilli.
- **Typographie Horror** : Utilisation de polices sur-mesure pour une immersion totale.
- **Animations Organiques** : Les cartes sont disposées en éventail et réagissent physiquement à vos interactions.

---

## 🛠️ Stack Technique

Le projet repose sur des technologies modernes pour garantir fluidité et réactivité :

- **Framework** : [SvelteKit](https://kit.svelte.dev/) (Svelte 5) pour une réactivité optimale.
- **Communication Temps Réel** : [Socket.io](https://socket.io/) pour le multijoueur synchrone.
- **Stylisation** : **CSS Natif (Scoped)**. Aucune bibliothèque de classes (pas de Tailwind), tout est sculpté à la main pour un contrôle total du design.
- **Animations** : Transitions Svelte et calculs mathématiques pour l'effet de "fan curve" des cartes.
- **Runtime** : [Node.js](https://nodejs.org/) avec [tsx](https://github.com/privatenumber/tsx) pour le serveur de développement.

---

## 🚀 Installation & Lancement

### Pré-requis
- Node.js (v18+)
- npm

### Installation
```sh
npm install
```

### Développement
Le projet nécessite le lancement simultané du frontend et du serveur de sockets.

1. **Démarrer le serveur de jeu (Sockets)** :
   ```sh
   npm run dev:server
   ```

2. **Démarrer le client (Frontend)** :
   ```sh
   npm run dev
   ```

Accédez ensuite à `http://localhost:5173`.

---

## 🃏 Le Jeu

### Règles de base
- Le but est de poser toutes les cartes (2 à 99) sur 4 piles de base.
- **2 Piles Ascendantes** : Commencent à 1 et montent vers 99.
- **2 Piles Descendantes** : Commencent à 100 et descendent vers 2.
- **La règle du bond de 10** : Vous pouvez déroger au sens de la pile si vous posez une carte ayant exactement 10 de différence avec la carte actuelle (ex: poser un 70 sur un 80 dans une pile ascendante).

### Fonctionnalités Clés
- **Multijoueur** : Créez une salle et jouez avec vos amis.
- **Interface Tactile & Drag&Drop** : Glissez vos cartes sur les piles ou utilisez le système de sélection intuitive.
- **Portrait Warning** : Optimisé pour une expérience paysage (Landscape) sur mobile.

---

## 📁 Structure du Projet

- `/src/lib/components` : Composants UI (Card, PlayerHand, Pile, etc.).
- `/src/routes` : Pages et logique de routage SvelteKit.
- `server-dev.ts` : Serveur de socket pour la gestion des parties en temps réel.
- `/static/assets` : Textures et sons de l'ambiance horrifique.

---

## ✒️ Crédits

Projet développé avec amour, sang et CSS.
