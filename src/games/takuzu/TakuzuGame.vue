<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { A, B, DIFFICULTIES, EMPTY, displayValue, findConflicts, generatePuzzle } from './takuzuLogic'

const difficulty = ref('moyen')
const size = ref(DIFFICULTIES[difficulty.value].size)
const board = reactive([])
const fixed = reactive([])
const seconds = ref(0)
const won = ref(false)
const showDifficultyMenu = ref(false)

let timer = null

function startTimer() {
  stopTimer()
  timer = setInterval(() => {
    seconds.value++
  }, 1000)
}

function stopTimer() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

function newGame(diff = difficulty.value) {
  difficulty.value = diff
  const { puzzle, size: gridSize } = generatePuzzle(diff)
  size.value = gridSize
  board.splice(0, board.length, ...puzzle.map((row) => [...row]))
  fixed.splice(
    0,
    fixed.length,
    ...puzzle.map((row) => row.map((v) => v !== EMPTY)),
  )
  seconds.value = 0
  won.value = false
  showDifficultyMenu.value = false
  startTimer()
}

onMounted(() => newGame())
onBeforeUnmount(stopTimer)

const formattedTime = computed(() => {
  const m = Math.floor(seconds.value / 60)
    .toString()
    .padStart(2, '0')
  const s = (seconds.value % 60).toString().padStart(2, '0')
  return `${m}:${s}`
})

const conflictSet = computed(() => {
  if (!board.length) return new Set()
  return findConflicts(board, size.value)
})

const isFull = computed(() => board.length > 0 && board.every((row) => row.every((v) => v !== EMPTY)))

function checkWin() {
  if (isFull.value && conflictSet.value.size === 0) {
    won.value = true
    stopTimer()
  }
}

function toggleCell(row, col) {
  if (won.value || fixed[row][col]) return
  const v = board[row][col]
  board[row][col] = v === EMPTY ? A : v === A ? B : EMPTY
  checkWin()
}

function cellClasses(row, col) {
  const key = `${row}-${col}`
  return {
    fixed: fixed[row][col],
    conflict: conflictSet.value.has(key),
  }
}
</script>

<template>
  <div class="takuzu">
    <div class="topbar">
      <span class="timer">⏱ {{ formattedTime }}</span>
      <div class="difficulty-wrap">
        <button class="chip" @click="showDifficultyMenu = !showDifficultyMenu">
          {{ DIFFICULTIES[difficulty].label }}
        </button>
        <div v-if="showDifficultyMenu" class="difficulty-menu">
          <button
            v-for="(conf, key) in DIFFICULTIES"
            :key="key"
            class="difficulty-option"
            :class="{ active: key === difficulty }"
            @click="newGame(key)"
          >
            {{ conf.label }}
          </button>
        </div>
      </div>
      <button class="chip" @click="newGame()">↻ Nouvelle</button>
    </div>

    <div
      class="board"
      role="grid"
      :style="{ gridTemplateColumns: `repeat(${size}, 1fr)`, gridTemplateRows: `repeat(${size}, 1fr)` }"
    >
      <template v-for="(row, r) in board" :key="r">
        <button
          v-for="(val, c) in row"
          :key="c"
          type="button"
          class="cell"
          :class="cellClasses(r, c)"
          @click="toggleCell(r, c)"
        >
          {{ displayValue(val) }}
        </button>
      </template>
    </div>

    <p class="hint">Touche une case pour alterner 0 / 1. Deux chiffres identiques d'affilée max, autant de 0 que de 1 par ligne et colonne.</p>

    <transition name="fade">
      <div v-if="won" class="win-overlay" @click="newGame()">
        <div class="win-card">
          <h2>🎉 Bravo !</h2>
          <p>Grille terminée en {{ formattedTime }}</p>
          <button class="chip primary" @click.stop="newGame()">Rejouer</button>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.takuzu {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 8px 4px 4px;
  position: relative;
}

.topbar {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  position: relative;
}

.timer {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  font-size: 14px;
  color: var(--text-muted);
}

.chip {
  padding: 7px 12px;
  border-radius: 999px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  font-size: 13px;
  font-weight: 600;
}

.chip.primary {
  background: var(--accent);
  color: var(--accent-contrast);
  border-color: var(--accent);
}

.difficulty-wrap {
  position: relative;
}

.difficulty-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 50%;
  transform: translateX(-50%);
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  z-index: 5;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  min-width: 120px;
}

.difficulty-option {
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 13px;
  text-align: left;
}

.difficulty-option.active {
  background: var(--accent);
  color: var(--accent-contrast);
  font-weight: 600;
}

.board {
  width: min(94vw, 420px);
  aspect-ratio: 1 / 1;
  display: grid;
  border: 2px solid var(--text);
  border-radius: 10px;
  overflow: hidden;
  background: var(--bg-elevated);
}

.cell {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: clamp(14px, 4vw, 22px);
  font-weight: 700;
  border: 0.5px solid var(--border);
  color: var(--text);
  background: transparent;
}

.cell.fixed {
  color: var(--accent);
  background: color-mix(in srgb, var(--text) 6%, transparent);
}

.cell.conflict {
  color: var(--danger);
  background: color-mix(in srgb, var(--danger) 12%, transparent);
}

.hint {
  width: min(94vw, 420px);
  text-align: center;
  font-size: 12px;
  color: var(--text-muted);
  line-height: 1.4;
}

.win-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 20;
  padding: 20px;
}

.win-card {
  background: var(--bg-elevated);
  border-radius: 20px;
  padding: 28px 24px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
  max-width: 320px;
}

.win-card p {
  color: var(--text-muted);
  font-size: 14px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
