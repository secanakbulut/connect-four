// connect four
// 7 cols, 6 rows. red = 1, yellow = 2, empty = 0.
// AI plays yellow. minimax + alpha-beta, depth set by difficulty.

const COLS = 7;
const ROWS = 6;
const RED = 1;
const YEL = 2;

const boardEl = document.getElementById('board');
const hoverEl = document.getElementById('hover');
const statusEl = document.getElementById('status');
const modeEl = document.getElementById('mode');
const diffEl = document.getElementById('difficulty');
const resetBtn = document.getElementById('reset');

let board = [];        // board[row][col], row 0 = top
let current = RED;
let gameOver = false;
let busy = false;      // lock during AI think / animation

function newGame() {
  board = [];
  for (let r = 0; r < ROWS; r++) {
    board.push(new Array(COLS).fill(0));
  }
  current = RED;
  gameOver = false;
  busy = false;
  render();
  updateStatus();
}

function render() {
  boardEl.innerHTML = '';
  hoverEl.innerHTML = '';

  for (let c = 0; c < COLS; c++) {
    const h = document.createElement('div');
    h.className = 'hover-cell';
    h.dataset.col = c;
    hoverEl.appendChild(h);
  }

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell hot';
      cell.dataset.row = r;
      cell.dataset.col = c;
      cell.addEventListener('click', () => handleClick(c));
      cell.addEventListener('mouseenter', () => showHover(c));
      cell.addEventListener('mouseleave', clearHover);
      const v = board[r][c];
      if (v) {
        const chip = document.createElement('div');
        chip.className = 'chip ' + (v === RED ? 'red' : 'yellow');
        cell.appendChild(chip);
      }
      boardEl.appendChild(cell);
    }
  }
}

function showHover(col) {
  if (gameOver || busy) return;
  if (modeEl.value === 'ai' && current === YEL) return;
  clearHover();
  const cell = hoverEl.children[col];
  if (cell) cell.classList.add(current === RED ? 'show-red' : 'show-yellow');
}

function clearHover() {
  for (const c of hoverEl.children) {
    c.classList.remove('show-red', 'show-yellow');
  }
}

function updateStatus(msg) {
  if (msg) { statusEl.textContent = msg; return; }
  statusEl.textContent = (current === RED ? 'red' : 'yellow') + ' to move';
}

function lowestEmpty(b, col) {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (b[r][col] === 0) return r;
  }
  return -1;
}

function handleClick(col) {
  if (gameOver || busy) return;
  if (modeEl.value === 'ai' && current === YEL) return;
  dropAndContinue(col);
}

function dropAndContinue(col) {
  const row = lowestEmpty(board, col);
  if (row < 0) return;
  busy = true;
  clearHover();
  board[row][col] = current;
  render();
  animateChip(row, col, () => {
    const win = findWin(board, current);
    if (win) {
      gameOver = true;
      highlightWin(win);
      updateStatus((current === RED ? 'red' : 'yellow') + ' wins');
      busy = false;
      return;
    }
    if (isFull(board)) {
      gameOver = true;
      updateStatus('draw');
      busy = false;
      return;
    }
    current = current === RED ? YEL : RED;
    updateStatus();
    busy = false;
    if (modeEl.value === 'ai' && current === YEL && !gameOver) {
      busy = true;
      setTimeout(aiMove, 200);
    }
  });
}

function animateChip(row, col, done) {
  // chip animation is purely CSS keyframe; we just adjust the start point
  // so chips dropping into lower rows look like they fall further.
  const idx = row * COLS + col;
  const cell = boardEl.children[idx];
  const chip = cell.querySelector('.chip');
  if (chip) {
    chip.style.setProperty('--drop-from', `-${(row + 1) * 110}%`);
  }
  setTimeout(done, 450);
}

function highlightWin(cells) {
  for (const [r, c] of cells) {
    const idx = r * COLS + c;
    const chip = boardEl.children[idx].querySelector('.chip');
    if (chip) chip.classList.add('win');
  }
}

function aiMove() {
  const depth = parseInt(diffEl.value, 10);
  const move = bestMove(board, depth);
  if (move == null) { busy = false; return; }
  busy = false;
  dropAndContinue(move);
}

resetBtn.addEventListener('click', newGame);
modeEl.addEventListener('change', newGame);
diffEl.addEventListener('change', newGame);

