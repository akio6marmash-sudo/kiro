# Implementation Plan: Flappy Kiro

## Overview

Build a plain JavaScript canvas game in `app/`: `index.html` loads `game.js`. Work proceeds incrementally: page and loop, ghost and input, pipes, collisions and scoring, then visuals polish. No tests are added because `tests/` does not exist.

## Tasks

- [x] 1. Create page, canvas and game loop
  - Create `app/index.html` with a canvas and a `<script src="game.js">` using relative paths
  - Create `app/game.js` with constants, state (`ready`/`playing`/`over`), asset loading (`assets/ghosty.png`, `assets/jump.wav`, `assets/game_over.wav`), and a `requestAnimationFrame` loop calling `update()` and `draw()`
  - Draw the light blue sky, white clouds and ground
  - _Requirements: 5.1, 5.2, 5.3_

- [x] 2. Implement ghost control
  - [x] 2.1 Add ghost physics and input
    - Add `ghost` model, gravity, and `flap()` that plays `jump.wav` (rewind first, ignore `play()` rejections)
    - Add `handleInput()` bound to the space key and canvas click; draw the Ghost with `ghosty.png`
    - _Requirements: 1.1, 1.2, 1.3, 5.1_

- [x] 3. Implement pipes
  - [x] 3.1 Add pipe spawning, scrolling and removal
    - Spawn Pipe_Pairs at the right edge with random gap positions, move them left, remove them past the left edge
    - Draw green pipes with darker caps
    - _Requirements: 2.1, 2.2, 2.3, 5.2_

- [x] 4. Implement collision, game over and scoring
  - [x] 4.1 Add collision detection and round end
    - Implement `collides()` for pipes, ground and top edge; `endRound()` plays `game_over.wav`
    - Next input after game over resets and starts a new round; draw "Game Over" text
    - _Requirements: 3.1, 3.2, 3.3_

  - [x] 4.2 Add score, high score and Score_Bar
    - Increment score when the Ghost passes a pipe; update high score (mirrored to `localStorage`)
    - Draw the dark footer bar with `Score: N | High: N`
    - _Requirements: 4.1, 4.2, 4.3_

- [x] 5. Final checkpoint
  - No tests exist in `tests/`; mark done and continue.

## Notes

- Serve from the workspace root with `python3 -m http.server 8081` and open `/app/`.
- Tuning values (gravity, speeds, gap size) are chosen during implementation.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["3.1"] },
    { "id": 3, "tasks": ["4.1"] },
    { "id": 4, "tasks": ["4.2"] },
    { "id": 5, "tasks": ["5"] }
  ]
}
```
