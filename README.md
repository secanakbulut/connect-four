# connect-four

![](docs/screenshot.png)

Classic connect four in the browser. Click a column, the chip drops, first to four in a row wins. You can play locally with a friend or against a small minimax AI.

I built this in a few sittings. The game itself is the easy part, what I actually wanted to mess with was the AI search.

## How the AI thinks

Standard minimax with alpha-beta pruning. The AI looks ahead a few plies and picks the move that leads to the best position assuming the opponent also plays well.

For non-terminal positions, the heuristic slides a 4-cell window across every row, column, and both diagonals. Each window scores something based on what is inside it:

- 4 of mine: huge positive (already a win)
- 3 of mine, 1 empty: +50
- 2 of mine, 2 empty: +5
- 3 of theirs, 1 empty: -80 (block harder than push)
- 2 of theirs, 2 empty: -4
- mixed window: 0, neither side can complete it

Plus a small bonus for owning the center column, since the center is part of more winning windows than any other column.

Difficulty is just the search depth: 1 for easy, 3 for medium, 4 for hard. Hard takes a beat to think on a tight board, that is alpha-beta still doing real work.

Move ordering goes center-outwards (3, 2, 4, 1, 5, 0, 6). It does not change the answer but it makes pruning kick in earlier so search is faster.

## What it does

- 7 by 6 board, click a column to drop
- chips fall with a small animation, distance scales with how far they drop
- toggle between local two-player and vs AI
- three difficulties (easy, medium, hard)
- detects horizontal, vertical, and both diagonals
- highlights the winning four when the game ends
- draw detection when the board fills

## Running it

No build step. Open the html file.

```
git clone https://github.com/secanakbulut/connect-four.git
cd connect-four
open index.html
```

## Files

- `index.html` markup and controls
- `style.css` board, chip drop animation, layout
- `game.js` game state, win detection, minimax, evaluation

## Stack

Vanilla HTML, CSS, JS. No dependencies.

## License

PolyForm Noncommercial 1.0.0. Personal and hobby use is fine, no commercial use.
