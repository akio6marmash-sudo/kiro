# Requirements Document

## Introduction

Flappy Kiro is a retro, browser-based endless scroller. The player guides a ghost character through gaps in green pipes. The look follows img/example-ui.png: a light blue sketchy sky with white clouds, green pipes with darker caps, and a dark footer bar showing "Score: N | High: N".

## Glossary

- **Game**: The Flappy Kiro browser application, served from app/index.html.
- **Ghost**: The player character, drawn with app/assets/ghosty.png.
- **Pipe_Pair**: A top pipe and a bottom pipe with a gap between them.
- **Score_Bar**: The footer bar below the play area that shows the current score and high score.

## Requirements

### Requirement 1: Ghost control

**User Story:** As a player, I want to control the ghost with a single input, so that I can fly through the pipes.

#### Acceptance Criteria

1. WHEN the player presses the space key or clicks the play area, THE Game SHALL make the Ghost rise.
2. WHILE the player gives no input, THE Game SHALL make the Ghost fall.
3. WHEN the Ghost rises, THE Game SHALL play app/assets/jump.wav.

### Requirement 2: Endless pipes

**User Story:** As a player, I want an endless stream of pipes, so that the game keeps going as long as I survive.

#### Acceptance Criteria

1. WHILE a round is in progress, THE Game SHALL scroll Pipe_Pairs from right to left.
2. WHILE a round is in progress, THE Game SHALL spawn new Pipe_Pairs with varying gap positions.
3. WHEN a Pipe_Pair leaves the left edge of the play area, THE Game SHALL remove the Pipe_Pair.

### Requirement 3: Collision and game over

**User Story:** As a player, I want to lose when I hit something, so that the game has a challenge.

#### Acceptance Criteria

1. IF the Ghost touches a pipe, the ground, or the top edge of the play area, THEN THE Game SHALL end the round.
2. WHEN the round ends, THE Game SHALL play app/assets/game_over.wav.
3. WHEN the round ends, THE Game SHALL offer a restart on the next player input.

### Requirement 4: Scoring

**User Story:** As a player, I want to see my score and high score, so that I can track my progress.

#### Acceptance Criteria

1. WHEN the Ghost passes a Pipe_Pair, THE Game SHALL increase the score by one.
2. THE Score_Bar SHALL display the text "Score: N | High: N" with the current score and high score.
3. WHEN the score exceeds the high score, THE Game SHALL update the high score.

### Requirement 5: Retro look

**User Story:** As a player, I want the game to look like the reference screenshot, so that it has a retro feel.

#### Acceptance Criteria

1. THE Game SHALL draw the Ghost using app/assets/ghosty.png.
2. THE Game SHALL draw a light blue sky background with white clouds and green pipes with darker caps.
3. THE Game SHALL run from app/index.html with relative asset paths.
