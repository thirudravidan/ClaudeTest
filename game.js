const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const overlay = document.getElementById("overlay");
const overlayText = document.getElementById("overlay-text");
const restartBtn = document.getElementById("restart-btn");

const GRID_SIZE = 20;
const CELL = canvas.width / GRID_SIZE;
const TICK_MS = 110;

const DIRECTIONS = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
};

let snake, direction, nextDirection, food, score, best, running, paused, loopId;

function init() {
  snake = [{ x: 10, y: 10 }];
  direction = { x: 0, y: 0 };
  nextDirection = { x: 0, y: 0 };
  score = 0;
  running = false;
  paused = false;
  best = Number(localStorage.getItem("snake-best") || 0);
  scoreEl.textContent = score;
  bestEl.textContent = best;
  placeFood();
  draw();
  showOverlay("Press any arrow key to start");
  restartBtn.classList.add("hidden");
}

function placeFood() {
  let pos;
  do {
    pos = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (snake.some((s) => s.x === pos.x && s.y === pos.y));
  food = pos;
}

function showOverlay(text) {
  overlayText.textContent = text;
  overlay.classList.remove("hidden");
}

function hideOverlay() {
  overlay.classList.add("hidden");
}

function startLoop() {
  if (loopId) clearInterval(loopId);
  loopId = setInterval(tick, TICK_MS);
}

function tick() {
  if (paused) return;
  direction = nextDirection;
  const head = snake[0];
  const newHead = { x: head.x + direction.x, y: head.y + direction.y };

  const isEating = newHead.x === food.x && newHead.y === food.y;
  const body = isEating ? snake : snake.slice(0, -1);

  if (
    newHead.x < 0 ||
    newHead.x >= GRID_SIZE ||
    newHead.y < 0 ||
    newHead.y >= GRID_SIZE ||
    body.some((s) => s.x === newHead.x && s.y === newHead.y)
  ) {
    return gameOver();
  }

  snake.unshift(newHead);

  if (isEating) {
    score += 10;
    scoreEl.textContent = score;
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function gameOver() {
  running = false;
  clearInterval(loopId);
  if (score > best) {
    best = score;
    localStorage.setItem("snake-best", best);
    bestEl.textContent = best;
  }
  showOverlay(`Game Over — Score: ${score}`);
  restartBtn.classList.remove("hidden");
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#f38ba8";
  ctx.fillRect(food.x * CELL, food.y * CELL, CELL, CELL);

  snake.forEach((seg, i) => {
    ctx.fillStyle = i === 0 ? "#a6e3a1" : "#94e2b8";
    ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
  });
}

function handleKey(e) {
  if (e.key === " ") {
    if (!running) return;
    paused = !paused;
    if (paused) showOverlay("Paused");
    else hideOverlay();
    return;
  }

  const dir = DIRECTIONS[e.key];
  if (!dir) return;

  if (!running) {
    running = true;
    paused = false;
    hideOverlay();
    direction = dir;
    nextDirection = dir;
    startLoop();
    return;
  }

  if (paused) return;

  const isReverse = dir.x === -direction.x && dir.y === -direction.y;
  if (!isReverse) nextDirection = dir;
}

document.addEventListener("keydown", handleKey);
restartBtn.addEventListener("click", init);

init();
