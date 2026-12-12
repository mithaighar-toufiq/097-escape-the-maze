# #97 Escape the Maze — Beginner

A playable maze game: find your way from the top-left corner to the orange EXIT.

## Features
- Randomly generated perfect mazes (recursive-backtracker algorithm) — a new layout every time, always solvable
- 12 levels, maze grows from 9×9 up to 31×31
- Timer (starts on first move), step counter, win message
- Best time per level saved in `localStorage` on this device
- Controls: arrow keys / WASD, on-screen touch pad, and swipe on the board
- New maze, restart same maze, level up/down

## How to run
Double-click `index.html`. Works fully offline via `file://`.

## Tech
Single self-contained HTML file, inline CSS + vanilla JavaScript, Canvas 2D. No libraries, no CDN.

## Honest limitations
- Best times live in this browser's local storage — clearing site data erases them, and they do not sync between devices.
- The maze is a "perfect" maze (exactly one path, no loops), so wall-following always works.
- No enemies, keys or power-ups — it is a pure navigation race against your own best time.

Built by MITHAIGHAR TOUFIQ
