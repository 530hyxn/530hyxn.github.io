// ===== 상태 =====
const NAME = -1;
const READY = 0;
const DRAG = 1;
const FIRE = 2;
const END = 3;
let state = NAME;

// ===== 물리 =====
let g = 0.4;

// ===== 발사체 =====
let startPos;
let pos, vel;

// ===== 드래그 =====
let dragPos;
let maxPull = 200;

// ===== 타겟 =====
let target;

// ===== 점수 & 시간 =====
let score = 0;
let timeLimit = 30;
let startTime;

// ===== 리더보드 =====
let leaderboard = [];
let scoreSaved = false;
let playerName = "";

// ===============================
function setup() {
  createCanvas(800, 400);
  startPos = createVector(120, height - 50);
  loadLeaderboard();
}

function resetGame() {
  pos = startPos.copy();
  vel = createVector(0, 0);
  dragPos = startPos.copy();
  target = newTarget();
  score = 0;
  startTime = millis();
  state = READY;
  scoreSaved = false;
}

// 🎯 화면 안쪽 랜덤 목표물
function newTarget() {
  return createVector(
    random(400, width - 40),
    random(80, height - 80)
  );
}

function draw() {
  background(245);

  if (state === NAME) {
    drawNameInput();
    return;
  }

  // 바닥
  stroke(0);
  line(0, height - 30, width, height - 30);

  // 시간
  let elapsed = (millis() - startTime) / 1000;
  let timeLeft = max(0, timeLimit - elapsed);
  if (timeLeft <= 0) state = END;

  // 타겟
  fill("red");
  ellipse(target.x, target.y, 30);

  // 발사체
  fill(50);
  ellipse(pos.x, pos.y, 15);

  if (state === READY || state === DRAG) aimSlingshot();
  else if (state === FIRE) fireProjectile();
  else if (state === END) showEnd();

  drawUI(timeLeft);
}

// ===== 이름 입력 화면 =====
function drawNameInput() {
  textAlign(CENTER);
  fill(0);
  textSize(26);
  text("Enter Your Name", width / 2, height / 2 - 40);

  textSize(20);
  text(playerName.length > 0 ? playerName : "__________", width / 2, height / 2);

  textSize(14);
  text("Press ENTER to Start", width / 2, height / 2 + 40);
}

// ===== 조준 =====
function aimSlingshot() {
  stroke(0);
  line(startPos.x, startPos.y, dragPos.x, dragPos.y);

  let pull = p5.Vector.sub(startPos, dragPos);
  let angle = degrees(atan2(-pull.y, pull.x));
  let power = constrain(pull.mag() / 10, 0, 20);

  noStroke();
  fill(0);
  text(`Angle: ${angle.toFixed(1)}°`, 20, 30);
  text(`Power: ${power.toFixed(1)} / 20`, 20, 50);
}

// ===== 발사 =====
function fireProjectile() {
  vel.y += g;
  pos.add(vel);

  if (p5.Vector.dist(pos, target) < 20) {
    score++;
    target = newTarget();
    resetShot();
  }

  if (pos.y > height - 30 || pos.x > width || pos.x < 0) {
    resetShot();
  }
}

function resetShot() {
  pos = startPos.copy();
  vel = createVector(0, 0);
  dragPos = startPos.copy();
  state = READY;
}

// ===== 종료 =====
function showEnd() {
  if (!scoreSaved && playerName.length > 0) {
    updateLeaderboard(playerName, score);
    scoreSaved = true;
  }

  textAlign(CENTER);
  fill(0);

  textSize(28);
  text("TIME OVER", width / 2, height / 2 - 120);

  textSize(20);
  text(`${playerName} : ${score} pts`, width / 2, height / 2 - 85);

  // ---- 리더보드 ----
  textSize(18);
  text("Leaderboard", width / 2, height / 2 - 45);

  // 컬럼 제목
  textSize(14);
  let nameX = width / 2 - 80;
  let scoreX = width / 2 + 80;
  let startY = height / 2 - 20;

  textAlign(LEFT);
  text("Name", nameX, startY);
  textAlign(RIGHT);
  text("Score", scoreX, startY);

  stroke(0);
  line(width / 2 - 120, startY + 5, width / 2 + 120, startY + 5);
  noStroke();

  // 데이터
  let y = startY + 25;
  for (let i = 0; i < leaderboard.length; i++) {
    let entry = leaderboard[i];
    if (!entry || !entry.name || entry.score === undefined) continue;

    textAlign(LEFT);
    text(entry.name, nameX, y);

    textAlign(RIGHT);
    text(entry.score, scoreX, y);

    y += 20;
  }

  textAlign(CENTER);
  text("Click to Restart", width / 2, height / 2 + 120);
}

// ===== 마우스 =====
function mousePressed() {
  if (state === READY) state = DRAG;
  else if (state === END) {
    playerName = "";
    state = NAME;
  }
}

function mouseDragged() {
  if (state === DRAG) {
    dragPos = createVector(mouseX, mouseY);
    let pull = p5.Vector.sub(startPos, dragPos);

    if (pull.mag() > maxPull) {
      pull.setMag(maxPull);
      dragPos = p5.Vector.sub(startPos, pull);
    }
  }
}

function mouseReleased() {
  if (state === DRAG) {
    let pull = p5.Vector.sub(startPos, dragPos);
    vel = createVector(pull.x * 0.1, pull.y * 0.1);
    pos = startPos.copy();
    state = FIRE;
  }
}

// ===== 키보드 =====
function keyPressed() {
  if (state === NAME) {
    if (keyCode === ENTER && playerName.length > 0) {
      resetGame();
    } else if (keyCode === BACKSPACE) {
      playerName = playerName.slice(0, -1);
    } else if (key.length === 1 && playerName.length < 10) {
      playerName += key;
    }
  }
}

// ===== UI =====
function drawUI(timeLeft) {
  fill(0);
  textAlign(LEFT);
  textSize(14);
  text(`Player: ${playerName}`, 20, height - 80);
  text(`Score: ${score}`, 20, height - 60);
  text(`Time: ${timeLeft.toFixed(1)} s`, 20, height - 40);
}

// ===== 리더보드 =====
function loadLeaderboard() {
  let data = localStorage.getItem("slingshotLeaderboard");
  let parsed = data ? JSON.parse(data) : [];

  leaderboard = parsed.filter(
    e => e && typeof e.name === "string" && typeof e.score === "number"
  );
}

function saveLeaderboard() {
  localStorage.setItem(
    "slingshotLeaderboard",
    JSON.stringify(leaderboard)
  );
}

function updateLeaderboard(name, newScore) {
  leaderboard.push({ name, score: newScore });
  leaderboard.sort((a, b) => b.score - a.score);
  leaderboard = leaderboard.slice(0, 5);
  saveLeaderboard();
}


