<script setup>
import { computed, reactive, ref } from 'vue'

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

const board = reactive(Array(9).fill(null))
const currentPlayer = ref('X')
const scores = reactive({ X: 0, O: 0 })

const result = computed(() => {
  for (const line of LINES) {
    const [a, b, c] = line
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line }
    }
  }
  if (board.every((v) => v !== null)) {
    return { winner: 'draw', line: [] }
  }
  return null
})

function play(index) {
  if (board[index] || result.value) return
  board[index] = currentPlayer.value
  if (result.value?.winner && result.value.winner !== 'draw') {
    scores[result.value.winner]++
  }
  currentPlayer.value = currentPlayer.value === 'X' ? 'O' : 'X'
}

function newRound() {
  board.splice(0, 9, ...Array(9).fill(null))
  currentPlayer.value = 'X'
}

function resetScores() {
  scores.X = 0
  scores.O = 0
  newRound()
}

function cellClasses(index) {
  return {
    filled: !!board[index],
    winning: result.value?.line.includes(index),
  }
}
</script>

<template>
  <div class="morpion">
    <div class="scoreboard">
      <div class="score" :class="{ active: !result && currentPlayer === 'X' }">
        <span class="score-label">Joueur X</span>
        <span class="score-value">{{ scores.X }}</span>
      </div>
      <div class="score" :class="{ active: !result && currentPlayer === 'O' }">
        <span class="score-label">Joueur O</span>
        <span class="score-value">{{ scores.O }}</span>
      </div>
    </div>

    <p class="turn-hint" v-if="!result">Au tour de {{ currentPlayer }}</p>
    <p class="turn-hint" v-else-if="result.winner === 'draw'">Match nul !</p>
    <p class="turn-hint" v-else>{{ result.winner }} a gagné !</p>

    <div class="board">
      <button
        v-for="(cell, index) in board"
        :key="index"
        type="button"
        class="cell"
        :class="cellClasses(index)"
        @click="play(index)"
      >
        {{ cell }}
      </button>
    </div>

    <div class="actions">
      <button class="chip" @click="newRound">↻ Nouvelle manche</button>
      <button class="chip subtle" @click="resetScores">Réinitialiser le score</button>
    </div>
  </div>
</template>

<style scoped>
.morpion {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 8px 4px 4px;
  width: 100%;
}

.scoreboard {
  width: min(94vw, 360px);
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.score {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  opacity: 0.6;
  transition: opacity 0.15s ease, border-color 0.15s ease;
}

.score.active {
  opacity: 1;
  border-color: var(--accent);
}

.score-label {
  font-size: 12px;
  color: var(--text-muted);
  font-weight: 600;
}

.score-value {
  font-size: 22px;
  font-weight: 700;
}

.turn-hint {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-muted);
  min-height: 20px;
}

.board {
  width: min(88vw, 340px);
  aspect-ratio: 1 / 1;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
  gap: 8px;
}

.cell {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 16px;
  font-size: clamp(32px, 12vw, 48px);
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text);
}

.cell:active:not(.filled) {
  transform: scale(0.96);
}

.cell.winning {
  background: color-mix(in srgb, var(--accent) 25%, transparent);
  border-color: var(--accent);
}

.actions {
  width: min(94vw, 360px);
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
}

.chip {
  padding: 10px 14px;
  border-radius: 999px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  font-size: 14px;
  font-weight: 600;
}

.chip.subtle {
  color: var(--text-muted);
  font-weight: 500;
}
</style>
