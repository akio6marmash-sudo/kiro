# Design Document

## Overview

Flappy Kiro is a single-page, canvas-based endless scroller with no build step and no dependencies. `app/index.html` loads `app/game.js` (plain script) and draws everything on one `<canvas>`. The Score_Bar is drawn on the canvas below the play area, matching img/example-ui.png. Assets are loaded by relative path (`assets/ghosty.png`, `assets/jump.wav`, `assets/game_over.wav`).

Serving: the page must be reachable at `/app/` on port 8081. Because `app/` already exists in the workspace root, run `python3 -m http.server 8081` from the workspace root and open `/app/`.

Key decisions:
- Plain JS and canvas: smallest setup that meets "runs from app/index.html" (Req 5.3).
- Fixed-step logic inside a `requestAnimationFrame` loop: simple and predictable.
- High score kept in memory and mirrored to `localStorage` so it survives reloads (small addition; drop it if unwanted).
- Tuning values (gravity, jump strength, pipe speed, gap size, spawn interval) are constants at the top of `game.js`, chosen during implementation.

## Architecture

```mermaid
stateDiagram-v2
    [*] --> Ready
    Ready --> Playing: input
    Playing --> GameOver: collision
    GameOver --> Playing: input (reset)
```

Each frame: `update()` (only while Playing) then `draw()`.

```mermaid
flowchart LR
    Input[Space / click] --> Update
    Loop[requestAnimationFrame] --> Update --> Draw
    Update --> Audio[jump / game over sounds]
```

## Components and Interfaces

All in `app/game.js`:

- `state`: `'ready' | 'playing' | 'over'`.
- `handleInput()`: in `ready` starts the round; in `playing` calls `flap()`; in `over` calls `reset()` and starts a new round. Bound to the space key and to `click` on the canvas (Req 1.1, 3.3).
- `flap()`: sets the Ghost's vertical velocity upward and plays `jump.wav` (Req 1.1, 1.3).
- `update()`: applies gravity to the Ghost (Req 1.2), moves pipes left (Req 2.1), spawns a Pipe_Pair at the right edge with a random gap position when the spawn distance is reached (Req 2.2), removes pipes past the left edge (Req 2.3), increments the score when a pipe's right edge passes the Ghost (Req 4.1), and checks collisions.
- `collides()`: true if the Ghost rectangle overlaps a pipe rectangle, reaches the ground, or goes above the top edge (Req 3.1).
- `endRound()`: sets state to `over`, plays `game_over.wav`, updates high score if exceeded (Req 3.2, 4.3).
- `draw()`: sky, clouds, pipes with darker caps, ground, Ghost sprite, "Game Over / press to restart" text when over, and the Score_Bar text `Score: N | High: N` in a dark footer (Req 4.2, 5.1, 5.2).

## Data Models

```js
ghost = { x, y, vy, w, h }
pipe  = { x, gapY, scored }   // gap size and pipe width are constants
clouds = [{ x, y, scale }]    // static decoration
score, highScore              // numbers
```

## Error Handling

Asset failure handling is out of scope. Audio `play()` rejections (e.g. blocked before first user gesture) are caught and ignored so the game never stops. Sounds are rewound (`currentTime = 0`) before playing so rapid jumps retrigger.

## Testing Strategy

Property-based testing does not apply: the game is canvas rendering and input/audio side effects, with no meaningful universal properties beyond simple examples, and tests are optional for this workshop. Verification is manual in the browser at `/app/`:
- Space/click makes the Ghost rise with the jump sound; it falls otherwise.
- Pipes scroll, vary in gap position, and disappear off the left edge.
- Hitting a pipe, the ground, or the top ends the round with the game-over sound; the next input restarts.
- Score increments per pipe passed; the footer shows `Score: N | High: N` and the high score updates.
