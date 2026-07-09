<script setup>
import { useRouter } from 'vue-router'
import { games } from '../data/games'

const router = useRouter()

function openGame(game) {
  if (!game.available) return
  router.push(game.route)
}
</script>

<template>
  <div class="home">
    <header class="home-header">
      <h1>🎮 FreeGames</h1>
      <p class="subtitle">Choisis un jeu pour commencer</p>
    </header>

    <main class="tile-grid">
      <button
        v-for="game in games"
        :key="game.id"
        class="tile"
        :class="{ disabled: !game.available }"
        :style="{ '--tile-color': game.color }"
        :aria-disabled="!game.available"
        @click="openGame(game)"
      >
        <span class="tile-icon">{{ game.icon }}</span>
        <span class="tile-name">{{ game.name }}</span>
        <span v-if="!game.available" class="tile-badge">Bientôt</span>
      </button>
    </main>

    <footer class="home-footer">
      <p>Fait avec Vue.js · hébergé sur GitHub Pages</p>
    </footer>
  </div>
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  min-height: 100vh;
  padding: calc(24px + var(--safe-top)) max(20px, var(--safe-right)) calc(20px + var(--safe-bottom))
    max(20px, var(--safe-left));
}

.home-header {
  margin-bottom: 24px;
}

.home-header h1 {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.subtitle {
  margin-top: 6px;
  color: var(--text-muted);
  font-size: 15px;
}

.tile-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
  flex: 1;
}

.tile {
  position: relative;
  aspect-ratio: 1 / 1;
  border-radius: 20px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  transition: transform 0.12s ease, box-shadow 0.12s ease;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  isolation: isolate;
  overflow: hidden;
}

.tile::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--tile-color);
  opacity: 0.1;
  z-index: -1;
}

.tile:active:not(.disabled) {
  transform: scale(0.96);
}

.tile.disabled {
  cursor: default;
  opacity: 0.55;
}

.tile-icon {
  font-size: 40px;
  line-height: 1;
}

.tile-name {
  font-size: 15px;
  font-weight: 600;
}

.tile-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  padding: 3px 7px;
  border-radius: 999px;
  background: var(--border);
  color: var(--text-muted);
}

.home-footer {
  margin-top: 24px;
  text-align: center;
}

.home-footer p {
  font-size: 12px;
  color: var(--text-muted);
}
</style>
