const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// Player
const player = {
  x: 100,
  y: 250,
  size: 30,
  speed: 5
};

// Ball
const ball = {
  x: 400,
  y: 250,
  size: 15,
  dx: 0,
  dy: 0
};

// Listen for WASD keys
const keys = {};
document.addEventListener("keydown", (e) => keys[e.key.toLowerCase()] = true);
document.addEventListener("keyup", (e) => keys[e.key.toLowerCase()] = false);

function movePlayer() {
  // WASD controls
  if (keys["w"]) player.y -= player.speed; // Move up
  if (keys["s"]) player.y += player.speed; // Move down
  if (keys["a"]) player.x -= player.speed; // Move left
  if (keys["d"]) player.x += player.speed; // Move right

  // Kick ball if close
  const dist = Math.hypot(player.x - ball.x, player.y - ball.y);
  if (dist < 40) {
    ball.dx = (ball.x - player.x) * 0.1;
    ball.dy = (ball.y - player.y) * 0.1;
  }
}

function moveBall() {
  ball.x += ball.dx;
  ball.y += ball.dy;

  // Friction (slow the ball)
  ball.dx *= 0.95;
  ball.dy *= 0.95;

  // Bounce off walls
  if (ball.x < 0 || ball.x > canvas.width) ball.dx *= -1;
  if (ball.y < 0 || ball.y > canvas.height) ball.dy *= -1;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw player
  ctx.fillStyle = "blue";
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.size, 0, Math.PI * 2);
  ctx.fill();

  // Draw ball
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.size, 0, Math.PI * 2);
  ctx.fill();
}

function gameLoop() {
  movePlayer();
  moveBall();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();