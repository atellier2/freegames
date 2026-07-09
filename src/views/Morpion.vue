<script setup>
import { useRouter } from 'vue-router'
import MorpionGame from '../games/morpion/MorpionGame.vue'

const router = useRouter()
</script>

<template>
  <div class="game-page">
    <header class="game-header">
      <button class="back-btn" aria-label="Retour au menu" @click="router.push('/')">←</button>
      <h1>Morpion</h1>
      <span class="spacer"></span>
    </header>

    <div class="game-body">
      <MorpionGame />
    </div>
  </div>
</template>

<style scoped>
.game-page {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  min-height: 100vh;
  padding-top: var(--safe-top);
  padding-bottom: var(--safe-bottom);
  padding-left: var(--safe-left);
  padding-right: var(--safe-right);
}

.game-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 12px;
  border-bottom: 1px solid var(--border);
}

.game-header h1 {
  flex: 1;
  text-align: center;
  font-size: 17px;
  font-weight: 700;
}

.back-btn,
.spacer {
  width: 36px;
  height: 36px;
}

.back-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  font-size: 18px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
}

.game-body {
  flex: 1;
  display: flex;
  justify-content: center;
  padding: 16px 12px 24px;
}
</style>
