export const EMPTY = 0
export const A = 1
export const B = 2

export const DIFFICULTIES = {
  facile: { label: 'Facile', size: 6, clueRatio: 0.6 },
  moyen: { label: 'Moyen', size: 8, clueRatio: 0.5 },
  difficile: { label: 'Difficile', size: 10, clueRatio: 0.42 },
}

export function displayValue(v) {
  if (v === A) return '0'
  if (v === B) return '1'
  return ''
}

function emptyGrid(size) {
  return Array.from({ length: size }, () => Array(size).fill(EMPTY))
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function isRowUnique(grid, row, size) {
  for (let r = 0; r < size; r++) {
    if (r === row) continue
    if (grid[r].every((v, c) => v === grid[row][c])) return false
  }
  return true
}

function isColUnique(grid, col, size) {
  for (let c = 0; c < size; c++) {
    if (c === col) continue
    let same = true
    for (let r = 0; r < size; r++) {
      if (grid[r][c] !== grid[r][col]) {
        same = false
        break
      }
    }
    if (same) return false
  }
  return true
}

function isValidPlacement(grid, row, col, val, size) {
  grid[row][col] = val
  let ok = true

  for (let c = Math.max(0, col - 2); ok && c <= Math.min(size - 3, col); c++) {
    const [x, y, z] = [grid[row][c], grid[row][c + 1], grid[row][c + 2]]
    if (x !== EMPTY && x === y && y === z) ok = false
  }

  for (let r = Math.max(0, row - 2); ok && r <= Math.min(size - 3, row); r++) {
    const [x, y, z] = [grid[r][col], grid[r + 1][col], grid[r + 2][col]]
    if (x !== EMPTY && x === y && y === z) ok = false
  }

  const half = size / 2

  if (ok) {
    let countA = 0
    let countB = 0
    let full = true
    for (let c = 0; c < size; c++) {
      const v = grid[row][c]
      if (v === EMPTY) full = false
      else if (v === A) countA++
      else countB++
    }
    if (countA > half || countB > half) ok = false
    if (ok && full && !isRowUnique(grid, row, size)) ok = false
  }

  if (ok) {
    let countA = 0
    let countB = 0
    let full = true
    for (let r = 0; r < size; r++) {
      const v = grid[r][col]
      if (v === EMPTY) full = false
      else if (v === A) countA++
      else countB++
    }
    if (countA > half || countB > half) ok = false
    if (ok && full && !isColUnique(grid, col, size)) ok = false
  }

  grid[row][col] = EMPTY
  return ok
}

function findEmpty(grid, size) {
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === EMPTY) return [r, c]
    }
  }
  return null
}

function fillGrid(grid, size) {
  const spot = findEmpty(grid, size)
  if (!spot) return true
  const [row, col] = spot
  for (const val of shuffle([A, B])) {
    if (isValidPlacement(grid, row, col, val, size)) {
      grid[row][col] = val
      if (fillGrid(grid, size)) return true
      grid[row][col] = EMPTY
    }
  }
  return false
}

function hasUniqueSolution(grid, size) {
  let count = 0
  const working = grid.map((r) => [...r])

  function backtrack() {
    if (count >= 2) return
    const spot = findEmpty(working, size)
    if (!spot) {
      count++
      return
    }
    const [row, col] = spot
    for (const val of [A, B]) {
      if (count >= 2) break
      if (isValidPlacement(working, row, col, val, size)) {
        working[row][col] = val
        backtrack()
        working[row][col] = EMPTY
      }
    }
  }

  backtrack()
  return count === 1
}

export function generatePuzzle(difficulty = 'moyen') {
  const conf = DIFFICULTIES[difficulty] ?? DIFFICULTIES.moyen
  const { size, clueRatio } = conf

  const solution = emptyGrid(size)
  fillGrid(solution, size)

  const puzzle = solution.map((r) => [...r])
  const totalCells = size * size
  const totalClues = Math.round(totalCells * clueRatio)
  const totalToRemove = totalCells - totalClues
  const positions = shuffle([...Array(totalCells).keys()])
  let removed = 0

  for (const pos of positions) {
    if (removed >= totalToRemove) break
    const row = Math.floor(pos / size)
    const col = pos % size
    const backup = puzzle[row][col]
    if (backup === EMPTY) continue

    puzzle[row][col] = EMPTY
    if (hasUniqueSolution(puzzle, size)) {
      removed++
    } else {
      puzzle[row][col] = backup
    }
  }

  return { puzzle, solution, size }
}

export function findConflicts(grid, size) {
  const conflicts = new Set()
  const half = size / 2

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size - 2; c++) {
      const a = grid[r][c]
      const b = grid[r][c + 1]
      const cell = grid[r][c + 2]
      if (a !== EMPTY && a === b && b === cell) {
        conflicts.add(`${r}-${c}`)
        conflicts.add(`${r}-${c + 1}`)
        conflicts.add(`${r}-${c + 2}`)
      }
    }
  }

  for (let c = 0; c < size; c++) {
    for (let r = 0; r < size - 2; r++) {
      const a = grid[r][c]
      const b = grid[r + 1][c]
      const cell = grid[r + 2][c]
      if (a !== EMPTY && a === b && b === cell) {
        conflicts.add(`${r}-${c}`)
        conflicts.add(`${r + 1}-${c}`)
        conflicts.add(`${r + 2}-${c}`)
      }
    }
  }

  for (let r = 0; r < size; r++) {
    const countA = grid[r].filter((v) => v === A).length
    const countB = grid[r].filter((v) => v === B).length
    if (countA > half || countB > half) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c] !== EMPTY) conflicts.add(`${r}-${c}`)
      }
    }
  }

  for (let c = 0; c < size; c++) {
    let countA = 0
    let countB = 0
    for (let r = 0; r < size; r++) {
      if (grid[r][c] === A) countA++
      else if (grid[r][c] === B) countB++
    }
    if (countA > half || countB > half) {
      for (let r = 0; r < size; r++) {
        if (grid[r][c] !== EMPTY) conflicts.add(`${r}-${c}`)
      }
    }
  }

  for (let r1 = 0; r1 < size; r1++) {
    if (grid[r1].includes(EMPTY)) continue
    for (let r2 = r1 + 1; r2 < size; r2++) {
      if (grid[r2].includes(EMPTY)) continue
      if (grid[r1].every((v, i) => v === grid[r2][i])) {
        for (let c = 0; c < size; c++) {
          conflicts.add(`${r1}-${c}`)
          conflicts.add(`${r2}-${c}`)
        }
      }
    }
  }

  for (let c1 = 0; c1 < size; c1++) {
    const col1 = grid.map((row) => row[c1])
    if (col1.includes(EMPTY)) continue
    for (let c2 = c1 + 1; c2 < size; c2++) {
      const col2 = grid.map((row) => row[c2])
      if (col2.includes(EMPTY)) continue
      if (col1.every((v, i) => v === col2[i])) {
        for (let r = 0; r < size; r++) {
          conflicts.add(`${r}-${c1}`)
          conflicts.add(`${r}-${c2}`)
        }
      }
    }
  }

  return conflicts
}