// ---- game logic ----

function isFull(b) {
  for (let c = 0; c < COLS; c++) if (b[0][c] === 0) return false;
  return true;
}

function findWin(b, p) {
  // returns array of 4 cells if p has 4-in-a-row, else null
  const dirs = [[0,1],[1,0],[1,1],[1,-1]];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (b[r][c] !== p) continue;
      for (const [dr, dc] of dirs) {
        const cells = [[r,c]];
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) break;
          if (b[nr][nc] !== p) break;
          cells.push([nr, nc]);
        }
        if (cells.length === 4) return cells;
      }
    }
  }
  return null;
}

function legalMoves(b) {
  const moves = [];
  // center-out order helps alpha-beta prune more
  const order = [3, 2, 4, 1, 5, 0, 6];
  for (const c of order) {
    if (b[0][c] === 0) moves.push(c);
  }
  return moves;
}

function makeMove(b, col, p) {
  const r = lowestEmpty(b, col);
  if (r < 0) return -1;
  b[r][col] = p;
  return r;
}

function undoMove(b, col, row) {
  b[row][col] = 0;
}

// heuristic: count windows of 4. own pieces score, opponent pieces score negative.
// no opponent piece in window = good for me. mixed window = neutral.
function evalWindow(win, p) {
  let mine = 0, theirs = 0;
  const opp = p === RED ? YEL : RED;
  for (const v of win) {
    if (v === p) mine++;
    else if (v === opp) theirs++;
  }
  if (mine && theirs) return 0;
  if (mine === 4) return 100000;
  if (theirs === 4) return -100000;
  if (mine === 3) return 50;
  if (mine === 2) return 5;
  if (theirs === 3) return -80;   // block their threes harder than chase our threes
  if (theirs === 2) return -4;
  return 0;
}

function evaluate(b, p) {
  let score = 0;
  // small bonus for center column control
  for (let r = 0; r < ROWS; r++) {
    if (b[r][3] === p) score += 3;
    else if (b[r][3] !== 0) score -= 3;
  }
  // horizontal
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const w = [b[r][c], b[r][c+1], b[r][c+2], b[r][c+3]];
      score += evalWindow(w, p);
    }
  }
  // vertical
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r <= ROWS - 4; r++) {
      const w = [b[r][c], b[r+1][c], b[r+2][c], b[r+3][c]];
      score += evalWindow(w, p);
    }
  }
  // diag down-right
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const w = [b[r][c], b[r+1][c+1], b[r+2][c+2], b[r+3][c+3]];
      score += evalWindow(w, p);
    }
  }
  // diag up-right
  for (let r = 3; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      const w = [b[r][c], b[r-1][c+1], b[r-2][c+2], b[r-3][c+3]];
      score += evalWindow(w, p);
    }
  }
  return score;
}

function minimax(b, depth, alpha, beta, maximizing, aiPlayer) {
  const opp = aiPlayer === RED ? YEL : RED;

  // terminal check
  if (findWin(b, aiPlayer)) return [null, 1000000 + depth];
  if (findWin(b, opp)) return [null, -1000000 - depth];
  if (isFull(b) || depth === 0) return [null, evaluate(b, aiPlayer)];

  const moves = legalMoves(b);
  let bestCol = moves[0];

  if (maximizing) {
    let value = -Infinity;
    for (const col of moves) {
      const row = makeMove(b, col, aiPlayer);
      const [, score] = minimax(b, depth - 1, alpha, beta, false, aiPlayer);
      undoMove(b, col, row);
      if (score > value) {
        value = score;
        bestCol = col;
      }
      alpha = Math.max(alpha, value);
      if (alpha >= beta) break;
    }
    return [bestCol, value];
  } else {
    let value = Infinity;
    for (const col of moves) {
      const row = makeMove(b, col, opp);
      const [, score] = minimax(b, depth - 1, alpha, beta, true, aiPlayer);
      undoMove(b, col, row);
      if (score < value) {
        value = score;
        bestCol = col;
      }
      beta = Math.min(beta, value);
      if (alpha >= beta) break;
    }
    return [bestCol, value];
  }
}

function bestMove(b, depth) {
  // copy is unnecessary since we make/undo, but keep it explicit
  const [col] = minimax(b, depth, -Infinity, Infinity, true, YEL);
  return col;
}

newGame();
