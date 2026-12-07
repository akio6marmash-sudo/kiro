'use strict';

// ---- Constants ----
const WIDTH = 480;
const HEIGHT = 640;
const FOOTER_HEIGHT = 40;
const GROUND_HEIGHT = 60;
const PLAY_HEIGHT = HEIGHT - FOOTER_HEIGHT;
const GROUND_Y = PLAY_HEIGHT - GROUND_HEIGHT;
const SKY_COLOR = '#87ceeb';
const GROUND_COLOR = '#ded895';
const GROUND_EDGE_COLOR = '#73bf2e';
const GRAVITY = 0.45;
const FLAP_VELOCITY = -7.5;
const GHOST_W = 40;
const GHOST_H = 40;
const PIPE_W = 70;
const PIPE_GAP = 160;
const PIPE_SPEED = 2.5;
const PIPE_SPACING = 220; // horizontal distance between spawns
const PIPE_MIN_TOP = 60; // min height of top pipe / min space above ground
const PIPE_CAP_H = 24;
const PIPE_CAP_OVERHANG = 4;
const PIPE_COLOR = '#73bf2e';
const PIPE_CAP_COLOR = '#4a8a1c';

// ---- State ----
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let state = 'ready'; // 'ready' | 'playing' | 'over'

const ghost = { x: 100, y: PLAY_HEIGHT / 2 - GHOST_H / 2, vy: 0, w: GHOST_W, h: GHOST_H };

let pipes = []; // { x, gapY, scored } where gapY is the top of the gap

let score = 0;
let highScore = 0;
try {
  highScore = parseInt(localStorage.getItem('flappyKiroHigh'), 10) || 0;
} catch (e) { /* localStorage unavailable */ }

function saveHighScore() {
  try { localStorage.setItem('flappyKiroHigh', String(highScore)); } catch (e) { /* ignore */ }
}

function spawnPipe() {
  const minY = PIPE_MIN_TOP;
  const maxY = GROUND_Y - PIPE_GAP - PIPE_MIN_TOP;
  const gapY = minY + Math.random() * (maxY - minY);
  pipes.push({ x: WIDTH, gapY, scored: false });
}

const clouds = [
  { x: 40, y: 80, scale: 1 },
  { x: 250, y: 150, scale: 1.4 },
  { x: 400, y: 60, scale: 0.8 },
  { x: 140, y: 260, scale: 1.1 },
  { x: 360, y: 320, scale: 0.9 },
];

// ---- Assets ----
const ghostImg = new Image();
ghostImg.src = 'assets/ghosty.png';
const jumpSound = new Audio('assets/jump.wav');
const gameOverSound = new Audio('assets/game_over.wav');

// ---- Input ----
function flap() {
  ghost.vy = FLAP_VELOCITY;
  jumpSound.currentTime = 0;
  const p = jumpSound.play();
  if (p && p.catch) p.catch(() => {});
}

function reset() {
  ghost.y = PLAY_HEIGHT / 2 - GHOST_H / 2;
  ghost.vy = 0;
  pipes = [];
  score = 0;
}

function collides() {
  if (ghost.y < 0 || ghost.y + ghost.h > GROUND_Y) return true;
  return pipes.some((p) => {
    const overlapsX = ghost.x + ghost.w > p.x && ghost.x < p.x + PIPE_W;
    const inGap = ghost.y >= p.gapY && ghost.y + ghost.h <= p.gapY + PIPE_GAP;
    return overlapsX && !inGap;
  });
}

function endRound() {
  state = 'over';
  gameOverSound.currentTime = 0;
  const p = gameOverSound.play();
  if (p && p.catch) p.catch(() => {});
}

function handleInput() {
  if (state === 'over') {
    reset();
    state = 'playing';
  } else if (state === 'ready') {
    state = 'playing';
  }
  flap();
}

document.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    if (!e.repeat) handleInput();
  }
});
canvas.addEventListener('click', handleInput);

// ---- Loop ----
function update() {
  if (state !== 'playing') return;
  ghost.vy += GRAVITY;
  ghost.y += ghost.vy;

  pipes.forEach((p) => { p.x -= PIPE_SPEED; });
  pipes = pipes.filter((p) => p.x + PIPE_W > 0);
  const last = pipes[pipes.length - 1];
  if (!last || last.x <= WIDTH - PIPE_SPACING) spawnPipe();

  pipes.forEach((p) => {
    if (!p.scored && p.x + PIPE_W < ghost.x) {
      p.scored = true;
      score += 1;
      if (score > highScore) {
        highScore = score;
        saveHighScore();
      }
    }
  });

  if (collides()) endRound();
}

function drawPipeRect(x, y, h, capAtBottom) {
  ctx.fillStyle = PIPE_COLOR;
  ctx.fillRect(x, y, PIPE_W, h);
  const capY = capAtBottom ? y + h - PIPE_CAP_H : y;
  ctx.fillStyle = PIPE_CAP_COLOR;
  ctx.fillRect(x - PIPE_CAP_OVERHANG, capY, PIPE_W + PIPE_CAP_OVERHANG * 2, PIPE_CAP_H);
}

function drawPipe(p) {
  drawPipeRect(p.x, 0, p.gapY, true);
  const bottomY = p.gapY + PIPE_GAP;
  drawPipeRect(p.x, bottomY, GROUND_Y - bottomY, false);
}

function drawCloud(c) {
  const s = c.scale;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(c.x, c.y, 20 * s, 0, Math.PI * 2);
  ctx.arc(c.x + 25 * s, c.y - 10 * s, 26 * s, 0, Math.PI * 2);
  ctx.arc(c.x + 52 * s, c.y, 20 * s, 0, Math.PI * 2);
  ctx.rect(c.x, c.y, 52 * s, 20 * s);
  ctx.fill();
}

function draw() {
  ctx.fillStyle = SKY_COLOR;
  ctx.fillRect(0, 0, WIDTH, PLAY_HEIGHT);
  clouds.forEach(drawCloud);
  pipes.forEach(drawPipe);

  ctx.fillStyle = GROUND_COLOR;
  ctx.fillRect(0, GROUND_Y, WIDTH, GROUND_HEIGHT);
  ctx.fillStyle = GROUND_EDGE_COLOR;
  ctx.fillRect(0, GROUND_Y, WIDTH, 8);

  ctx.drawImage(ghostImg, ghost.x, ghost.y, ghost.w, ghost.h);

  if (state === 'over') {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(0, PLAY_HEIGHT / 2 - 70, WIDTH, 130);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px monospace';
    ctx.fillText('Game Over', WIDTH / 2, PLAY_HEIGHT / 2 - 10);
    ctx.font = '20px monospace';
    ctx.fillText('Press space or click to restart', WIDTH / 2, PLAY_HEIGHT / 2 + 30);
    ctx.textAlign = 'start';
  }

  // Score_Bar
  ctx.fillStyle = '#222';
  ctx.fillRect(0, PLAY_HEIGHT, WIDTH, FOOTER_HEIGHT);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Score: ${score} | High: ${highScore}`, WIDTH / 2, PLAY_HEIGHT + FOOTER_HEIGHT / 2);
  ctx.textAlign = 'start';
  ctx.textBaseline = 'alphabetic';
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
