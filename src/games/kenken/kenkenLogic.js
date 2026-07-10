export const DIFFICULTIES = {
  facile: { label: 'Facile', size: 4, maxCageSize: 3 },
  moyen: { label: 'Moyen', size: 5, maxCageSize: 4 },
  difficile: { label: 'Difficile', size: 6, maxCageSize: 4 },
}

const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function transpose(grid) {
  return grid[0].map((_, c) => grid.map((row) => row[c]))
}

function generateLatinSquare(size) {
  let grid = Array.from({ length: size }, (_, r) => Array.from({ length: size }, (_, c) => (r + c) % size))
  shuffle(grid)
  grid = transpose(grid)
  shuffle(grid)
  grid = transpose(grid)
  const labels = shuffle([...Array(size).keys()])
  return grid.map((row) => row.map((v) => labels[v] + 1))
}

function allCells(size) {
  const cells = []
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) cells.push([r, c])
  }
  return cells
}

function pickCageSize(maxAllowed) {
  const weights = { 1: 1, 2: 4, 3: 3, 4: 2, 5: 1 }
  const candidates = []
  for (let s = 1; s <= maxAllowed; s++) {
    const w = weights[s] ?? 1
    for (let i = 0; i < w; i++) candidates.push(s)
  }
  return candidates[Math.floor(Math.random() * candidates.length)]
}

function generateCageRegions(size, maxCageSize) {
  const assigned = Array.from({ length: size }, () => Array(size).fill(false))
  const regions = []
  const order = shuffle(allCells(size))

  for (const [r, c] of order) {
    if (assigned[r][c]) continue
    const cageCells = [[r, c]]
    assigned[r][c] = true
    const targetSize = pickCageSize(Math.min(maxCageSize, size))

    while (cageCells.length < targetSize) {
      const neighbors = []
      for (const [cr, cc] of cageCells) {
        for (const [dr, dc] of DIRS) {
          const nr = cr + dr
          const nc = cc + dc
          if (nr >= 0 && nr < size && nc >= 0 && nc < size && !assigned[nr][nc]) neighbors.push([nr, nc])
        }
      }
      if (!neighbors.length) break
      const [nr, nc] = neighbors[Math.floor(Math.random() * neighbors.length)]
      assigned[nr][nc] = true
      cageCells.push([nr, nc])
    }
    regions.push(cageCells)
  }
  return regions
}

function pickOperation(values) {
  if (values.length === 1) return { op: null, target: values[0] }

  if (values.length === 2) {
    const [a, b] = values
    const max = Math.max(a, b)
    const min = Math.min(a, b)
    const options = [
      { op: '+', target: a + b },
      { op: '×', target: a * b },
      { op: '-', target: max - min },
    ]
    if (max % min === 0) options.push({ op: '÷', target: max / min })
    return options[Math.floor(Math.random() * options.length)]
  }

  const sum = values.reduce((s, v) => s + v, 0)
  const product = values.reduce((p, v) => p * v, 1)
  const options = [{ op: '+', target: sum }]
  if (product <= 720) options.push({ op: '×', target: product })
  return options[Math.floor(Math.random() * options.length)]
}

function buildCage(id, cells, solution) {
  const values = cells.map(([r, c]) => solution[r][c])
  const { op, target } = pickOperation(values)
  const anchor = cells.reduce((best, cell) => (cell[0] < best[0] || (cell[0] === best[0] && cell[1] < best[1]) ? cell : best))
  return { id, cells, op, target, anchor }
}

function buildCageGrid(size, cageCellsList) {
  const grid = Array.from({ length: size }, () => Array(size).fill(-1))
  cageCellsList.forEach((cells, id) => {
    cells.forEach(([r, c]) => {
      grid[r][c] = id
    })
  })
  return grid
}

function cageValues(cage, grid) {
  return cage.cells.map(([r, c]) => grid[r][c])
}

