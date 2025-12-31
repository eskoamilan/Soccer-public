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
  dx: 0,
  dy: 0,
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
  height: goalHeight,
  centerX: goalWidth / 2,
  centerY: canvas.height / 2
};

const rightGoal = {
  x: canvas.width - goalWidth,
  y: canvas.height / 2 - goalHeight / 2,
  width: goalWidth,
  height: goalHeight,
  centerX: canvas.width - goalWidth / 2,
  centerY: canvas.height / 2
};

// Scores
let scorePlayer = 0;
let scoreOpponent = 0;

// Shoot mode
let shootMode = false;

// Controls
const keys = {};

document.addEventListener("keydown", e => {
  keys[e.key] = true;
  if (e.key === " ") shootMode = true;
});

document.addEventListener("keyup", e => {
  keys[e.key] = false;
});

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

  // -------- OPPONENT AI --------
  const opponentHasBall = collision(ball, opponent);
  const ballOnOpponentSide = ball.x > canvas.width / 2;

  const defendX = canvas.width - 180;
  const goalCenterY = rightGoal.centerY;

  if (opponentHasBall) {
    opponent.x -= opponent.speed;

    if (opponent.x < canvas.width / 2 + 80) {
      ball.dx = -6;
      ball.dy = 0;
    }
  } 
  else if (ballOnOpponentSide) {
    const dx = ball.x - opponent.x;
    const dy = ball.y - opponent.y;
    const dist = Math.hypot(dx, dy) || 1;

    opponent.x += (dx / dist) * opponent.speed;
    opponent.y += (dy / dist) * opponent.speed;
  } 
  else {
    const dx = defendX - opponent.x;
    const dy = goalCenterY - opponent.y;
    const dist = Math.hypot(dx, dy) || 1;

    opponent.x += (dx / dist) * opponent.speed;
    opponent.y += (dy / dist) * opponent.speed;
  }

  // Opponent bounds
  opponent.x = Math.max(0, Math.min(canvas.width - opponent.width, opponent.x));
  opponent.y = Math.max(0, Math.min(canvas.height - opponent.height, opponent.y));

  // -------- BALL MOVEMENT --------
  ball.x += ball.dx;
  ball.y += ball.dy;

  ball.dx *= ball.friction;
  ball.dy *= ball.friction;

  // Top & bottom walls
  if (ball.y - ball.radius <= 0 || ball.y + ball.radius >= canvas.height) {
    ball.dy = -ball.dy;
  }

  // Left goal / wall
  if (ball.x - ball.radius <= 0) {
    if (ball.y >= leftGoal.y && ball.y <= leftGoal.y + leftGoal.height) {
      scoreOpponent++;
      resetBall();
      return;
    }
    ball.dx = -ball.dx;
  }

  // Right goal / wall
  if (ball.x + ball.radius >= canvas.width) {
    if (ball.y >= rightGoal.y && ball.y <= rightGoal.y + rightGoal.height) {
      scorePlayer++;
      resetBall();
      return;
    }
    ball.dx = -ball.dx;
  }

  // -------- PLAYER COLLISION --------
  if (collision(ball, player)) {
    if (shootMode) {
      const dx = rightGoal.centerX - ball.x;
      const dy = rightGoal.centerY - ball.y;
      const dist = Math.hypot(dx, dy) || 1;
      const power = 15;

      ball.dx = (dx / dist) * power;
      ball.dy = (dy / dist) * power;

      shootMode = false;
    } else {
      ball.dx = (ball.x - (player.x + player.width / 2)) * 0.1;
      ball.dy = (ball.y - (player.y + player.height / 2)) * 0.1;
    }
  }

  // Opponent collision
  if (collision(ball, opponent)) {
    ball.dx = (ball.x - (opponent.x + opponent.width / 2)) * 0.2;
    ball.dy = (ball.y - (opponent.y + opponent.height / 2)) * 0.2;
  }
}

// ---------------- DRAW ----------------
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#4CAF50";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "gray";
  ctx.fillRect(leftGoal.x, leftGoal.y, leftGoal.width, leftGoal.height);
  ctx.fillRect(rightGoal.x, rightGoal.y, rightGoal.width, rightGoal.height);

  ctx.drawImage(player.image, player.x, player.y, player.width, player.height);
  // Shoot mode indicator
if (shootMode) {
  drawShootIndicator();
}
  ctx.drawImage(opponent.image, opponent.x, opponent.y, opponent.width, opponent.height);

  ctx.drawImage(
    ball.image,
    ball.x - ball.radius,
    ball.y - ball.radius,
    ball.radius * 2,
    ball.radius * 2
  );

  ctx.fillStyle = "black";
  ctx.font = "24px Arial";
  ctx.fillText(`Player: ${scorePlayer}`, 30, 30);
  ctx.fillText(`Opponent: ${scoreOpponent}`, canvas.width - 180, 30);
}

// ---------------- COLLISION ----------------
function collision(ball, p) {
  return (
    ball.x + ball.radius > p.x &&
    ball.x - ball.radius < p.x + p.width &&
    ball.y + ball.radius > p.y &&
    ball.y - ball.radius < p.y + p.height
  );
}

// ---------------- RESET BALL ----------------
function resetBall() {
  ball.x = canvas.width / 2;
  ball.y = canvas.height / 2;
  ball.dx = 0;
  ball.dy = 0;
}

function drawShootIndicator() {
  ctx.beginPath();
  ctx.arc(
    player.x + player.width / 2,
    player.y + player.height / 2,
    28,                 // radius of ring
    0,
    Math.PI * 2
  );
  ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.closePath();
}

// ---------------- GAME LOOP ----------------
function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();