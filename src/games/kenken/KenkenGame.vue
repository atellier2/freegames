<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { DIFFICULTIES, cageLabel, findConflicts, generatePuzzle } from './kenkenLogic'

const difficulty = ref('moyen')
const size = ref(DIFFICULTIES[difficulty.value].size)
const board = reactive([])
const cages = reactive([])
const cageGrid = reactive([])
const selected = ref(null)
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
  const puzzle = generatePuzzle(diff)
  size.value = puzzle.size
  board.splice(0, board.length, ...Array.from({ length: puzzle.size }, () => Array(puzzle.size).fill(0)))
  cages.splice(0, cages.length, ...puzzle.cages)
  cageGrid.splice(0, cageGrid.length, ...puzzle.cageGrid.map((row) => [...row]))
  selected.value = null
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
  return findConflicts(board, size.value, cages)
})

const isFull = computed(() => board.length > 0 && board.every((row) => row.every((v) => v !== 0)))

function checkWin() {
  if (isFull.value && conflictSet.value.size === 0) {
    won.value = true
    stopTimer()
  }
}

function selectCell(row, col) {
  selected.value = { row, col }
}

function setValue(num) {
  if (!selected.value || won.value) return
  const { row, col } = selected.value
  board[row][col] = board[row][col] === num ? 0 : num
  checkWin()
}

function eraseValue() {
  if (!selected.value || won.value) return
  const { row, col } = selected.value
  board[row][col] = 0
}

function isAnchor(row, col) {
  const cage = cages[cageGrid[row][col]]
  return cage && cage.anchor[0] === row && cage.anchor[1] === col
}

function anchorLabel(row, col) {
  const cage = cages[cageGrid[row][col]]
  return cage ? cageLabel(cage) : ''
}

function cellClasses(row, col) {
  const key = `${row}-${col}`
  const sel = selected.value
  const sameSelection = sel && sel.row === row && sel.col === col
  const peer = sel && !sameSelection && (sel.row === row || sel.col === col)
  const sameNumber = sel && board[sel.row][sel.col] !== 0 && board[sel.row][sel.col] === board[row][col]
  const id = cageGrid[row][col]

  return {
    selected: sameSelection,
    peer,
    'same-number': sameNumber && !sameSelection,
    conflict: conflictSet.value.has(key),
    'cage-border-top': row === 0 || cageGrid[row - 1][col] !== id,
    'cage-border-bottom': row === size.value - 1 || cageGrid[row + 1][col] !== id,
    'cage-border-left': col === 0 || cageGrid[row][col - 1] !== id,
    'cage-border-right': col === size.value - 1 || cageGrid[row][col + 1] !== id,
  }
}
</script>

<template>
  <div class="kenken">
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
          @click="selectCell(r, c)"
        >
          <span v-if="isAnchor(r, c)" class="cage-label">{{ anchorLabel(r, c) }}</span>
          <span class="value">{{ val || '' }}</span>
        </button>
      </template>
    </div>

    <div class="numpad" :style="{ gridTemplateColumns: `repeat(${Math.min(size, 5)}, 1fr)` }">
      <button v-for="n in size" :key="n" class="num-btn" @click="setValue(n)">{{ n }}</button>
      <button class="num-btn erase" @click="eraseValue">⌫</button>
    </div>

    <p class="hint">Remplis chaque ligne et colonne avec 1-{{ size }} sans répétition, en respectant le calcul indiqué dans chaque zone.</p>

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
.kenken {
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
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0.5px solid var(--border);
  color: var(--text);
  background: transparent;
}

.cell .value {
  font-size: clamp(14px, 4vw, 20px);
  font-weight: 500;
}

.cage-label {
  position: absolute;
  top: 2px;
  left: 4px;
  font-size: clamp(8px, 2.4vw, 11px);
  font-weight: 700;
  color: var(--text-muted);
}

.cell.peer {
  background: color-mix(in srgb, var(--accent) 8%, transparent);
}

.cell.same-number {
  background: color-mix(in srgb, var(--accent) 18%, transparent);
}

.cell.selected {
  background: color-mix(in srgb, var(--accent) 35%, transparent);
}

.cell.conflict .value {
  color: var(--danger);
}

.cell.cage-border-top {
  border-top: 2px solid var(--text);
}

.cell.cage-border-bottom {
  border-bottom: 2px solid var(--text);
}

.cell.cage-border-left {
  border-left: 2px solid var(--text);
}

.cell.cage-border-right {
  border-right: 2px solid var(--text);
}

.numpad {
  width: min(94vw, 420px);
  display: grid;
  gap: 8px;
}

.num-btn {
  aspect-ratio: 1 / 1;
  border-radius: 12px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  font-size: 18px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.num-btn:active {
  transform: scale(0.94);
}

.num-btn.erase {
  color: var(--text-muted);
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
