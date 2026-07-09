const SIZE = 9
const BOX = 3

export const DIFFICULTIES = {
  facile: { label: 'Facile', clues: 40 },
  moyen: { label: 'Moyen', clues: 32 },
  difficile: { label: 'Difficile', clues: 26 },
}

function emptyGrid() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0))
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function isValid(grid, row, col, num) {
  for (let i = 0; i < SIZE; i++) {
    if (grid[row][i] === num) return false
    if (grid[i][col] === num) return false
  }
  const boxRow = Math.floor(row / BOX) * BOX
  const boxCol = Math.floor(col / BOX) * BOX
  for (let r = 0; r < BOX; r++) {
    for (let c = 0; c < BOX; c++) {
      if (grid[boxRow + r][boxCol + c] === num) return false
    }
  }
  return true
}

function findEmpty(grid) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] === 0) return [r, c]
    }
  }
  return null
}

function fillGrid(grid) {
  const spot = findEmpty(grid)
  if (!spot) return true
  const [row, col] = spot
  const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])
  for (const num of nums) {
    if (isValid(grid, row, col, num)) {
      grid[row][col] = num
      if (fillGrid(grid)) return true
      grid[row][col] = 0
    }
  }
  return false
}

function hasUniqueSolution(grid) {
  let count = 0
  const working = grid.map((r) => [...r])

  function backtrack() {
    if (count >= 2) return
    const spot = findEmpty(working)
    if (!spot) {
      count++
      return
    }
    const [row, col] = spot
    for (let num = 1; num <= 9 && count < 2; num++) {
      if (isValid(working, row, col, num)) {
        working[row][col] = num
        backtrack()
        working[row][col] = 0
      }
    }
  }

  backtrack()
  return count === 1
}

export function generatePuzzle(difficulty = 'moyen') {
  const clues = DIFFICULTIES[difficulty]?.clues ?? DIFFICULTIES.moyen.clues

  const solution = emptyGrid()
  fillGrid(solution)

  const puzzle = solution.map((r) => [...r])
  const positions = shuffle([...Array(81).keys()])
  const totalToRemove = 81 - clues
  let removed = 0

  for (const pos of positions) {
    if (removed >= totalToRemove) break
    const row = Math.floor(pos / 9)
    const col = pos % 9
    const backup = puzzle[row][col]
    if (backup === 0) continue

    puzzle[row][col] = 0
    if (hasUniqueSolution(puzzle)) {
      removed++
    } else {
      puzzle[row][col] = backup
    }
  }

  return { puzzle, solution }
}
