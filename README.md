# 🎮 FreeGames

Une petite application web mobile, faite en Vue.js, qui rassemble des jeux
classiques. Le menu d'accueil affiche chaque jeu sous forme de tuile ; on
tape dessus pour lancer la partie.

**Démo en ligne :** https://atellier2.github.io/freegames/

## Jeux disponibles

- ✅ **Sudoku** — 3 niveaux de difficulté, grille générée aléatoirement avec
  solution unique, détection des erreurs en temps réel, chronomètre.
- ✅ **Morpion** — à deux joueurs sur le même téléphone, score entre les
  manches, ligne gagnante mise en évidence.
- 🔜 2048, Démineur, Memory, Snake — tuiles réservées, à venir.

## Développement local

```bash
npm install
npm run dev
```

L'application est optimisée mobile-first : ouvre les outils de dev de ton
navigateur en mode "responsive" (ou visite l'URL depuis ton téléphone) pour
la meilleure expérience.

## Build

```bash
npm run build
npm run preview
```

## Déploiement

Le site est automatiquement build et déployé sur **GitHub Pages** via
GitHub Actions (`.github/workflows/deploy.yml`) à chaque push sur `main`.

Pour l'activer sur ce dépôt (une seule fois) : *Settings → Pages → Source →
GitHub Actions*.

## Stack

- [Vue 3](https://vuejs.org/) (`<script setup>`)
- [Vue Router](https://router.vuejs.org/) (hash history, compatible GitHub
  Pages sans configuration serveur)
- [Vite](https://vite.dev/)
