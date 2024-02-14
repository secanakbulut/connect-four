// connect four. red vs yellow, two-player local. detects 4-in-a-row in
// horizontal, vertical, and both diagonals. chips drop with an animation.

const COLS = 7;
const ROWS = 6;
const RED = 1;
const YEL = 2;

const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const resetBtn = document.getElementById('reset');

let board = [];
let current = RED;
let gameOver = false;
let busy = false;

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
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.addEventListener('click', () => handleClick(c));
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
  const row = lowestEmpty(board, col);
  if (row < 0) return;
  busy = true;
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
  });
}

function animateChip(row, col, done) {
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

function isFull(b) {
  for (let c = 0; c < COLS; c++) if (b[0][c] === 0) return false;
  return true;
}

function findWin(b, p) {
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

resetBtn.addEventListener('click', newGame);

newGame();