function checkCagePartial(cage, grid) {
  const values = cageValues(cage, grid).filter((v) => v !== 0)
  if (!values.length) return true
  const complete = values.length === cage.cells.length

  if (cage.op === null) return !complete || values[0] === cage.target

  if (cage.op === '+') {
    const sum = values.reduce((s, v) => s + v, 0)
    return complete ? sum === cage.target : sum < cage.target
  }

  if (cage.op === '×') {
    const product = values.reduce((p, v) => p * v, 1)
    return complete ? product === cage.target : cage.target % product === 0
  }

  if (!complete) return true
  const [a, b] = values
  const max = Math.max(a, b)
  const min = Math.min(a, b)
  return cage.op === '-' ? max - min === cage.target : min !== 0 && max % min === 0 && max / min === cage.target
}

function countSolutions(size, cages, cageGrid, limit, nodeBudget) {
  const grid = Array.from({ length: size }, () => Array(size).fill(0))
  const rowUsed = Array.from({ length: size }, () => new Set())
  const colUsed = Array.from({ length: size }, () => new Set())
  let count = 0
  let nodes = 0
  let aborted = false

  function backtrack(pos) {
    if (count >= limit || aborted) return
    nodes++
    if (nodes > nodeBudget) {
      aborted = true
      return
    }
    if (pos === size * size) {
      count++
      return
    }
    const r = Math.floor(pos / size)
    const c = pos % size
    for (let val = 1; val <= size; val++) {
      if (rowUsed[r].has(val) || colUsed[c].has(val)) continue
      grid[r][c] = val
      const cage = cages[cageGrid[r][c]]
      if (checkCagePartial(cage, grid)) {
        rowUsed[r].add(val)
        colUsed[c].add(val)
        backtrack(pos + 1)
        rowUsed[r].delete(val)
        colUsed[c].delete(val)
      }
      grid[r][c] = 0
      if (count >= limit || aborted) return
    }
  }

  backtrack(0)
  return aborted ? -1 : count
}

export function generatePuzzle(difficulty = 'moyen') {
  const conf = DIFFICULTIES[difficulty] ?? DIFFICULTIES.moyen
  const { size, maxCageSize } = conf

  let fallback = null
  for (let attempt = 0; attempt < 25; attempt++) {
    const solution = generateLatinSquare(size)
    const cageCellsList = generateCageRegions(size, maxCageSize)
    const cages = cageCellsList.map((cells, id) => buildCage(id, cells, solution))
    const cageGrid = buildCageGrid(size, cageCellsList)

    if (!fallback) fallback = { size, solution, cages, cageGrid }

    const solutions = countSolutions(size, cages, cageGrid, 2, 120000)
    if (solutions === 1) return { size, solution, cages, cageGrid }
  }
  return fallback
}

export function cageLabel(cage) {
  return cage.op ? `${cage.target}${cage.op}` : `${cage.target}`
}

export function findConflicts(grid, size, cages) {
  const conflicts = new Set()

  for (let r = 0; r < size; r++) {
    const seen = new Map()
    for (let c = 0; c < size; c++) {
      const v = grid[r][c]
      if (!v) continue
      if (seen.has(v)) {
        conflicts.add(`${r}-${c}`)
        conflicts.add(`${r}-${seen.get(v)}`)
      } else {
        seen.set(v, c)
      }
    }
  }

  for (let c = 0; c < size; c++) {
    const seen = new Map()
    for (let r = 0; r < size; r++) {
      const v = grid[r][c]
      if (!v) continue
      if (seen.has(v)) {
        conflicts.add(`${r}-${c}`)
        conflicts.add(`${seen.get(v)}-${c}`)
      } else {
        seen.set(v, r)
      }
    }
  }

  for (const cage of cages) {
    const values = cage.cells.map(([r, c]) => grid[r][c])
    if (values.some((v) => v === 0)) continue

    let ok
    if (cage.op === null) {
      ok = values[0] === cage.target
    } else if (cage.op === '+') {
      ok = values.reduce((s, v) => s + v, 0) === cage.target
    } else if (cage.op === '×') {
      ok = values.reduce((p, v) => p * v, 1) === cage.target
    } else {
      const [a, b] = values
      const max = Math.max(a, b)
      const min = Math.min(a, b)
      ok = cage.op === '-' ? max - min === cage.target : max / min === cage.target
    }

    if (!ok) {
      for (const [r, c] of cage.cells) conflicts.add(`${r}-${c}`)
    }
  }

  return conflicts
}
