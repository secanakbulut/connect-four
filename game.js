// connect four, basic version. red and yellow take turns. click a column.
// no win detection yet, no ai.

const COLS = 7;
const ROWS = 6;
const RED = 1;
const YEL = 2;

const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const resetBtn = document.getElementById('reset');

let board = [];
let current = RED;

function newGame() {
  board = [];
  for (let r = 0; r < ROWS; r++) {
    board.push(new Array(COLS).fill(0));
  }
  current = RED;
  render();
  statusEl.textContent = 'red to move';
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

function lowestEmpty(col) {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r][col] === 0) return r;
  }
  return -1;
}

function handleClick(col) {
  const row = lowestEmpty(col);
  if (row < 0) return;
  board[row][col] = current;
  current = current === RED ? YEL : RED;
  render();
  statusEl.textContent = (current === RED ? 'red' : 'yellow') + ' to move';
}

resetBtn.addEventListener('click', newGame);

newGame();
