// Get canvas and context
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Canvas size
canvas.width = 800;
canvas.height = 400;

// Player
const player = {
  x: 50,
  y: canvas.height / 2 - 15,
  width: 30,
  height: 30,
  speed: 5,
  image: new Image()
};

// Opponent
const opponent = {
  x: canvas.width - 80,
  y: canvas.height / 2 - 15,
  width: 30,
  height: 30,
  speed: 1.2,
  image: new Image()
};

// Ball
const ball = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  radius: 15,
  dx: 4,
  dy: 3,
  image: new Image(),
  friction: 0.98
};

// Images
player.image.src = "messi.png";
opponent.image.src = "CR7.png";
ball.image.src = "Soccerball.svg";

// Goals
const goalWidth = 20;
const goalHeight = 100;

const leftGoal = {
  x: 0,
  y: canvas.height / 2 - goalHeight / 2,
  width: goalWidth,
  height: goalHeight
};

const rightGoal = {
  x: canvas.width - goalWidth,
  y: canvas.height / 2 - goalHeight / 2,
  width: goalWidth,
  height: goalHeight
};

// Scores
let scorePlayer = 0;
let scoreOpponent = 0;

// Controls
const keys = {};
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

// ---------------- UPDATE ----------------
function update() {
  // Player movement
  if (keys["ArrowUp"]) player.y -= player.speed;
  if (keys["ArrowDown"]) player.y += player.speed;
  if (keys["ArrowLeft"]) player.x -= player.speed;
  if (keys["ArrowRight"]) player.x += player.speed;

  // Player bounds
  player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
  player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));

 // ---------- OPPONENT AI WITH ATTACK ----------

const opponentHasBall = collision(ball, opponent);
const ballOnOpponentSide = ball.x > canvas.width / 2;

// Target positions
const defendX = canvas.width - 180;
const attackX = canvas.width / 2 + 60;
const goalCenterY = rightGoal.y + rightGoal.height / 2;

// If opponent HAS the ball → ATTACK
if (opponentHasBall) {
  const dx = attackX - opponent.x;
  const dy = ball.y - opponent.y;
  const dist = Math.hypot(dx, dy);

  if (dist > 1) {
    opponent.x += (dx / dist) * opponent.speed;
    opponent.y += (dy / dist) * opponent.speed;
  }

  // Shoot when close enough
  if (opponent.x < canvas.width / 2 + 80) {
    ball.dx = -6;
    ball.dy = (Math.random() - 0.5) * 4;
  }
}

// If ball is on opponent side → PRESS
else if (ballOnOpponentSide) {
  const dx = ball.x - opponent.x;
  const dy = ball.y - opponent.y;
  const dist = Math.hypot(dx, dy);

  if (dist > 1) {
    opponent.x += (dx / dist) * opponent.speed;
    opponent.y += (dy / dist) * opponent.speed;
  }
}

// Otherwise → DEFEND
else {
  const dx = defendX - opponent.x;
  const dy = goalCenterY - opponent.y;
  const dist = Math.hypot(dx, dy);

  if (dist > 1) {
    opponent.x += (dx / dist) * opponent.speed;
    opponent.y += (dy / dist) * opponent.speed;
  }
}

  // Opponent bounds
  opponent.x = Math.max(0, Math.min(canvas.width - opponent.width, opponent.x));
  opponent.y = Math.max(0, Math.min(canvas.height - opponent.height, opponent.y));

  // Ball movement
  ball.x += ball.dx;
  ball.y += ball.dy;

  ball.dx *= ball.friction;
  ball.dy *= ball.friction;

  // ---- WALL COLLISIONS ----

  // Top
  if (ball.y - ball.radius <= 0) {
    ball.y = ball.radius;
    ball.dy = -ball.dy;
  }

  // Bottom
  if (ball.y + ball.radius >= canvas.height) {
    ball.y = canvas.height - ball.radius;
    ball.dy = -ball.dy;
  }

  // Left (goal check)
  if (ball.x - ball.radius <= 0) {
    if (
      ball.y >= leftGoal.y &&
      ball.y <= leftGoal.y + leftGoal.height
    ) {
      scoreOpponent++;
      resetBall();
      return;
    } else {
      ball.x = ball.radius;
      ball.dx = -ball.dx;
    }
  }

  // Right (goal check)
  if (ball.x + ball.radius >= canvas.width) {
    if (
      ball.y >= rightGoal.y &&
      ball.y <= rightGoal.y + rightGoal.height
    ) {
      scorePlayer++;
      resetBall();
      return;
    } else {
      ball.x = canvas.width - ball.radius;
      ball.dx = -ball.dx;
    }
  }

  // ---- PLAYER COLLISIONS ----

  if (collision(ball, player)) {
    ball.dx = 5;
    ball.dy = (ball.y - (player.y + player.height / 2)) * 0.2;
  }

  if (collision(ball, opponent)) {
    ball.dx = -5;
    ball.dy = (ball.y - (opponent.y + opponent.height / 2)) * 0.2;
  }
}

// ---------------- DRAW ----------------
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Field
  ctx.fillStyle = "#4CAF50";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Goals
  ctx.fillStyle = "gray";
  ctx.fillRect(leftGoal.x, leftGoal.y, leftGoal.width, leftGoal.height);
  ctx.fillRect(rightGoal.x, rightGoal.y, rightGoal.width, rightGoal.height);

  // Players
  ctx.drawImage(player.image, player.x, player.y, player.width, player.height);
  ctx.drawImage(opponent.image, opponent.x, opponent.y, opponent.width, opponent.height);

  // Ball
  ctx.drawImage(
    ball.image,
    ball.x - ball.radius,
    ball.y - ball.radius,
    ball.radius * 2,
    ball.radius * 2
  );

  // Score
  ctx.fillStyle = "black";
  ctx.font = "24px Arial";
  ctx.fillText(`Player: ${scorePlayer}`, 30, 30);
  ctx.fillText(`Opponent: ${scoreOpponent}`, canvas.width - 180, 30);
}

// ---------------- COLLISION ----------------
function collision(ball, player) {
  return (
    ball.x + ball.radius > player.x &&
    ball.x - ball.radius < player.x + player.width &&
    ball.y + ball.radius > player.y &&
    ball.y - ball.radius < player.y + player.height
  );
}

// ---------------- RESET BALL ----------------
function resetBall() {
  ball.x = canvas.width / 2;
  ball.y = canvas.height / 2;
  ball.dx = Math.random() > 0.5 ? 4 : -4;
  ball.dy = (Math.random() - 0.5) * 6;
}

// ---------------- GAME LOOP ----------------
function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();